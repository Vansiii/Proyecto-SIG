# T-070 · Analizar archivos de ArcMap (GDAL)

- **CU:** CU-12 (pasos 1–4) — *nuevo, D17* · **Iteración:** 3 · **Depende de:** T-004, T-034
- **Clase:** Grande · **Riesgo:** 🔴 alto (subida de archivos no confiables, ejecución de procesos externos, migración)
- **Rama:** `feat/T-070-analizar-arcmap` · **Pronóstico:** ~650 líneas
- **Skills:** `arcmap-interop`, `api-endpoint`, `postgis-sql`
- **Estado:** ⬜ Pendiente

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
- **S1** — Migración `db/migrations/002_capas_externas.sql` con `capa_externa` y `entidad_externa` (skill `arcmap-interop`, D15).
- **S2** — Pasos 2–3: 🔒 `POST /api/interop/analizar` (multipart) → `{idCarga, formato, capas:[{nombre, tipoGeometria, total, srid, campos, extension, muestra}], omitidas:[{nombre, motivo}]}`.
  - Aceptación: admite los formatos de la tabla de la skill; extrae `.zip`, `.7z`, `.mpk` y `.lpk` con 7z; detecta `.gdb`, `.shp`, `.kml` y `.geojson` en el interior; `ogrinfo -json` con lista blanca de nombres de capa; `muestra` = 5 filas de atributos.
- **S3** — A1: `415 {codigo:"FORMATO_NO_ADMITIDO", mensaje}` con la instrucción concreta ("Pide al grupo: File → Share As → Map Package (.mpk)").
- **S4** — A2/A3: el análisis informa `srid: null` y acepta `encoding` (UTF-8, CP1252, ISO-8859-1) para reanalizar.
- **S5** — Seguridad (skill `arcmap-interop` › Seguridad): ≤ 100 MB, zip slip, zip bomb, `execFile` sin shell con timeout, directorio temporal por `idCarga` que se borra a la hora (tarea de limpieza al arrancar y cada 15 min).
  - Verificación: tests con `../evil.txt` dentro de un zip → `400`; archivo `.exe` → `415`; tiempo agotado → `422`.
- **S6** — **Prueba con datos reales:** `Proyecto SIG/UAGRM.gdb` comprimida → capas `Modulo` (38 polígonos), `OrganoEspecial` (6 puntos), `Infraestructura` (1) y la tabla `Facultad` en `omitidas` ("sin geometría"); `srid: 32720`; las tildes de la vista previa se ven bien.

## Tasks
- [ ] **1.1** (S1) Migración + verificación en limpio · evidencia: — · commit: —
- [ ] **1.2** (S5) `interop/archivos.js`: subida, listado seguro, extracción, limpieza + tests de seguridad · evidencia: — · commit: —
- [ ] **1.3** (S2, S4) `interop/gdal.js`: `analizar(ruta, encoding)` con ogrinfo → modelo normalizado + tests · evidencia: — · commit: —
- [ ] **1.4** (S2, S3) Endpoint `analizar` + test 415 por formato · evidencia: — · commit: —
- [ ] **1.5** (S6) Fixture `api/test/fixtures/UAGRM.gdb.zip` y test de integración · evidencia: — · commit: —

## Log
- **L1** — Definida en planificación (2026-11-30). Pedido del equipo: "queremos que nuestro proyecto sea compatible con ArcMap, es decir, si nuestros compañeros de otros grupos nos pasaran sus archivos nosotros podríamos cargarlos".
