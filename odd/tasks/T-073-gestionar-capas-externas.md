# T-073 · Gestionar capas externas

- **CU:** CU-12 (mantenimiento) · **Iteración:** 4 · **Depende de:** T-071
- **Clase:** Pequeña · **Riesgo:** 🟢 bajo
- **Rama:** `feat/T-073-gestionar-capas-externas` · **Pronóstico:** ~300 líneas
- **Skills:** `api-endpoint`, `react-feature`, `ux-patterns`
- **Estado:** ⬜ Pendiente

## Specs
- **S1** — Lista en `CapasArcmapPage`: tarjetas con mini-mapa, nombre, grupo de origen, formato, SRID original, total, fecha, quién la importó e interruptor "Visible en el mapa público".
- **S2** — 🔒 `PUT /api/capas-externas/:id` para editar nombre, grupo, campo etiqueta y estilo (selector de color de la paleta rotativa, opacidad y grosor, con vista previa en vivo).
- **S3** — 🔒 `DELETE /api/capas-externas/:id` con ConfirmDialog ("Se eliminarán N elementos. Esta acción no se puede deshacer.") → `204` en cascada.
- **S4** — Estado vacío: "Aún no hay capas de otros grupos" + "Importar desde ArcMap".

## Tasks
- [ ] **1.1** (S2, S3) Endpoints + tests · evidencia: — · commit: —
- [ ] **1.2** (S1, S4) Lista de tarjetas + interruptor de visibilidad · evidencia: — · commit: —
- [ ] **1.3** (S2, S3) Editor de estilo y eliminar · evidencia: — · commit: —

## Log
- **L1** — Definida en planificación (2026-11-30).
