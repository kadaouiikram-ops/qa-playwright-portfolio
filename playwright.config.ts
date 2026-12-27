import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  workers: process.env.CI ? 1 : undefined,
  globalTimeout: process.env.CI ? 5 * 60 * 1000 : undefined,
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ...(process.env.CI
      ? [['junit', { outputFile: 'test-results/junit.xml' }] as const]
      : []),
  ],
  use: {
    baseURL: 'https://automationintesting.online',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'hotel',
      testDir: './tests',
      testMatch: '**/hotel-booking.spec.ts',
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
    reuseExistingServer: !process.env.CI,
  },
});
