import { test, expect } from '@playwright/test';
import { DatabaseSync } from 'node:sqlite';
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

  const database = new DatabaseSync(
    path.join(process.cwd(), 'local-api', 'data', 'bookings.sqlite'),
    { readOnly: true },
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

test('deleting a booking also removes its related payments', async ({ request }) => {
  const response = await request.post('/api/bookings', {
    data: {
      customerId: 1,
      totalprice: 225,
      checkin: '2027-05-10',
      checkout: '2027-05-15',
    },
  });
  expect(response.status()).toBe(201);
  const booking = await response.json();
  const database = new DatabaseSync(
    path.join(process.cwd(), 'local-api', 'data', 'bookings.sqlite'),
  );
  let deleted = false;
  try {
    database
      .prepare('INSERT INTO payments (booking_id, amount, paid_at) VALUES (?, ?, ?)')
      .run(booking.id, 100, '2027-05-10');
    const deleteResponse = await request.delete(`/api/bookings/${booking.id}`);
    expect(deleteResponse.status()).toBe(204);
    deleted = true;
    expect(database.prepare('SELECT id FROM bookings WHERE id = ?').get(booking.id))
      .toBeUndefined();
    expect(database.prepare('SELECT id FROM payments WHERE booking_id = ?').get(booking.id))
      .toBeUndefined();
  } finally {
    database.close();
    if (!deleted) {
      const cleanup = await request.delete(`/api/bookings/${booking.id}`);
      expect(cleanup.status()).toBe(204);
    }
  }
});
