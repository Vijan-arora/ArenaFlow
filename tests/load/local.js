// Node's own HTTP client targets an ephemeral loopback server only.
import { once } from 'node:events';
import { performance } from 'node:perf_hooks';
import process from 'node:process';
import { get } from 'node:http';
import { arch, platform, cpus } from 'node:os';
import { execFileSync } from 'node:child_process';

Object.assign(process.env, {
  GEMINI_API_KEY: '',
  TELEMETRY_SIM_ENABLED: 'false',
  USE_FAKE_FIRESTORE: 'true',
  LOG_LEVEL: 'error',
});
delete process.env.STAFF_TOKEN;
const { buildApp } = await import('../../server/dist/app.js');
const { ensureSeeded } = await import('../../server/dist/features/operations/service.js');
await ensureSeeded();
const server = buildApp().listen(0, '127.0.0.1');
await once(server, 'listening');

function measure(path) {
  const start = performance.now();
  return new Promise((resolve, reject) => {
    get({ host: '127.0.0.1', port: server.address().port, path }, (res) => {
      res.resume();
      res.on('end', () =>
        resolve({ status: res.statusCode, ms: Number((performance.now() - start).toFixed(2)) }),
      );
    }).on('error', reject);
  });
}

try {
  const data = {};
  for (const path of ['/api/stadium/facilities?category=food', '/api/operations/snapshot']) {
    const samples = [];
    for (let i = 0; i < 5; i++)
      samples.push(...(await Promise.all(Array.from({ length: 20 }, () => measure(path)))));
    const sorted = samples.map((item) => item.ms).sort((a, b) => a - b);
    const ok = samples.filter((item) => item.status === 200).length;
    if (ok !== samples.length) process.exitCode = 1;
    data[path] = {
      ok,
      requests: samples.length,
      p95ms: sorted[Math.ceil(0.95 * sorted.length) - 1],
      samples,
    };
  }
  process.stdout.write(
    JSON.stringify(
      {
        time: new Date().toISOString(),
        runtime: process.version,
        system: [platform(), arch(), cpus()[0].model],
        commit: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
        data,
      },
      null,
      2,
    ) + '\n',
  );
} finally {
  server.close();
}
