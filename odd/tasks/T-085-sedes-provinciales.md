# T-085 · Sedes provinciales en el mapa

- **CU:** CU-06 (Visualizar mapa), ampliado  ·  **Prototipo:** P-01
- **Clase:** Pequeña  ·  **Riesgo:** alto — migración (`facultad`) y contrato de `/api/campus`
- **Rama:** `feat/T-085-sedes-provinciales`
- **Pronóstico:** ~300 líneas  ·  **Acumulado:** ~360
- **Entrega:** un-solo-pr
- **Tests:** Vitest en `api/` (`campus.test.js`) y `web/` (`sedes.test.jsx`); SQL `db/tests/sedes.sql`
- **Estado:** ✅ Hecha

## Specs

> Enunciado del docente (no está en el PUDS; se documenta en T-064).

- **S1** — Lista del docente de las 18 facultades de la UAGRM, 6 integrales en provincia. Usuario: «Solo ubicación de sedes».
  - Aceptación: la tabla `facultad` tiene las 18 con el nombre de la lista; las integrales con coordenada de OSM tienen `ubicacion` (Point 4326). Si OSM no tiene la coordenada → NULL, no se inventa.
  - Verificación: `db/tests/sedes.sql`.
- **S2** — El mapa público se aleja hasta el departamento de Santa Cruz y muestra las sedes en una capa con interruptor en la leyenda.
  - Aceptación: `GET /api/campus` → `sedes` (FeatureCollection); marcador por sede; al tocarlo se abre `/sede/:sigla`, con ficha (municipio, coordenadas, «Cómo llegar» externo).
  - Verificación: `campus.test.js`, `sedes.test.jsx`, navegador.
- **S3** — La validación de datos sigue acotada al campus (`limite_campus`); las rutas internas no cambian.

## Tasks

- [x] **1.1** (S1) db — `007_sedes.sql` (municipio, ubicacion, 18 facultades) · evidencia: aplicada 2 veces sin error (idempotente), `sedes.sql` pasa; FICH, FINOR, FINI y FIVC con punto · commit: ver rama
- [x] **1.2** (S2) api — `sedes` en `/api/campus` · evidencia: test rojo → verde (2/2); lint ok · commit: ver rama
- [x] **1.3** (S2) web — `LIMITES_DEPARTAMENTO`, `ZOOM_MIN` 7, marcadores, `/sede/:id`, `FichaSede`, grupo en la leyenda; el velo del campus se oculta con zoom < 13 · evidencia: 185/185 tests, lint y build ok; navegador 1024 px y 375 px · commit: ver rama
- [ ] **1.4** (S1) datos — coordenadas de la Facultad Integral Chiquitana (San Ignacio de Velasco) y del Nor-Este (San Julián): OSM no las tiene (Overpass saturado al consultar). Lo hace el equipo: `UPDATE facultad SET ubicacion = ST_SetSRID(ST_MakePoint(lng, lat), 4326) WHERE sigla IN ('FICHI','FINE')`. → equipo

## Log

- **L1** — Petición original (textual): «Sí, implementa T-085» (diseño aprobado: «Solo ubicación de sedes»).
- **L2** — 2026-12-04 — Las sedes se guardan en `facultad` (cada integral = una sede) y se sirven por `/api/campus`, no por `/api/capas`: ahí ya viajan módulos y límite.
- **L3** — 2026-12-04 — Con zoom 7 y `maxBounds` más angosto que la pantalla (1024 px), Leaflet centraba el encuadre y no dejaba arrastrar: Yapacaní y Vallegrande quedaban bajo el panel lateral. Se amplió el margen oeste a −69°.
- **L4** — 2026-12-04 — Los 16 tests de `interop` (GDAL) fallan igual en `develop` sin estos cambios: falta `ogrinfo` en esta PC (`GDAL_BIN_DIR`). No es regresión.
