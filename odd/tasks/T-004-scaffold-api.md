# T-004 · Scaffold de `api/` (Express + imagen con GDAL)

- **CU:** — · **Iteración:** 1 · **Depende de:** T-001
- **Clase:** Pequeña · **Riesgo:** 🟢 bajo
- **Rama:** `feat/T-004-scaffold-api` · **Pronóstico:** ~250 líneas
- **Skills:** `api-endpoint`, `arcmap-interop` (solo el Dockerfile)
- **Estado:** ✅ Hecha

## Objetivo
API Express testeable con la estructura de STEERING §3 y una imagen Docker que ya incluye GDAL ≥ 3.8 y p7zip (D13), para no rehacerla en T-070.

## Specs
- **S1** — "_api_ (Node.js + Express) atiende la API REST y consulta la base de datos" (PUDS §3.1.1).
  - Aceptación: `GET /api/health` → `200 {estado: "ok", bd: "ok"}` (ejecuta `SELECT 1`); con la BD caída → `503`.
- **S2** — `config/env.js` valida `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGIN` y `PORT`. Si falta alguna, el arranque falla con un mensaje claro.
- **S3** — Middlewares base: `helmet`, CORS restringido, `express.json({ limit: "1mb" })`, `asyncHandler`, `HttpError` y un manejador de errores con el formato de STEERING §4.
- **S4** — `api/Dockerfile` sobre `ghcr.io/osgeo/gdal:ubuntu-small-3.x` con Node 20 y `p7zip-full` (D13).
  - Verificación: dentro del contenedor, `ogrinfo --version` ≥ 3.8 y `node -v` = 20.x.

## Tasks
- [x] **1.1** (S1) `npm init` (ESM), Express y `pg`; `src/app.js`, `src/server.js`, `src/db/pool.js` · evidencia: `GET /api/health` → 200 `{estado:ok,bd:ok}` con la BD real · commit: `feat/T-004-scaffold-api`
- [x] **1.2** (S2) `config/env.js` con test · evidencia: tests de `leerEnv` (3) pasan; JWT_SECRET ≥ 32 car. · commit: `feat/T-004-scaffold-api`
- [x] **1.3** (S3) Middlewares y `lib/http-errors.js`, `lib/async-handler.js`, `lib/geojson.js` · evidencia: helmet, cors, json 1mb, asyncHandler, HttpError, error.js (404/400/413/500) · commit: `feat/T-004-scaffold-api`
- [x] **1.4** (S1) Vitest + supertest: health ok y BD caída · evidencia: `npm test` → 7 passed; `npm run lint` limpio; con la BD detenida → 503 y luego 200 al volver · commit: `feat/T-004-scaffold-api`
- [x] **1.5** (S4) Dockerfile y servicio `api` en compose (perfil `full`) · evidencia: imagen: GDAL 3.9.3, Node v20.20.2, 7-Zip 23.01; `compose --profile full up api` → health 200 · commit: `feat/T-004-scaffold-api`

## Log
- **L1** — Definida en planificación (2026-11-30).
- **L2** — Cerrada (2026-11-30). Bug hallado al probar: sin `pool.on("error")` el proceso moría al caer la BD; corregido en `db/pool.js`. `crearApp({pool, corsOrigin})` recibe el pool para testear sin mocks. Imagen base `ubuntu-small-3.9.3`; Node 20 copiado de `node:20-bookworm-slim`.
