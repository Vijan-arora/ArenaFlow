import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  testIgnore: '**/*.live.spec.ts',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: 'list',
  use: {
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
    baseURL: 'http://localhost:8080',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: `node --input-type=module -e "delete process.env.STAFF_TOKEN; await import('./server/dist/index.js')"`,
    url: 'http://localhost:8080/api/health',
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      NODE_ENV: 'production',
      PORT: '8080',
      USE_FAKE_FIRESTORE: 'true',
      GEMINI_API_KEY: '',
      TELEMETRY_SIM_ENABLED: 'false',
      LOG_LEVEL: 'error',
    },
  },
});
