import { test, expect } from '@playwright/test';
import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';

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

  test('UI booking is confirmed by API and SQL', async ({ page, request }, testInfo) => {
    const expectedBooking = {
      customerId: 1,
      totalprice: 300,
      checkin: '2027-02-10',
      checkout: '2027-02-12',
    };
    let bookingId: number | undefined;

    try {
      await test.step('UI: select Loft Suite for two nights and check the price', async () => {
        await page.goto('/');
        await page.getByLabel('Check-in').fill(expectedBooking.checkin);
        await page.getByLabel('Check-out').fill(expectedBooking.checkout);
        await page.getByLabel('Room').selectOption('2');
        await expect(page.getByLabel('Total price')).toHaveValue('300');
      });

      const createdBookingId = await test.step('UI + POST: submit the form and capture the created booking ID', async () => {
        const [response] = await Promise.all([
          page.waitForResponse(
            (response) =>
              new URL(response.url()).pathname === '/api/bookings' &&
              response.request().method() === 'POST',
          ),
          page.getByRole('button', { name: 'Create booking' }).click(),
        ]);
        const booking = await response.json();
        if (typeof booking.id === 'number' && Number.isInteger(booking.id) && booking.id > 0) {
          bookingId = booking.id;
        }

        await testInfo.attach('POST booking response', {
          body: JSON.stringify(booking, null, 2),
          contentType: 'application/json',
        });
        expect(response.status()).toBe(201);
        if (bookingId === undefined) {
          throw new Error('POST must return a positive integer booking ID');
        }
        expect(response.request().postDataJSON()).toMatchObject(expectedBooking);
        expect(booking).toMatchObject(expectedBooking);
        await expect(page.getByRole('status')).toHaveText(
          `Booking created: ${bookingId} · Loft Suite`,
        );
        return bookingId;
      });

      await test.step('API: GET the same booking and compare its data', async () => {
        const response = await request.get(`/api/bookings/${createdBookingId}`);
        expect(response.status()).toBe(200);
        const booking = await response.json();
        await testInfo.attach('GET booking response', {
          body: JSON.stringify(booking, null, 2),
          contentType: 'application/json',
        });
        expect(booking).toMatchObject({
          id: createdBookingId,
          ...expectedBooking,
        });
      });

      await test.step('SQL: verify that the same booking was saved in SQLite', async () => {
        const database = new DatabaseSync(
          path.join(process.cwd(), 'local-api', 'data', 'bookings.sqlite'),
          { readOnly: true },
        );
        try {
          const row = database
            .prepare(
              `SELECT b.id, b.customer_id AS customerId, c.firstname, c.lastname,
                      b.totalprice, b.checkin, b.checkout
               FROM bookings b
               INNER JOIN customers c ON c.id = b.customer_id
               WHERE b.id = ?`,
            )
            .get(createdBookingId);
          await testInfo.attach('SQLite booking row', {
            body: JSON.stringify(row ?? null, null, 2),
            contentType: 'application/json',
          });
          expect(row).toEqual({
            id: createdBookingId,
            ...expectedBooking,
            firstname: 'Ikram',
            lastname: 'QA',
          });
        } finally {
          database.close();
        }
      });
    } finally {
      if (bookingId !== undefined) {
        await test.step('Cleanup: delete only the booking created by this test', async () => {
          const response = await request.delete(`/api/bookings/${bookingId}`);
          expect(response.status()).toBe(204);
          const deletedBooking = await request.get(`/api/bookings/${bookingId}`);
          expect(deletedBooking.status()).toBe(404);
        });
      }
    }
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
