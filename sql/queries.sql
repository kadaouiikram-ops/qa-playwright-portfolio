-- Esquema de ejemplo (compatible con MySQL, PostgreSQL y SQLite)
-- Reservas del hotel: customers -> bookings -> payments

CREATE TABLE customers (
  id INTEGER PRIMARY KEY,
  firstname VARCHAR(50),
  lastname VARCHAR(50)
);

CREATE TABLE bookings (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER REFERENCES customers(id),
  totalprice DECIMAL(10, 2),
  checkin DATE,
  checkout DATE
);

CREATE TABLE payments (
  id INTEGER PRIMARY KEY,
  booking_id INTEGER REFERENCES bookings(id),
  amount DECIMAL(10, 2),
  paid_at DATE
);

-- 1. JOIN: valida que lo creado por la API (POST /booking) existe en BD
SELECT c.firstname, c.lastname, b.id AS booking_id, b.totalprice
FROM bookings b
INNER JOIN customers c ON c.id = b.customer_id
WHERE c.firstname = 'Ikram';

-- 2. LEFT JOIN: reservas sin ningún pago registrado (posible defecto)
SELECT b.id, b.totalprice
FROM bookings b
LEFT JOIN payments p ON p.booking_id = b.id
WHERE p.id IS NULL;

-- 3. GROUP BY + HAVING: clientes con más de una reserva y gasto total
SELECT c.id, c.lastname, COUNT(b.id) AS num_bookings, SUM(b.totalprice) AS total_spent
FROM customers c
INNER JOIN bookings b ON b.customer_id = c.id
GROUP BY c.id, c.lastname
HAVING COUNT(b.id) > 1
ORDER BY total_spent DESC;

-- 4. Subconsulta: reservas con precio superior a la media
SELECT id, totalprice
FROM bookings
WHERE totalprice > (SELECT AVG(totalprice) FROM bookings);

-- 5. Integridad: el pago acumulado no debe superar el precio de la reserva
SELECT b.id, b.totalprice, SUM(p.amount) AS paid
FROM bookings b
INNER JOIN payments p ON p.booking_id = b.id
GROUP BY b.id, b.totalprice
HAVING SUM(p.amount) > b.totalprice;
