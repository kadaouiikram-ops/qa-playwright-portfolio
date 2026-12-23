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

1. Login válido.
2. Login válido y añadir dos productos al carrito.
3. Login inválido y validación del mensaje de error.

La aplicación de práctica es [SauceDemo](https://www.saucedemo.com/). Credenciales demo:

- Usuario: `standard_user`
- Contraseña: `secret_sauce`

## Estructura

- `pages/LoginPage.ts`: acciones y validaciones de la pantalla de login.
- `pages/InventoryPage.ts`: acciones y validaciones de productos/carrito.
- `tests/shop.spec.ts`: escenarios de negocio.
- `playwright.config.ts`: configuración común de Playwright (proyectos `chromium` y `api`).
- `api/booking.api.spec.ts`: tests de API (GET, POST, PUT, DELETE, token y códigos HTTP) contra [restful-booker](https://restful-booker.herokuapp.com).
- `postman/restful-booker.postman_collection.json`: misma colección en Postman con aserciones en Tests (post-response). Importar en Postman con **Import**.
- `sql/queries.sql`: esquema de ejemplo y 5 consultas (`JOIN`, `LEFT JOIN`, `GROUP BY/HAVING`, subconsulta).

## Comandos

```powershell
npm run test:web   # tests de interfaz
npm run test:api   # tests de API
```
