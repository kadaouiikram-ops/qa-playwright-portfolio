import { test, expect } from '@playwright/test';

test.describe('Local booking UI', () => {
  test('shows rooms and calculates the selected stay', async ({ page }) => {
    await page.goto('http://127.0.0.1:3000');

    await expect(page.getByRole('heading', { name: 'Rooms made for recharging' })).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Garden Room' }),
    ).toBeVisible();
    await page.getByLabel('Room').selectOption('2');
    await page.getByLabel('Check-in').fill('2027-02-10');
    await page.getByLabel('Check-out').fill('2027-02-12');

    await expect(page.getByLabel('Total price')).toHaveValue('300');
    await expect(page.getByText('2 nights · Breakfast included')).toBeVisible();
  });

  test('creates a booking through the form', async ({ page }) => {
    await page.goto('http://127.0.0.1:3000');
    await page.getByLabel('Check-in').fill('2027-02-10');
    await page.getByLabel('Check-out').fill('2027-02-15');
    await page.getByLabel('Room').selectOption('1');
    await page.getByRole('button', { name: 'Create booking' }).click();

    await expect(page.getByRole('status')).toContainText('Booking created:');
  });

  test('rejects a checkout date before check-in', async ({ page }) => {
    await page.goto('http://127.0.0.1:3000');
    await page.getByLabel('Check-in').fill('2027-04-15');
    await page.getByLabel('Check-out').fill('2027-04-10');
    await page.getByRole('button', { name: 'Create booking' }).click();

    await expect(page.getByRole('status')).toHaveText(
      'checkout must be after checkin',
    );
  });

  test('selects a room from its card and updates the price', async ({ page }) => {
    await page.goto('http://127.0.0.1:3000');
    await page.getByRole('link', { name: 'Choose room' }).nth(1).click();

    await expect(page.getByLabel('Room')).toHaveValue('2');
    await expect(page.getByLabel('Total price')).toHaveValue('750');
    await expect(page.getByText('5 nights · Breakfast included')).toBeVisible();
  });

  test('exposes the main navigation and booking sections', async ({ page }) => {
    await page.goto('http://127.0.0.1:3000');

    await expect(
      page.getByRole('navigation', { name: 'Main navigation' }),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: 'Rooms', exact: true })).toHaveAttribute(
      'href',
      '#rooms',
    );
    await expect(page.getByRole('link', { name: 'Booking' })).toHaveAttribute(
      'href',
      '#booking',
    );
    await expect(page.getByRole('heading', { name: 'Make yourself at home.' })).toBeVisible();
    await expect(page.getByRole('heading', { name: "Everything you need, nothing you don't." })).toBeVisible();
  });
});
