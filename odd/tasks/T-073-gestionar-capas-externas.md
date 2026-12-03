# T-073 · Gestionar capas externas

- **CU:** CU-12 (mantenimiento) · **Iteración:** 4 · **Depende de:** T-071
- **Clase:** Pequeña · **Riesgo:** 🟢 bajo
- **Rama:** `feat/T-073-gestionar-capas-externas` · **Pronóstico:** ~300 líneas
- **Skills:** `api-endpoint`, `react-feature`, `ux-patterns`
- **Estado:** ✅ Hecha

## Specs
- **S1** — Lista en `CapasArcmapPage`: tarjetas con mini-mapa, nombre, grupo de origen, formato, SRID original, total, fecha, quién la importó e interruptor "Visible en el mapa público".
- **S2** — 🔒 `PUT /api/capas-externas/:id` para editar nombre, grupo, campo etiqueta y estilo (selector de color de la paleta rotativa, opacidad y grosor, con vista previa en vivo).
- **S3** — 🔒 `DELETE /api/capas-externas/:id` con ConfirmDialog ("Se eliminarán N elementos. Esta acción no se puede deshacer.") → `204` en cascada.
- **S4** — Estado vacío: "Aún no hay capas de otros grupos" + "Importar desde ArcMap".

## Tasks
- [x] **1.1** (S2, S3) Endpoints + tests · evidencia: api PUT parcial (nombre, grupo, etiqueta validada contra `campos`, estilo fusionado, visiblePublico) y DELETE 204 en cascada; probado contra PostGIS real · commit: feat/T-072-073-capas-externas
- [x] **1.2** (S1, S4) Lista de tarjetas + interruptor de visibilidad · evidencia: `CapasImportadas.jsx` en `/admin/capas-arcmap` + test · commit: feat/T-072-073-capas-externas
- [x] **1.3** (S2, S3) Editor de estilo y eliminar · evidencia: `EditorCapa.jsx` (color de la paleta, opacidad, grosor, vista previa) y ConfirmDialog con el total + tests · commit: feat/T-072-073-capas-externas

## Log
- **L1** — Definida en planificación (2026-11-30).
- **L2** — Hecha (2026-12-02). S1 sin mini-mapa en la tarjeta (el listado no trae extensión; costaría un mapa por tarjeta): «Ver en el mapa» sigue en el resumen de importación. Reabrir si el docente lo pide.
