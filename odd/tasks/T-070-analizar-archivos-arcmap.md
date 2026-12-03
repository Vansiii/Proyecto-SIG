# T-070 · Analizar archivos de ArcMap (GDAL)

- **CU:** CU-12 (pasos 1–4) — *nuevo, D17* · **Iteración:** 3 · **Depende de:** T-004, T-034
- **Clase:** Grande · **Riesgo:** 🔴 alto (subida de archivos no confiables, ejecución de procesos externos, migración)
- **Rama:** `feat/T-070-analizar-arcmap` · **Pronóstico:** ~650 líneas
- **Skills:** `arcmap-interop`, `api-endpoint`, `postgis-sql`
- **Estado:** ✅ Hecha y verificada (lote 2026-12-02)

## CU-12 · Importar capas desde ArcMap (especificación propia, a agregar al PUDS en T-064)
**Actor:** Administrador SIG. **Precondición:** sesión iniciada (CU-01).
**Flujo principal:**
1. El actor abre "Capas ArcMap" y elige "Importar".
2. El actor arrastra el archivo recibido de otro grupo (.gdb comprimida, shapefile .zip, .mpk, .lpk, KML/KMZ, GeoJSON o CSV).
3. El sistema sube y analiza el archivo: lista sus capas con tipo de geometría, cantidad de elementos, sistema de referencia y campos, y muestra una vista previa.
4. El actor elige qué capas importar y para cada una indica el nombre, el grupo de origen y el campo que se usará como etiqueta.
5. El sistema reproyecta a EPSG:4326, guarda las capas y sus elementos y muestra el resumen.
**Alternativos:** A1 formato no admitido (`.mxd`, `.lyr`, `.mdb`) → explica qué pedir. A2 capa sin sistema de referencia → pide el SRID (sugiere 32720). A3 tildes rotas en la vista previa → permite cambiar la codificación y reanalizar. A4 archivo dañado o demasiado grande → mensaje y no se guarda nada.

## Specs
- **S1** — Migración `db/migrations/004_capas_externas.sql` (002 y 003 ya existen) con `capa_externa` y `entidad_externa` (skill `arcmap-interop`, D15).
- **S2** — Pasos 2–3: 🔒 `POST /api/interop/analizar` (multipart) → `{idCarga, formato, capas:[{nombre, tipoGeometria, total, srid, campos, extension, muestra}], omitidas:[{nombre, motivo}]}`.
  - Aceptación: admite los formatos de la tabla de la skill; extrae `.zip`, `.7z`, `.mpk` y `.lpk` con 7z; detecta `.gdb`, `.shp`, `.kml` y `.geojson` en el interior; `ogrinfo -json` con lista blanca de nombres de capa; `muestra` = 5 filas de atributos.
- **S3** — A1: `415 {codigo:"FORMATO_NO_ADMITIDO", mensaje}` con la instrucción concreta ("Pide al grupo: File → Share As → Map Package (.mpk)").
- **S4** — A2/A3: el análisis informa `srid: null` y acepta `encoding` (UTF-8, CP1252, ISO-8859-1) para reanalizar.
- **S5** — Seguridad (skill `arcmap-interop` › Seguridad): ≤ 100 MB, zip slip, zip bomb, `execFile` sin shell con timeout, directorio temporal por `idCarga` que se borra a la hora (tarea de limpieza al arrancar y cada 15 min).
  - Verificación: tests con `../evil.txt` dentro de un zip → `400`; archivo `.exe` → `415`; tiempo agotado → `422`.
- **S6** — **Prueba con datos reales:** `Proyecto SIG/UAGRM.gdb` comprimida → capas `Modulo` (38 polígonos), `OrganoEspecial` (6 puntos), `Infraestructura` (1) y la tabla `Facultad` en `omitidas` ("sin geometría"); `srid: 32720`; las tildes de la vista previa se ven bien.

## Tasks
- [x] **1.1** (S1) Migración + verificación en limpio · evidencia: `bd.py probar` 10/10 con `db/tests/capas_externas.sql`; 4 mutaciones SQL fallan (`.harness/evidencias/T-070/mutaciones.txt`) · commit: 74cd23e
- [x] **1.2** (S5) `interop/archivos.js`: subida, listado seguro, extracción, limpieza + tests de seguridad · evidencia: `archivos.test.js` + `interop.test.js` (zip slip 400, .exe 415, 413, tiempo agotado 422, limpieza a la hora); 11 mutaciones fallan; peticiones reales en `.harness/evidencias/T-070/api-peticiones.txt` · commit: 3b55706
- [x] **1.3** (S2, S4) `interop/gdal.js`: `leerDataset(ruta, {encoding})` con ogrinfo → modelo normalizado + tests · evidencia: `gdal.test.js` (omitidas, srid EPSG/CRS84/null, CP1252 sin .cpg, sin shell, 422 por tiempo) · commit: 3428336
- [x] **1.4** (S2, S3) Endpoint `analizar` + test 415 por formato · evidencia: 415 con la instrucción para .mxd/.lyr/.mdb/.shp suelto; 13 peticiones reales contra `entorno.py` (`.harness/evidencias/T-070/api-peticiones.txt`) · commit: 8943283
- [x] **1.5** (S6) Fixture `api/test/fixtures/UAGRM.gdb.zip` y test de integración · evidencia: Modulo 38 MultiPolygon, OrganoEspecial 6 Point, Infraestructura 1, Facultad omitida, srid 32720, «Pabellón» bien; real: extensión 4326 de PostGIS [-63.199, -17.777, -63.193, -17.773] · commit: 8943283
- [x] **1.6** Pasada de escritorio (ArcMap 10.8 y QGIS contra lo que dijo la API) · evidencia: `escritorio.py revisar T-070` en verde; 9/9 pasos con capturas revisadas en `.harness/evidencias/T-070/escritorio/` (paso 6 repetido, L7) · commit: (docs de este cierre)
- [x] Verificación final del lote: verificar.py --cambiados --todo en verde (lint, vitest web/api, build, pantallas 12, sql, escritorio 3e 10) y --dependencias en verde, 2026-12-02 · evidencia: `.harness/evidencias/T-070/verificaciones.md` · commit: f4717e5

## Log
- **L1** — Definida en planificación (2026-11-30). Pedido del equipo: "queremos que nuestro proyecto sea compatible con ArcMap, es decir, si nuestros compañeros de otros grupos nos pasaran sus archivos nosotros podríamos cargarlos".
- **L2** (2026-12-02, /partes) — Rama apilada sobre `feat/T-013-que-hay-aqui` (lote sin subir), no sobre `develop`: las migraciones 002/003 del lote ya existen, así que la de esta tarea es **004** (S1 decía 002).
- **L3** — Sin 7-Zip en las PC del equipo: el usuario eligió `7zip-bin` (D28). En el contenedor, `USE_SYSTEM_7ZA=true` usa el p7zip de apt; la imagen no se construyó en esta sesión → lote/T-061.
- **L4** — Decisiones de contrato en D29: `carga.json` como lista blanca para T-071, A3 = volver a subir con `encoding`, extensión en 4326 desde PostGIS, códigos `ARCHIVO_INSEGURO` (400), `ARCHIVO_GRANDE` (413), `TIEMPO_AGOTADO`/`ARCHIVO_DANADO`/`SIN_CAPAS` (422). Cualquier falla del análisis borra la carga (A4).
- **L5** — Seguridad: nombre del usuario nunca forma la ruta (`original.<ext>`), `7za l -slt` antes de extraer (rechaza `..`, rutas absolutas, enlaces simbólicos, > 10 000 archivos o > 500 MB declarados), `-pX` para que un comprimido con contraseña falle en vez de esperar teclado, `execFile` sin shell con tope de tiempo y de salida. Límite conocido: los tamaños son los declarados en el índice (lo acota el tope de tiempo).
- **L7** (2026-12-02, 3e) — Escritorio: pasos 1–5 y 7–9 coinciden con la API. El paso 6 falló por la expectativa, no por la API: el `.dbf` sin `.cpg` (LDID 0) guarda `ó`=0xF3 (CP1252) y la API lo lee bien, pero ArcMap 10.8 lo decodifica con su valor por defecto («Pabellen»). Se reescribió el paso: sin `.cpg` → «Pabellen» (justifica A3); el mismo `.dbf` con `.cpg` «1252» → «Pabellón». Para T-072/T-073: todo shapefile exportado lleva `.cpg`.
- **L6** — `harness.json › escritorio.patron` apuntaba a `api/src/modules/arcmap/` (no existe); corregido a `interop/` para que la 3e se exija.
- **L8** — 2026-12-02 (`/partes lote`). Parte 3 del lote, `/code-review` sobre los 42 commits (9 hallazgos corregidos con prueba que falla sin el arreglo, D31), segunda pasada de escritorio de T-071 y corrida total en verde. La tarea pasa a ✅. CSV en 4326, formato por capa, nombres únicos, GDAL ausente → 500 claro, `.CPG` en mayúsculas (484ed2d, D31). Imagen Docker construida: 7za del sistema y GDAL 3.9.3; UAGRM.gdb analizada en Linux.
