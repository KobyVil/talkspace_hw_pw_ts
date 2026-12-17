import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';
import { BASE_URL } from './consts';

dotenv.config({ path: path.resolve(__dirname, '.env'), quiet: true });

const REPORT_DIR = path.resolve(__dirname, 'report');

export default defineConfig({
  testDir: './tests',
  // Only our signup specs; ignores the scaffolded example.spec.ts
  testMatch: /(signup|verification)\.spec\.ts/,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // Each test creates a mail.tm inbox; keep parallelism modest to respect its rate limits.
  workers: process.env.CI ? 1 : 3,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: [['list'], ['html', { outputFolder: REPORT_DIR, open: 'never' }]],
  use: {
    baseURL: process.env.BASE_URL ?? BASE_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
