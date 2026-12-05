# T-088 · Entradas del campus desde OpenStreetMap (borrador)

- **CU:** CU-09 A1 (ruta desde fuera del campus), CU-11 (puntos del campus), T-005 (datos)  ·  **Prototipo:** P-05
- **Clase:** Pequeña  ·  **Riesgo:** medio — carga datos y amplía `/api/puntos`
- **Rama:** `feat/T-088-entradas-osm`
- **Pronóstico:** ~150 líneas  ·  **Acumulado:** 0
- **Entrega:** un-solo-pr
- **Tests:** Vitest `api/` (`senderos.test.js`) y `web/` (`senderos.test.jsx`); el seed se valida a sí mismo (límite del campus)
- **Estado:** ✅ Hecha

## Specs

> Pedido del usuario (no está en el PUDS): «¿Importo las 29 entradas de OSM como borrador para que el equipo las revise?» → «Sí, impórtalas».

- **S1** — Cargar las entradas del campus que tiene OSM, marcadas como borrador.
  - Aceptación: puntos `tipo='entrada'` sin órgano (D7), dentro del límite (D6), con nombre «Entrada por confirmar · <módulo cercano>». El seed solo agrega y se puede correr varias veces.
  - Verificación: seed aplicado 2 veces (19 y luego 0 inserciones); `/api/rutas/entradas` → 19; mapa público con 19 marcadores.
- **S2** — El equipo debe poder confirmarlas, renombrarlas, moverlas o borrarlas desde el panel.
  - Aceptación: `/admin/senderos` → «Marcar punto» ofrece «Entrada del campus»; `/api/puntos` lista, edita y borra entradas del campus.
  - Verificación: tests rojo → verde en `api` y `web`.

## Tasks

- [x] **1.1** (S1) db — `db/seeds/geojson/entradas_osm.geojson` + `db/seeds/sql/entradas_osm.sql` (en `cargar.sh`) · evidencia: 19 entradas; segunda corrida 0; ruta desde fuera del campus parte de una entrada (1362 m) · commit: ver rama
- [x] **1.2** (S2) api + web — `entrada` en los tipos de `/api/puntos` y en el editor · evidencia: api 204/204 en la imagen con GDAL, web 194/194, lint y build ok · commit: ver rama

## Log

- **L1** — Petición original (textual): «Sí, impórtalas».
- **L2** — 2026-12-04 — De OSM (puertas `barrier=gate` y nodos `entrance`): 80 candidatos en la zona; 29 dentro del campus o a ≤ 15 m del borde. Agrupando las que están a < 20 m (hojas del mismo portón) quedan **19 accesos**. Las que caían fuera del polígono se movieron al borde, 1 m hacia adentro, para cumplir D6.
- **L3** — 2026-12-04 — El editor de `/admin/senderos` solo manejaba extintores y centros médicos: sin sumar «entrada», el borrador no se podía revisar desde el panel.
- **L4** — 2026-12-04 — Overpass estaba saturado al consultar con ids; se usó la respuesta de la consulta anterior (base OSM 2026-12-05T02:43Z). Atribución ODbL en el GeoJSON.
