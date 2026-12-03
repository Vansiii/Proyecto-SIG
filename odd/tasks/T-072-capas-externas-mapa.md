# T-072 · Capas de otros grupos en el mapa público

- **CU:** extensión de CU-06 y CU-08 (D17) · **Iteración:** 4 · **Depende de:** T-071, T-010
- **Clase:** Pequeña · **Riesgo:** 🟠 medio (rendimiento con capas grandes)
- **Rama:** `feat/T-072-capas-externas-mapa` · **Pronóstico:** ~400 líneas
- **Skills:** `leaflet-map`, `api-endpoint`, `ui-design-system`
- **Estado:** ✅ Hecha

## Specs
- **S1** — `GET /api/capas-externas` (solo `visible_publico`) y `GET /api/capas-externas/:id/geojson?bbox=` (filtra con `&&` sobre el índice GiST).
- **S2** — En la leyenda, el grupo **"Otros grupos (ArcMap)"**: una fila por capa con su color, nombre y grupo de origen; apagadas por defecto y se cargan al encenderlas (lazy).
- **S3** — Estilo de capa externa (DESIGN_SYSTEM §9.2): contorno discontinuo, opacidad menor y color de la capa. Las etiquetas usan `campo_etiqueta` desde el zoom 18.
- **S4** — Al tocar un elemento externo: **FichaEntidadExterna** genérica con nombre (campo etiqueta), capa, grupo de origen y una tabla de atributos (`propiedades`, con claves legibles y valores vacíos como "(sin dato)").
- **S5** — Rendimiento: capas con > 2000 elementos usan el renderizador canvas de Leaflet (`preferCanvas` por capa) y se piden por `bbox` al mover el mapa (debounce de 300 ms).
  - Verificación: con `Modulo` de UAGRM.gdb (38) y una capa sintética de 5000 puntos, el mapa se mantiene fluido (perfil de rendimiento en el Log).

## Tasks
- [x] **1.1** (S1) Endpoints públicos + tests (oculta = 404 en público) · evidencia: api `capas-externas.test.js` (17): lista pública/admin, bbox con `&&` y validación, oculta = 404; probado contra PostGIS real · commit: feat/T-072-073-capas-externas
- [x] **1.2** (S2, S3, S5) `CapaExterna` + grupo en la leyenda + carga por bbox · evidencia: `features/capas-externas` (CapaExterna, leyenda «Otros grupos (ArcMap)», lazy, canvas y bbox con debounce 300 ms > 2000) + `capas-externas.test.jsx` · commit: feat/T-072-073-capas-externas
- [x] **1.3** (S4) `FichaEntidadExterna` · evidencia: `FichaEntidadExterna` + test · commit: feat/T-072-073-capas-externas

## Log
- **L1** — Definida en planificación (2026-11-30).
- **L2** — Hecha (2026-12-02). Sin perfil de rendimiento con 5000 puntos en navegador (extensión Chrome no conectada): la rama por bbox/canvas está probada solo por test; medir en T-065. Elemento tocado → ficha genérica en el panel.
