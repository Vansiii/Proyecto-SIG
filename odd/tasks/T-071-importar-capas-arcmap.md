# T-071 · Importar capas de ArcMap a PostGIS

- **CU:** CU-12 (pasos 4–5) · **Iteración:** 3 · **Depende de:** T-070
- **Clase:** Grande · **Riesgo:** 🔴 alto (escritura masiva de datos, reproyección)
- **Rama:** `feat/T-071-importar-arcmap` · **Pronóstico:** ~700 líneas
- **Skills:** `arcmap-interop`, `api-endpoint`, `react-feature`, `ui-design-system`, `ux-patterns`
- **Estado:** ✅ Hecha y verificada (lote 2026-12-02)

## Specs
- **S1** — Paso 4 (UI): página `CapasArcmapPage` → **Dropzone** (DESIGN_SYSTEM §10) con la tabla de formatos admitidos y no admitidos como ayuda, seguida de un **stepper** *Subir → Analizar → Revisar capas → Importar* con progreso de subida real (`XMLHttpRequest.upload.onprogress`).
- **S2** — Revisión: una tarjeta por capa con tipo de geometría (ícono), total de elementos, SRID (selector si falta, A2), mini-mapa con la extensión reproyectada en el cliente, tabla de 5 filas de muestra, selector de codificación (A3), nombre editable, grupo de origen (con autocompletado de los ya usados) y campo etiqueta. Si la extensión cae lejos de Santa Cruz, aviso "¿SRID correcto?".
- **S3** — Paso 5: 🔒 `POST /api/interop/importar` → por cada capa: `ogr2ogr` a GeoJSON 4326 (`-nlt CONVERT_TO_LINEAR -dim XY -resolveDomains`), inserción por lotes de 1000 en una transacción, `ST_MakeValid`, `total_entidades`, color de la paleta rotativa (§2.4) y `visible_publico = false`.
  - Aceptación: `201 [CapaExterna]`; si una capa falla, no queda nada a medias de esa capa (rollback) y el resto informa su resultado.
- **S4** — Resumen final con el texto de `ux-patterns` ("Importamos 3 capas (412 elementos) de «Grupo 4»…"), botón "Ver en el mapa" y "Publicar en el mapa público".
- **S5** — **Ida y vuelta con datos reales:** importar `UAGRM.gdb` → 38 + 6 + 1 entidades; las coordenadas de `OrganoEspecial` coinciden (± 1 m) con las lat/lon de `organos_datos.json`.

## Tasks
- [x] **1.1** (S3) `interop/gdal.js`: `convertir(ruta, capa, opciones)` + inserción por lotes + tests · evidencia: `importar.test.js` (argumentos ogr2ogr, lotes 1000/1000/500, ST_MakeValid, paleta); 16 mutaciones fallan (`.harness/evidencias/T-071/mutaciones.txt`) · commit: 2c84058
- [x] **1.2** (S3) Endpoint `importar` + tests (éxito, rollback por capa, idCarga vencido) · evidencia: `importar.test.js` (201 38+6+1, ROLLBACK de la capa que falla y el resto guardado, 410, 422 lista blanca/SRID/etiqueta, 401) · commit: 2c84058
- [x] **1.3** (S4) Mínimo de T-072/T-073 para el resumen: `GET /capas-externas/:id/geojson` y `PUT /capas-externas/:id` solo `{visiblePublico}` + tests · evidencia: `capas-externas.test.js`; 5/6 mutaciones fallan, la del filtro SQL se prueba en PostGIS (peticiones 14–17) · commit: 265ad6e
- [x] **1.4** Peticiones reales contra `entorno.py` (caso feliz, errores, S5 en PostGIS) · evidencia: 18 peticiones en `.harness/evidencias/T-071/api-peticiones.txt`: 38+6+1 en 4326 todas válidas, S5 a ≤ 0,007 m de `organos_datos.json`, SRID 999999 → 422 sin dejar capa y reintento con 32720 → 201 · commit: (docs)
- [x] **2.1** (S1) Dropzone + stepper + progreso · evidencia: `interop.test.jsx` (XHR: 50 % → `aria-valuenow`, A1 con la instrucción); capturas `capas-arcmap-*` revisadas · commit: be0721c, 76d7467
- [x] **2.2** (S2) Tarjetas de revisión con mini-mapa y muestra · evidencia: tests A2 (SRID 32720, «¿SRID correcto?»), A3 (reanaliza con `encoding` y conserva lo escrito); capturas `revision-*` · commit: be0721c, 86e57ec
- [x] **2.3** (S4) Resumen y acciones · evidencia: tests (texto de ux-patterns, PUT por capa, GeoJSON al «Ver en el mapa», reintento solo de las fallidas); capturas `resumen-*` · commit: be0721c, 0f777d2
- [x] **2.4** (S5) Prueba de integración con `UAGRM.gdb` · evidencia: `importar.test.js` (6 órganos a < 1 m) y PostGIS real (máx. 0,007 m, petición 8 de `api-peticiones.txt`); en el navegador real se importó la gdb completa (capturas `resumen-*`) · commit: 2c84058
- [x] **3e** Pasada de escritorio: lo importado en PostGIS sobre `UAGRM.gdb` en ArcMap 10.8 y QGIS (`.harness/evidencias/T-071/escritorio/guion.md`) · evidencia: `escritorio.py revisar T-071` en verde, 8/8 pasos con capturas revisadas: superposición sin corrimiento a 1:326 (ArcMap) y 1:592 (QGIS), 38/6/1, EPSG:4326, «Pabellón 126-05 (Módulo 126)», Defensor en el mismo píxel a 1:10 (< 3 mm) · commit: (docs de este cierre)
- [x] Verificación final del lote: verificar.py --cambiados --todo en verde (lint, vitest web/api, build, pantallas 12, sql, escritorio 3e 10) y --dependencias en verde, 2026-12-02 · evidencia: `.harness/evidencias/T-071/verificaciones.md` · commit: f4717e5

## Log
- **L1** — Definida en planificación (2026-11-30).
- **L2** (2026-12-02, /partes) — Rama apilada sobre `feat/T-070-analizar-arcmap` (lote sin subir).
- **L3** — Contrato de `importar` (D30): valida todo antes de convertir (422 y nada importado); `idCarga` no UUID → 422, sin `carga.json` → 410 `CARGA_VENCIDA`; respuesta `201` en orden del pedido con `CapaExterna` o `{nombreOrigen, error}` por capa; si todas fallan → 422 `IMPORTACION_FALLIDA`; la carga se borra solo si no falló ninguna (así se reintenta). `carga.json` suma `srid`, `tipoGeometria` y `campos` por capa. Capa de origen que empieza con «-» se rechaza (no llega a ogr2ogr como opción).
- **L5** — La base del entorno (`sig_h_12020319`) no tenía la 004 (se creó antes de T-070): se aplicó a mano. Tras reiniciar la PC hay que levantar Docker y `docker compose up -d db` antes de `entorno.py reiniciar`.
- **L7** (3e) — ArcMap no acepta la ruta escrita de la gdb sin una Folder Connection: Desktop la creó y la quitó al cerrar. Measure no da número para una línea de largo cero: la distancia del paso 5 se comprobó por píxel a 1:10.
- **L6** — Parte 2: 13 mutaciones de la web fallan; teclado en Chrome real (`teclado.txt`): el foco caía en `<body>` al terminar el análisis, corregido (76d7467). Capturas en tres tandas: la barra fija quedaba bajo los mini-mapas (`isolate`), la vista previa mostraba `Shape_*` y el mapa del resumen no encuadraba en oscuro (encuadre único al cargar todas las capas). Decisiones en D30.
- **L4** — S4 pide «Ver en el mapa» y «Publicar» que usan endpoints de T-072/T-073 (que dependen de esta). Usuario: adelantar lo mínimo aquí (1.3); T-072/T-073 lo amplían.
- **L8** — 2026-12-02 (`/partes lote`). Parte 3 del lote, `/code-review` sobre los 42 commits (9 hallazgos corregidos con prueba que falla sin el arreglo, D31), segunda pasada de escritorio de T-071 y corrida total en verde. La tarea pasa a ✅. Columnas de 004 en TEXT (etiqueta > 60 tumbaba la capa); reimportación real de UAGRM.gdb y CSV, y 3e en ArcMap 10.8 y QGIS 6/6 (`escritorio/`, primera pasada en `escritorio/pasada-1/`).
