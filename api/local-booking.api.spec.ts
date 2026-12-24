import { test, expect } from '@playwright/test';

test.describe('Local booking API', () => {
  test('creates and retrieves a booking', async ({ request }) => {
    const createResponse = await request.post('/api/bookings', {
      data: {
        customerId: 1,
        totalprice: 150,
        checkin: '2027-03-10',
        checkout: '2027-03-15',
      },
    });

    expect(createResponse.status()).toBe(201);
    const booking = await createResponse.json();
    expect(booking.id).toEqual(expect.any(Number));
    expect(booking.totalprice).toBe(150);

    const getResponse = await request.get(`/api/bookings/${booking.id}`);
    expect(getResponse.status()).toBe(200);
    expect(await getResponse.json()).toMatchObject(booking);
  });

  test('rejects an invalid date range', async ({ request }) => {
    const response = await request.post('/api/bookings', {
      data: {
        customerId: 1,
        totalprice: 150,
        checkin: '2027-04-15',
        checkout: '2027-04-10',
      },
    });

    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({
      error: 'checkout must be after checkin',
    });
  });
});
