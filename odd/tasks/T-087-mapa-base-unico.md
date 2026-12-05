# T-087 · Un solo mapa base para todos los mapas

- **CU:** CU-03 (Digitalizar), CU-06 (Visualizar mapa), CU-12  ·  **Prototipo:** P-04
- **Clase:** Pequeña  ·  **Riesgo:** bajo — solo la capa de teselas
- **Rama:** `fix/T-087-mapa-base-unico`
- **Pronóstico:** ~80 líneas  ·  **Acumulado:** 0
- **Entrega:** un-solo-pr
- **Tests:** Vitest en `web/` (`CapaBase.test.jsx`)
- **Estado:** ✅ Hecha

## Specs

> Reporte del usuario (no está en el PUDS).

- **S1** — «En las otras secciones de digitalización no estas usando el mismo mapa, no es el mismo componente».
  - Aceptación: todos los mapas (público, editor de geometría, editor de senderos, mapas de ArcMap) dibujan su base con `CapaBase`. Los editores siguen en satélite (DESIGN_SYSTEM §9.1).
- **S2** — «Al acercarme mucho me sale algo de "Map data not yet available"».
  - Aceptación: con zoom 20 el satélite estira las teselas del zoom 19 y no pide las del 20.
  - Verificación: `CapaBase.test.jsx`; navegador con zoom 20 en satélite.
- **S3** — «Cuando le haces zoom al maximo al mapa base, sale un mensaje que dice "El mapa base no está disponible…"».
  - Aceptación: con zoom 20 en claro/noche no aparece el aviso; se estiran las teselas del 19.
- **S4** — «Y ocultar lo de ReactQuery».
  - Aceptación: el botón de las devtools de React Query no aparece; se activa solo con `VITE_DEVTOOLS=1` (dev).
- **S5** — «El servidor no encuentra ogr2ogr: revisa GDAL_BIN_DIR» / «Ayer lo usamos en Docker».
  - Aceptación: en local la API corre en su contenedor con GDAL y publica 127.0.0.1:3000.

## Tasks

- [x] **1.3** (S5) dev — `docker-compose.dev.yml` (puerto 3000, sin `TRUST_PROXY`) y config `api` de `launch.json` en Docker · evidencia: contenedor con GDAL 3.9.3 y 7za; `/api/health` ok; interop + exportar 55/55 dentro de la imagen · commit: ver rama
- [x] **1.2** (S3, S4) web — `maxNativeZoom={19}` en `CapaBase` para todas las bases; devtools solo con `VITE_DEVTOOLS=1` · evidencia: 193/193 tests, lint y build ok. En el navegador, con zoom 20 en noche, no hay aviso, las teselas son del 19 y no hay botón de devtools · commit: ver rama
- [x] **1.1** (S1, S2) web — `shared/components/CapaBase.jsx`, `maxNativeZoom: 19` en el satélite, los 5 mapas lo usan · evidencia: 193/193 tests, lint y build ok. En el navegador, con zoom 20 en satélite, se piden teselas del 19 y no aparece el aviso · commit: ver rama

## Log

- **L1** — Petición original (textual): ver S1 y S2.
- **L2** — 2026-12-04 — Causa: Esri World Imagery tiene imagen del campus hasta el zoom 19 (probado en 25 teselas alrededor del campus). En el 20 responde 200 con la imagen «Map data not yet available», así que `tileerror` no salta. Los editores abrían en el zoom 18–19 con `maxZoom` 20.
- **L3** — 2026-12-04 — Los mapas de ArcMap (resumen y tarjetas) ahora siguen el tema (claro/noche), como el mapa público; antes eran siempre claros.
- **L4** — 2026-12-04 — Mismo origen para el aviso «El mapa base no está disponible»: `tile.openstreetmap.org` llega al zoom 19 y en el 20 responde 400. Eso dispara `tileerror` en `MapaBase` y muestra el aviso. `maxNativeZoom` pasa de `BASEMAPS.satelite` a `CapaBase`, para todas las bases.
- **L5** — 2026-12-04 — «revisa GDAL_BIN_DIR»: la API se había levantado con `npm run dev` en Windows, que no tiene GDAL. El día anterior corría en su contenedor. Queda en Docker con `docker-compose.dev.yml`; producción no cambia (sin puertos, detrás de Nginx).
