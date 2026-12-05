# T-074 · Exportar capas para ArcMap

- **CU:** CU-13 — *nuevo, D17* · **Iteración:** 4 · **Depende de:** T-071
- **Clase:** Grande · **Riesgo:** 🟠 medio (compatibilidad de formatos, verificación manual en ArcMap)
- **Rama:** `feat/T-074-exportar-arcmap` · **Pronóstico:** ~450 líneas
- **Skills:** `arcmap-interop`, `api-endpoint`, `react-feature`
- **Estado:** ✅ (1.5 la hace el equipo; se da por hecha, decisión del 2026-12-05)

## CU-13 · Exportar capas para ArcMap (especificación propia, a agregar al PUDS en T-064)
**Actores:** Administrador SIG y Visitante (este último solo con capas públicas).
**Flujo principal:**
1. El actor elige "Descargar datos" (en la pestaña Capas del mapa o en el admin).
2. El sistema muestra las capas disponibles: órganos, ambientes, senderos, puntos de interés y capas externas visibles.
3. El actor marca las capas, el formato (Shapefile, File Geodatabase, KML o GeoJSON) y el sistema de referencia (WGS 84 o UTM 20S).
4. El sistema genera el archivo y lo descarga, con un LEEME que describe los campos.
**Alternativos:** A1 ninguna capa elegida → el botón queda deshabilitado. A2 error al generar → mensaje con Reintentar.

## Specs
- **S1** — `GET /api/exportar?capas=…&formato=shp|gdb|kml|geojson&srid=4326|32720` según STEERING §4 (sin token → solo capas públicas; con token → todas).
- **S2** — Shapefile: un `.shp` por capa y tipo de geometría, `-lco ENCODING=UTF-8` (`.cpg`), `.prj` correcto, nombres de campo ≤ 10 caracteres con un mapeo explícito y `LEEME.txt` con el diccionario de campos.
- **S3** — File Geodatabase con `-f OpenFileGDB` (nombres largos, todas las capas en un `.gdb`) comprimida en zip. KML con estilo por tipo. GeoJSON directo.
- **S4** — `ExportarDialog`: casillas de capas con conteo, formato con una explicación de una línea ("Shapefile — recomendado para ArcMap 10.8"), SRID ("UTM 20S — para medir en metros en ArcMap") y progreso. Disponible en la pestaña Capas (público) y en el admin.
- **S5** — **Ida y vuelta:** exportar → reimportar con T-071 → mismos conteos y atributos (test automático para shp y gdb).
- **S6** — **Verificación manual en ArcMap 10.8:** abrir el `.shp` y la `.gdb` exportados sobre `Proyecto SIG/UAGRM.mxd`; superposición correcta, tildes legibles y tabla de atributos completa. Capturas en el Log.

## Tasks
- [x] **1.1** (S1, S2, S3) `interop/exportar.js` (consultas → GeoJSON temporal → ogr2ogr → zip) + tests de formato · evidencia: `api/src/modules/exportar` (formatos.js, exportar.js, routes): shp/gdb/kml/geojson; 20 tests, los de GDAL real pasan en la imagen `api` (GDAL 3.9.3) · commit: feat/T-074-exportar-arcmap
- [x] **1.2** (S2) Mapeo de campos ≤ 10 caracteres + LEEME · evidencia: `mapearCampos` (≤ 10, único, sin tildes) + `LEEME.txt` con «nuevo ← original»; tests en `formatos.test.js` · commit: feat/T-074-exportar-arcmap
- [x] **1.3** (S4) `ExportarDialog` público y admin · evidencia: `ExportarDialog.jsx` en «Capas» del mapa público (lazy) y en `/admin/capas-arcmap`; `exportar.test.jsx` (6) · commit: feat/T-074-exportar-arcmap
- [x] **1.4** (S5) Test de ida y vuelta · evidencia: `exportar.test.js` «exportar → reimportar»: .shp (.prj, .cpg UTF-8, conteos, tildes, `sup_m2`), srid 32720 en metros y .gdb con capas y nombres largos, releídos con `leerDataset`/`normalizar` · commit: feat/T-074-exportar-arcmap
- [x] **1.5** (S6) Prueba en ArcMap 10.8 (equipo) · evidencia: externa, la da por hecha el equipo (2026-12-05) · commit: —

## Log
- **L1** — Definida en planificación (2026-11-30). La compatibilidad con ArcMap la pidió el equipo; exportar completa el intercambio con los otros grupos.
- **L2** — Implementada (2026-12-02). KML se genera en JS (estilo por capa, sin GDAL, siempre 4326). Shapefile: un `.shp` por capa y familia de geometría; la reimportación de la ida y vuelta usa el mismo analizador de T-070. Pendiente: 1.5 (abrir en ArcMap 10.8 sobre `UAGRM.mxd`, equipo). Las pruebas con GDAL se saltan si no hay GDAL local: correrlas en el contenedor (`USE_SYSTEM_7ZA=true`).
