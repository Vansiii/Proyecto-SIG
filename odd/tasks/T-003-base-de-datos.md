# T-003 · Base de datos PostGIS + pgRouting en Docker

- **CU:** soporte de todos · **Iteración:** 1 · **Depende de:** T-001
- **Clase:** Grande · **Riesgo:** 🔴 alto (esquema persistente, contrato compartido)
- **Rama:** `feat/T-003-base-de-datos` · **Pronóstico:** ~350 líneas SQL/YAML
- **Skills:** `postgis-sql`
- **Estado:** ⬜ Pendiente

## Objetivo
Levantar `sig_uagrm` desde cero con un solo comando: el esquema del PUDS §3.2.2.2, las mejoras decididas (D6 límite del campus, D11 seis órganos) y la trampa de pgRouting resuelta.

## Specs
- **S1** — "_db_ (PostgreSQL + PostGIS + pgRouting) guarda la base de datos sig_uagrm" (PUDS §3.1.1).
  - Aceptación: `docker compose up -d db` crea la BD; `SELECT postgis_version(), pgr_version();` responde.
  - Verificación: `docker compose down -v && docker compose up -d db` sin errores en los logs.
- **S2** — Script del PUDS: tablas `usuario`, `organo_especial`, `ambiente`, `punto_interes` y `sendero`; índices GiST; disparadores `fn_ambiente_superficie` y `fn_sendero_longitud`; vista `v_tabla_infraestructura`.
  - Aceptación: insertar un ambiente con un polígono conocido calcula `superficie_m2` con ± 1 % del área medida en ArcMap/QGIS.
- **S3** — D11: el `CHECK` de `organo_especial.tipo` admite `corte_electoral`, `defensoria_universitaria`, `guarderia`, `canal_tv`, `tribunal_justicia` y `contraloria`. El seed inserta los 6 con su nombre oficial (fuente: `Proyecto SIG/organos_datos.json`, con las tildes reparadas).
- **S4** — D6: tabla `limite_campus (id SERIAL PK, nombre VARCHAR(80), geom GEOMETRY(Polygon,4326) NOT NULL)` con índice GiST.
- **S5** — Trampa de MEMORY: `pgr_createTopology` está deprecada. Fijar `pgrouting/pgrouting:16-3.4-3.6` **o** construir la topología con `pgr_extractVertices`. Registrar la decisión como D en MEMORY.
  - Verificación: una red de prueba de 3 tramos produce `source/target` correctos y `pgr_dijkstra` devuelve camino.
- **S6** — Seguridad: 5432 publicado solo en `127.0.0.1` en desarrollo; credenciales en `.env` (se versiona `.env.example`).

## Tasks
- [ ] **1.1** (S1, S6) `docker-compose.yml` con el servicio `db`, volumen nombrado, healthcheck `pg_isready` y `.env.example` · evidencia: — · commit: —
- [ ] **1.2** (S2) `db/init/001_schema.sql` desde el PUDS, con encabezado que cita la sección · evidencia: — · commit: —
- [ ] **1.3** (S3) Ampliar el CHECK y crear `db/init/002_seed_organos.sql` con los 6 órganos · evidencia: — · commit: —
- [ ] **1.4** (S4) `limite_campus` + índice · evidencia: — · commit: —
- [ ] **1.5** (S5) Decidir la versión de pgRouting y probar la topología; registrar la decisión en MEMORY · evidencia: — · commit: —
- [ ] **1.6** (S2) `db/tests/smoke.sql` (área conocida, ruta de prueba) ejecutable con `psql` · evidencia: — · commit: —

## Log
- **L1** — Definida en planificación (2026-11-30). Incluye D6 y D11, decididos por el equipo.
