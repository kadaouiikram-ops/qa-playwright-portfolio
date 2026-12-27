import express from 'express';
import path from 'node:path';
import {
  createBooking,
  db,
  findBooking,
  type BookingInput,
} from './database';

const app = express();
const port = Number(process.env.PORT ?? 3000);
const rooms = [
  { id: 1, name: 'Garden Room', price: 100 },
  { id: 2, name: 'Loft Suite', price: 150 },
  { id: 3, name: 'Meadow Suite', price: 225 },
];

app.use(express.json());
app.use(express.static(path.join(process.cwd(), 'local-api', 'public')));

function validateBooking(body: Partial<BookingInput>): string | undefined {
  if (!Number.isInteger(body.customerId)) return 'customerId must be an integer';
  if (!body.checkin || !body.checkout) return 'checkin and checkout are required';
  if (body.checkout <= body.checkin) return 'checkout must be after checkin';
  if (typeof body.totalprice !== 'number' || body.totalprice <= 0) {
    return 'totalprice must be greater than 0';
  }
  return undefined;
}

app.get('/health', (_request, response) => {
  response.json({ status: 'ok' });
});

app.get('/api/rooms', (_request, response) => {
  response.json(rooms);
});

app.post('/api/bookings', (request, response) => {
  const error = validateBooking(request.body);
  if (error) {
    response.status(400).json({ error });
    return;
  }

  const booking = createBooking(request.body as BookingInput);
  response.status(201).json(booking);
});

app.get('/api/bookings/:id', (request, response) => {
  const booking = findBooking(Number(request.params.id));
  if (!booking) {
    response.status(404).json({ error: 'Booking not found' });
    return;
  }
  response.json(booking);
});

app.put('/api/bookings/:id', (request, response) => {
  const error = validateBooking(request.body);
  if (error) {
    response.status(400).json({ error });
    return;
  }

  const result = db
    .prepare(
      `UPDATE bookings
       SET customer_id = ?, totalprice = ?,
           checkin = ?, checkout = ?
       WHERE id = ?`,
    )
    .run(
      request.body.customerId,
      request.body.totalprice,
      request.body.checkin,
      request.body.checkout,
      Number(request.params.id),
    );

  if (Number(result.changes) === 0) {
    response.status(404).json({ error: 'Booking not found' });
    return;
  }
  response.json(findBooking(Number(request.params.id)));
});

app.delete('/api/bookings/:id', (request, response) => {
  const id = Number(request.params.id);
  db.exec('BEGIN');
  let deleted;
  try {
    db.prepare('DELETE FROM payments WHERE booking_id = ?').run(id);
    deleted = db.prepare('DELETE FROM bookings WHERE id = ?').run(id);
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }

  if (Number(deleted.changes) === 0) {
    response.status(404).json({ error: 'Booking not found' });
    return;
  }
  response.status(204).send();
});

app.listen(port, () => {
  console.log(`Local booking app listening on http://127.0.0.1:${port}`);
});
