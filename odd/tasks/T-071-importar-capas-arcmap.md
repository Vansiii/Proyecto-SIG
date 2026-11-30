# T-071 · Importar capas de ArcMap a PostGIS

- **CU:** CU-12 (pasos 4–5) · **Iteración:** 3 · **Depende de:** T-070
- **Clase:** Grande · **Riesgo:** 🔴 alto (escritura masiva de datos, reproyección)
- **Rama:** `feat/T-071-importar-arcmap` · **Pronóstico:** ~700 líneas
- **Skills:** `arcmap-interop`, `api-endpoint`, `react-feature`, `ui-design-system`, `ux-patterns`
- **Estado:** ⬜ Pendiente

## Specs
- **S1** — Paso 4 (UI): página `CapasArcmapPage` → **Dropzone** (DESIGN_SYSTEM §10) con la tabla de formatos admitidos y no admitidos como ayuda, seguida de un **stepper** *Subir → Analizar → Revisar capas → Importar* con progreso de subida real (`XMLHttpRequest.upload.onprogress`).
- **S2** — Revisión: una tarjeta por capa con tipo de geometría (ícono), total de elementos, SRID (selector si falta, A2), mini-mapa con la extensión reproyectada en el cliente, tabla de 5 filas de muestra, selector de codificación (A3), nombre editable, grupo de origen (con autocompletado de los ya usados) y campo etiqueta. Si la extensión cae lejos de Santa Cruz, aviso "¿SRID correcto?".
- **S3** — Paso 5: 🔒 `POST /api/interop/importar` → por cada capa: `ogr2ogr` a GeoJSON 4326 (`-nlt CONVERT_TO_LINEAR -dim XY -resolveDomains`), inserción por lotes de 1000 en una transacción, `ST_MakeValid`, `total_entidades`, color de la paleta rotativa (§2.4) y `visible_publico = false`.
  - Aceptación: `201 [CapaExterna]`; si una capa falla, no queda nada a medias de esa capa (rollback) y el resto informa su resultado.
- **S4** — Resumen final con el texto de `ux-patterns` ("Importamos 3 capas (412 elementos) de «Grupo 4»…"), botón "Ver en el mapa" y "Publicar en el mapa público".
- **S5** — **Ida y vuelta con datos reales:** importar `UAGRM.gdb` → 38 + 6 + 1 entidades; las coordenadas de `OrganoEspecial` coinciden (± 1 m) con las lat/lon de `organos_datos.json`.

## Tasks
- [ ] **1.1** (S3) `interop/gdal.js`: `convertir(ruta, capa, opciones)` + inserción por lotes + tests · evidencia: — · commit: —
- [ ] **1.2** (S3) Endpoint `importar` + tests (éxito, rollback por capa, idCarga vencido) · evidencia: — · commit: —
- [ ] **2.1** (S1) Dropzone + stepper + progreso · evidencia: — · commit: —
- [ ] **2.2** (S2) Tarjetas de revisión con mini-mapa y muestra · evidencia: — · commit: —
- [ ] **2.3** (S4) Resumen y acciones · evidencia: — · commit: —
- [ ] **2.4** (S5) Prueba de integración con `UAGRM.gdb` · evidencia: — · commit: —

## Log
- **L1** — Definida en planificación (2026-11-30).
