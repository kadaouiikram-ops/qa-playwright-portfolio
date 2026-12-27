# QA Playwright Portfolio

Portfolio de automatización con TypeScript y Playwright: UI, API REST,
persistencia SQLite, Page Object Model y CI con GitHub Actions.
También incluye una configuración de Azure Pipelines para usar más adelante.

## Requisitos

- Node.js 24 LTS y Git
- VS Code
- Extensión oficial **Playwright Test for VS Code**

## Ejecutar

```powershell
npm ci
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

SQLite usa `node:sqlite`, integrado en Node.js 24, sin instalar ni compilar
`better-sqlite3`. En esta versión de Node puede aparecer un aviso experimental;
es una limitación conocida del módulo, no un fallo del test. El proyecto
requiere Node.js 24 tanto en local como en CI.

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

### Un solo test que combina UI, API y SQL

El test `UI booking is confirmed by API and SQL` crea una reserva desde el
formulario, captura el ID del POST, consulta ese mismo ID con GET y comprueba
sus datos directamente en SQLite mediante un JOIN. Finalmente elimina solo
la reserva creada por el test y verifica que el GET devuelve 404.
La comprobacion SQL valida cliente, precio y fechas; no la persistencia de
la habitacion, que el esquema local actual no almacena.

Ejecutar y guardar una traza:

```powershell
npx playwright test --project=local-ui --grep "UI booking is confirmed by API and SQL" --trace on
```

Para avanzar paso a paso en Playwright Inspector:

```powershell
npx playwright test --project=local-ui --grep "UI booking is confirmed by API and SQL" --debug --trace on
```

Los pasos UI, POST, GET, SQL y limpieza aparecen separados en el informe.
El test adjunta la respuesta POST, la respuesta GET y la fila SQL en JSON
para comparar las evidencias desde el informe HTML (`npm run report`).

### Cómo explicar el flujo en una prueba técnica

1. **Requisito:** reservar Loft Suite durante dos noches, con precio total 300.
2. **UI:** completar fechas y habitación; comprobar el cálculo antes de enviar.
3. **POST:** registrar la espera de respuesta antes del clic para no perderla;
   comprobar código 201, datos enviados, JSON recibido e ID entero positivo.
4. **UI:** verificar que el mensaje contiene el ID de esa misma reserva.
5. **GET:** consultar ese ID y comparar cliente, precio y fechas.
6. **SQL:** usar un SELECT parametrizado con JOIN para comprobar la persistencia
   de ese ID y su relación con el cliente, sin modificar la base de datos.
7. **Limpieza:** en `finally`, eliminar solo la reserva creada y comprobar 404.
   Cerrar siempre la conexión SQLite, incluso cuando una aserción falla.

No son tres reservas independientes: UI, API y SQL comprueban **el mismo ID**.
Una respuesta correcta del POST por sí sola no demuestra persistencia.

## CI con GitHub Actions (sin cuenta de Azure)

El workflow [.github/workflows/playwright.yml](./.github/workflows/playwright.yml)
ejecuta la suite local al subir cambios a `main`, abrir o actualizar una pull
request hacia `main`, o solicitar una ejecución manual. No requiere cuenta
Microsoft, suscripción Azure ni secretos del repositorio.

```text
Push / pull request / ejecución manual
  → Descargar repositorio
  → Instalar Node.js 24
  → npm ci
  → npm run typecheck
  → Instalar Chromium y dependencias Linux
  → npm run test:local
  → Guardar informes y evidencias durante 14 días
```

Playwright arranca Express automáticamente y crea SQLite en el agente temporal.
Se ejecutan solo los proyectos locales, sin depender de las demos públicas.
Si falla TypeScript o un test, el job falla. Cuando existen informes, se
guardan también después de un fallo; una ejecución cancelada no los publica.
El workflow solo tiene permisos de lectura sobre el código y no despliega nada.

### Ver tu primera ejecución

1. Abrir el repositorio en GitHub y seleccionar **Actions**.
2. Elegir **Playwright CI** y abrir la ejecución correspondiente al último push.
   Si Actions está deshabilitado, habilitarlo desde la configuración del repo.
3. Abrir el job **TypeScript, UI, API and SQL** y desplegar cada paso para
   leer los comandos y resultados. Verde significa que terminó correctamente;
   rojo requiere revisar el primer paso que falló.
4. Al terminar, descargar **playwright-evidence** desde **Artifacts** en la
   página de la ejecución. Extraerlo y abrir `playwright-report/index.html`.
   Revisar los pasos UI, POST, GET y SQL y sus adjuntos JSON. El fichero
   `test-results/junit.xml` permite integrar resultados con otras herramientas.
5. Para repetir sin cambiar código: **Actions → Playwright CI → Run workflow**,
   seleccionar `main` y confirmar la ejecución.

### Practicar el ciclo de trabajo de QA

1. Crear una rama: `git switch -c practice/ci`.
2. Hacer un cambio pequeño y ejecutar `npm run typecheck` y `npm run test:local`.
3. Crear un commit y subir la rama: `git push -u origin practice/ci`.
4. Abrir una pull request hacia `main` en GitHub y revisar el check de CI.
5. Corregir cualquier fallo en la misma rama, subir otro commit y esperar
   la nueva ejecución antes de fusionar.

Para impedir merges con tests fallidos hay que configurar la protección de
`main` y exigir el check de este workflow. El YAML por sí solo no bloquea merges.
Revisar las cuotas y condiciones de GitHub Actions de la cuenta; no es
necesario habilitar facturación de pago para preparar este ejercicio.

## CI con Azure Pipelines (opcional, sin despliegue)

[azure-pipelines.yml](./azure-pipelines.yml) ejecuta la suite local en un agente
Ubuntu con Node.js 24. No despliega la aplicación ni crea servicios en Azure.
La aplicación Express y SQLite se ejecutan temporalmente en el agente.

```text
Push a main / pull request hacia main
  → Descargar repositorio
  → npm ci
  → Comprobar TypeScript
  → Instalar Chromium
  → Ejecutar UI + API + SQL
  → Publicar JUnit, informe HTML y evidencias
```

La suite CI no depende de las demos públicas externas. Usa un solo worker,
rechaza `test.only` y exige arrancar su propio servidor. Si un test falla,
la ejecución falla: no hay `continueOnError` ni reintentos que oculten fallos.
Las capturas y trazas se conservan en caso de fallo.

### Activar la primera ejecución

1. Iniciar sesión en [Azure DevOps](https://dev.azure.com/) con una cuenta
   personal y crear una organización y un proyecto.
2. Comprobar la disponibilidad de agentes Microsoft-hosted en
   **Organization settings → Pipelines → Parallel jobs**.
   Una organización nueva puede necesitar solicitar la concesión gratuita;
   no habilitar recursos de pago sin revisar sus condiciones.
3. En el proyecto: **Pipelines → New pipeline → GitHub**.
4. Autorizar Azure Pipelines en GitHub solo para `qa-playwright-portfolio`.
   No guardar tokens ni contraseñas en el repositorio.
5. Seleccionar el repositorio y **Existing Azure Pipelines YAML file**.
   Elegir la rama `main` y el archivo `/azure-pipelines.yml`.
6. Pulsar **Run** y revisar cada tarea. En **Tests** aparecen los resultados
   JUnit; en los artefactos se descargan el informe HTML y las evidencias.
7. Para practicar una PR: crear una rama, cambiar un test, subirla y abrir
   una pull request hacia `main`. Comprobar el resultado del pipeline antes
   de fusionar. Para bloquear merges es necesario configurar además la
   protección de rama y exigir el check de Azure Pipelines en GitHub.

### Reproducir CI desde PowerShell

```powershell
npm run typecheck
$env:CI = 'true'
try {
  npm run test:local
} finally {
  Remove-Item Env:CI
}
```

Para ver la evidencia del test combinado: `npm run report`, abrir el test
`UI booking is confirmed by API and SQL` y revisar sus pasos y adjuntos.
El fichero JUnit generado está en `test-results/junit.xml`.

**CI** verifica automáticamente los cambios. **CD** desplegaría una versión
validada a un entorno; queda fuera de este ejercicio. Guardar el YAML en
GitHub no activa Azure Pipelines por sí solo: hay que conectar el repositorio.

Referencias:
[Playwright en CI](https://playwright.dev/docs/ci),
[primera pipeline de Azure](https://learn.microsoft.com/en-us/azure/devops/pipelines/create-first-pipeline?view=azure-devops)
y [publicación JUnit](https://learn.microsoft.com/en-us/azure/devops/pipelines/tasks/reference/publish-test-results-v2?view=azure-pipelines).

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
