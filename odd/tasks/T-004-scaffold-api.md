# T-004 · Scaffold de `api/` (Express + imagen con GDAL)

- **CU:** — · **Iteración:** 1 · **Depende de:** T-001
- **Clase:** Pequeña · **Riesgo:** 🟢 bajo
- **Rama:** `feat/T-004-scaffold-api` · **Pronóstico:** ~250 líneas
- **Skills:** `api-endpoint`, `arcmap-interop` (solo el Dockerfile)
- **Estado:** ⬜ Pendiente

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
- [ ] **1.1** (S1) `npm init` (ESM), Express y `pg`; `src/app.js`, `src/server.js`, `src/db/pool.js` · evidencia: — · commit: —
- [ ] **1.2** (S2) `config/env.js` con test · evidencia: — · commit: —
- [ ] **1.3** (S3) Middlewares y `lib/http-errors.js`, `lib/async-handler.js`, `lib/geojson.js` · evidencia: — · commit: —
- [ ] **1.4** (S1) Vitest + supertest: health ok y BD caída · evidencia: — · commit: —
- [ ] **1.5** (S4) Dockerfile y servicio `api` en compose (perfil `full`) · evidencia: — · commit: —

## Log
- **L1** — Definida en planificación (2026-11-30).
