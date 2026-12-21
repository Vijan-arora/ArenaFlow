/* global URL, self, caches, fetch, ASSETS, CACHE */
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS)));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('arenaflow-shell-') && key !== CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  if (
    req.mode === 'navigate' &&
    ['/', '/assistant', '/operations', '/accessibility'].includes(url.pathname)
  ) {
    event.respondWith(fetch(req).catch(() => caches.match('/index.html')));
  } else if (ASSETS.includes(url.pathname) && url.pathname.startsWith('/assets/')) {
    event.respondWith(caches.match(url.pathname).then((hit) => hit || fetch(req)));
  }
});
