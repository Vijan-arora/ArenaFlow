# Lighthouse measurements

On 21 December 2026, each route of [build 1d43ef2](https://github.com/Vijan-arora/ArenaFlow/tree/1d43ef2302286ea5f75eaaa8366fd93dca1938b8) was measured once on localhost. The [summary](lighthouse-summary.json) includes timestamps, category scores and selected metrics. Paint and blocking times use milliseconds. Layout shift is unitless.

| Route          | Performance | Accessibility | Best practices | SEO |
| -------------- | ----------: | ------------: | -------------: | --: |
| /              |         100 |           100 |            100 | 100 |
| /assistant     |         100 |           100 |            100 | 100 |
| /operations    |          93 |           100 |            100 | 100 |
| /accessibility |          99 |           100 |            100 | 100 |

Lighthouse 13.9.1 used its simulated mobile profile with headless Chromium 158 on Linux. These are local page loads. Production latency, AI quality, keyboard usability and screen-reader behavior need separate checks.

## Repeat the run

Use Node 24.24.0, a clean shell without STAFF_TOKEN and a Chromium executable available to Lighthouse. Set CHROME_PATH to the executable if necessary. In one terminal run the following commands.

```sh
npm ci
npm run build
PORT=8114 TELEMETRY_SIM_ENABLED=false USE_FAKE_FIRESTORE=true GEMINI_API_KEY='' node server/dist/index.js
```

Run the following loop in a second terminal. The original isolated test container also used the Chromium flag `--no-sandbox`. Keep the browser sandbox enabled on a workstation.

```sh
for route in home assistant operations accessibility; do
  path=$route
  if [ "$route" = home ]; then path=""; fi
  npx --yes lighthouse@13.9.1 "http://localhost:8114/$path" \
    --chrome-flags="--headless --disable-dev-shm-usage" --quiet \
    --only-categories=performance,accessibility,best-practices,seo \
    --output=json --output-path="/tmp/af-lh-$route.json"
done
```
