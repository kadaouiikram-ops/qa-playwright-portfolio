import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'https://automationintesting.online',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'hotel',
      testDir: './tests',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'api',
      testDir: './api',
      testMatch: '**/booking.api.spec.ts',
      use: { baseURL: 'https://restful-booker.herokuapp.com' },
    },
    {
      name: 'local-api',
      testDir: './api',
      testMatch: '**/local-booking.api.spec.ts',
      use: { baseURL: 'http://127.0.0.1:3000' },
    },
    {
      name: 'local-ui',
      testDir: './tests',
      testMatch: '**/local-booking.ui.spec.ts',
      use: { baseURL: 'http://127.0.0.1:3000' },
    },
    {
      name: 'database',
      testDir: './database',
      use: { baseURL: 'http://127.0.0.1:3000' },
    },
  ],
  webServer: {
    command: 'npx tsx local-api/server.ts',
    url: 'http://127.0.0.1:3000/health',
    reuseExistingServer: true,
  },
});
