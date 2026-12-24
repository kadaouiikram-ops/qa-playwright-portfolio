import { test, expect } from '@playwright/test';

test.describe('Local booking UI', () => {
  test('creates a booking through the form', async ({ page }) => {
    await page.goto('http://127.0.0.1:3000');
    await page.getByLabel('Check-in').fill('2027-02-10');
    await page.getByLabel('Check-out').fill('2027-02-15');
    await page.getByLabel('Total price').fill('175');
    await page.getByRole('button', { name: 'Create booking' }).click();

    await expect(page.getByRole('status')).toContainText('Booking created:');
  });
});
