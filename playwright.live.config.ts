import { defineConfig, devices } from '@playwright/test';

const baseURL = process.env.E2E_BASE_URL;
if (!baseURL || new URL(baseURL).protocol !== 'https:')
  throw new Error('Set E2E_BASE_URL to the deployed HTTPS origin.');

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.live.spec.ts',
  timeout: 90000,
  fullyParallel: false,
  reporter: 'list',
  use: {
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
    baseURL,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
