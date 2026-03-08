import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 2 : 0,
  workers: process.env['CI'] ? 1 : undefined,
  reporter: 'html',

  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    ...(process.env['CI']
      ? []
      : [
          { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
          { name: 'webkit', use: { ...devices['Desktop Safari'] } },
        ]),
  ],

  webServer: [
    {
      command: 'pnpm --filter @vdx/backend dev',
      port: 3001,
      reuseExistingServer: !process.env['CI'],
      env: {
        MONGO_URI: process.env['MONGO_URI'] ?? 'mongodb://localhost:27017/vdx-events-test',
      },
    },
    {
      command: 'pnpm --filter @vdx/frontend dev',
      port: 5173,
      reuseExistingServer: !process.env['CI'],
    },
  ],
});
