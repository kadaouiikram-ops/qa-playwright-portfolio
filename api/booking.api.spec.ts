import { test, expect, type APIRequestContext } from '@playwright/test';

const baseURL = 'https://restful-booker.herokuapp.com';

const newBooking = {
  firstname: 'Ikram',
  lastname: 'QA',
  totalprice: 150,
  depositpaid: true,
  bookingdates: { checkin: '2026-01-10', checkout: '2026-01-15' },
  additionalneeds: 'Breakfast',
};

async function getToken(request: APIRequestContext): Promise<string> {
  const response = await request.post('/auth', {
    data: { username: 'admin', password: 'password123' },
  });
  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body.token).toBeTruthy();
  return body.token;
}

test.describe.serial('CRUD de reservas (restful-booker)', () => {
  let token: string;
  let bookingId: number;

  test.beforeAll(async ({ playwright }) => {
    const request = await playwright.request.newContext({ baseURL });
    token = await getToken(request);
    await request.dispose();
  });

  test('POST /booking crea una reserva', async ({ request }) => {
    const response = await request.post('/booking', { data: newBooking });
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.bookingid).toBeGreaterThan(0);
    expect(body.booking).toMatchObject(newBooking);
    bookingId = body.bookingid;
  });

  test('GET /booking/:id devuelve la reserva creada', async ({ request }) => {
    const response = await request.get(`/booking/${bookingId}`);
    expect(response.ok()).toBeTruthy();
    expect(response.headers()['content-type']).toContain('application/json');
    expect(await response.json()).toMatchObject(newBooking);
  });

  test('PUT /booking/:id actualiza con token', async ({ request }) => {
    const response = await request.put(`/booking/${bookingId}`, {
      headers: { Cookie: `token=${token}` },
      data: { ...newBooking, firstname: 'Actualizada', totalprice: 200 },
    });
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.firstname).toBe('Actualizada');
    expect(body.totalprice).toBe(200);
  });

  test('PUT sin token es rechazado con 403', async ({ request }) => {
    const response = await request.put(`/booking/${bookingId}`, {
      data: newBooking,
    });
    expect(response.status()).toBe(403);
  });

  test('DELETE /booking/:id elimina la reserva', async ({ request }) => {
    const response = await request.delete(`/booking/${bookingId}`, {
      headers: { Cookie: `token=${token}` },
    });
    expect(response.status()).toBe(201);
  });

  test('GET tras borrar devuelve 404', async ({ request }) => {
    const response = await request.get(`/booking/${bookingId}`);
    expect(response.status()).toBe(404);
  });
});

test('POST /auth con credenciales inválidas no devuelve token', async ({
  request,
}) => {
  const response = await request.post('/auth', {
    data: { username: 'admin', password: 'incorrecta' },
  });
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ reason: 'Bad credentials' });
});
