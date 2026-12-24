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
      use: { baseURL: 'https://restful-booker.herokuapp.com' },
    },
  ],
});
