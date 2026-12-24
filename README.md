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

La ruta de confirmación depende de un backend demo compartido que puede fallar
intermitentemente, por lo que no se usa como aserción estable del portfolio.

## Estructura

- `pages/HotelBookingPage.ts`: acciones y validaciones de la web de reservas.
- `tests/hotel-booking.spec.ts`: escenarios de negocio del hotel.
- `playwright.config.ts`: configuración común de Playwright (proyectos `hotel` y `api`).
- `api/booking.api.spec.ts`: tests de API (GET, POST, PUT, DELETE, token y códigos HTTP) contra [restful-booker](https://restful-booker.herokuapp.com).
- `postman/restful-booker.postman_collection.json`: misma colección en Postman con aserciones en Tests (post-response). Importar en Postman con **Import**.
- `sql/queries.sql`: esquema de ejemplo y 5 consultas (`JOIN`, `LEFT JOIN`, `GROUP BY/HAVING`, subconsulta).

## Comandos

```powershell
npm run test:web   # tests de interfaz
npm run test:api   # tests de API
```
