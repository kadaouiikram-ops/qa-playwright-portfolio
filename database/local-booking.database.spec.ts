import { test, expect } from '@playwright/test';
import Database from 'better-sqlite3';
import path from 'node:path';

test('API-created booking is persisted in SQLite', async ({ request }) => {
  const createResponse = await request.post('/api/bookings', {
    data: {
      customerId: 1,
      totalprice: 225,
      checkin: '2027-05-10',
      checkout: '2027-05-15',
    },
  });
  expect(createResponse.status()).toBe(201);
  const booking = await createResponse.json();

  const database = new Database(
    path.join(process.cwd(), 'local-api', 'data', 'bookings.sqlite'),
    { readonly: true },
  );
  const row = database
    .prepare(
      `SELECT b.id, c.firstname, c.lastname, b.totalprice, b.checkin, b.checkout
       FROM bookings b
       INNER JOIN customers c ON c.id = b.customer_id
       WHERE b.id = ?`,
    )
    .get(booking.id);
  database.close();

  expect(row).toEqual({
    id: booking.id,
    firstname: 'Ikram',
    lastname: 'QA',
    totalprice: 225,
    checkin: '2027-05-10',
    checkout: '2027-05-15',
  });
});
