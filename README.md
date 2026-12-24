# QA Playwright Portfolio

Proyecto de práctica de TypeScript y Playwright usando Page Object Model.

## Requisitos

- Node.js LTS
- VS Code
- Extensión oficial **Playwright Test for VS Code**

## Ejecutar

```powershell
npm install
npx playwright install chromium
npm test
```

Para ver el navegador:

```powershell
npm run test:headed
```

Para abrir el informe HTML:

```powershell
npm run report
```

## Flujos incluidos

### UI: reserva de hotel

La aplicación de práctica es [Shady Meadows B&B](https://automationintesting.online/),
una demo creada para practicar testing. Los tests cubren:

1. Carga de la página del hotel y sus habitaciones.
2. Habitaciones y precios visibles.
3. Enlaces de reserva para cada habitación.
4. Navegación principal y sección de disponibilidad.
5. Información del hotel y formulario de contacto.
6. Enlaces legales y externos visibles.

La ruta de confirmación depende de un backend demo compartido que puede fallar
intermitentemente, por lo que no se usa como aserción estable del portfolio.

### Práctica local: UI → API → SQLite

El repositorio también contiene un ejemplo local controlado para practicar la
relación entre las tres capas sin depender de un servicio externo:

1. `local-api/public/index.html` crea una reserva desde la UI.
2. `local-api/server.ts` expone la API REST.
3. `local-api/database.ts` persiste los datos en SQLite.
4. `database/local-booking.database.spec.ts` valida directamente la base de datos.

Ejecutar las tres capas:

```powershell
npm run test:local
```

Ejecutar cada capa por separado:

```powershell
npm run test:local-ui
npm run test:local-api
npm run test:database
```

La API local utiliza `POST /api/bookings`, `GET /api/bookings/:id`,
`PUT /api/bookings/:id` y `DELETE /api/bookings/:id`. El archivo SQLite se crea
en `local-api/data/bookings.sqlite` al arrancar el servidor.

## Estructura

- `pages/HotelBookingPage.ts`: acciones y validaciones de la web de reservas.
- `tests/hotel-booking.spec.ts`: escenarios de negocio del hotel.
- `local-api/`: servidor Express, esquema SQLite y UI local de aprendizaje.
- `tests/local-booking.ui.spec.ts`: prueba UI de la aplicación local.
- `api/local-booking.api.spec.ts`: pruebas API locales positivas y negativas.
- `database/local-booking.database.spec.ts`: validación de persistencia en SQLite.
- `playwright.config.ts`: configuración común de Playwright (proyectos `hotel` y `api`).
- `api/booking.api.spec.ts`: tests de API (GET, POST, PUT, DELETE, token y códigos HTTP) contra [restful-booker](https://restful-booker.herokuapp.com).
- `postman/restful-booker.postman_collection.json`: misma colección en Postman con aserciones en Tests (post-response). Importar en Postman con **Import**.
- `sql/queries.sql`: esquema de ejemplo y 5 consultas (`JOIN`, `LEFT JOIN`, `GROUP BY/HAVING`, subconsulta).

## Comandos

```powershell
npm run test:web   # tests de interfaz
npm run test:api   # tests de API
```
