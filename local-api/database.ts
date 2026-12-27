import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const dataDirectory = path.join(process.cwd(), 'local-api', 'data');
fs.mkdirSync(dataDirectory, { recursive: true });

export const databasePath = path.join(dataDirectory, 'bookings.sqlite');
export const db = new DatabaseSync(databasePath);

db.exec('PRAGMA foreign_keys = ON');
db.exec(
  fs.readFileSync(path.join(process.cwd(), 'local-api', 'schema.sql'), 'utf8'),
);

db.prepare(
  `INSERT OR IGNORE INTO customers (id, firstname, lastname)
   VALUES (1, 'Ikram', 'QA')`,
).run();

export interface BookingInput {
  customerId: number;
  totalprice: number;
  checkin: string;
  checkout: string;
}

export function findBooking(id: number) {
  return db
    .prepare(
      `SELECT b.id, b.customer_id AS customerId, c.firstname, c.lastname,
              b.totalprice, b.checkin, b.checkout
       FROM bookings b
       INNER JOIN customers c ON c.id = b.customer_id
       WHERE b.id = ?`,
    )
    .get(id);
}

export function createBooking(input: BookingInput) {
  const result = db
    .prepare(
      `INSERT INTO bookings (customer_id, totalprice, checkin, checkout)
       VALUES (?, ?, ?, ?)`,
    )
    .run(input.customerId, input.totalprice, input.checkin, input.checkout);

  return findBooking(Number(result.lastInsertRowid));
}
