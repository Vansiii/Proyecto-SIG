# T-034 · Shell y tablero de administración

- **CU:** contenedor de CU-02..05, CU-10..13 · **Prototipo:** P-05 · **Iteración:** 2 · **Depende de:** T-021
- **Clase:** Pequeña · **Riesgo:** 🟢 bajo
- **Rama:** `feat/T-034-shell-admin` · **Pronóstico:** ~400 líneas
- **Skills:** `ui-design-system`, `ux-patterns`, `api-endpoint`
- **Estado:** ⬜ Pendiente

## Specs
- **S1** — Layout admin (DESIGN_SYSTEM §11.4): sidebar azul-800 fija, colapsable a íconos, con *Tablero · Órganos · Digitalizar · Senderos y seguridad · Tabla de infraestructura · Capas ArcMap · Ver mapa público*; barra superior con migas de pan, tema y menú de usuario (cerrar sesión). En móvil, la sidebar es un cajón.
- **S2** — Tablero: cabecera con aurora y saludo; StatTiles con contador M8 (órganos activos, superficie total en m², km de senderos, puntos de seguridad y capas externas) y accesos rápidos a las tareas frecuentes.
  - Aceptación: 🔒 `GET /api/admin/resumen` devuelve los 5 indicadores en una consulta.
- **S3** — Transiciones M14 entre páginas y el admin en tema claro por defecto.
- **S4** — Estados vacíos con acción (p. ej. "Aún no hay senderos. **Dibujar el primero**").

## Tasks
- [ ] **1.1** (S2) Endpoint `resumen` + test · evidencia: — · commit: —
- [ ] **1.2** (S1, S3) `AdminLayout`, `SidebarAdmin`, migas de pan y transiciones · evidencia: — · commit: —
- [ ] **1.3** (S2, S4) `TableroPage` con StatTiles y accesos rápidos · evidencia: — · commit: —

## Log
- **L1** — Definida en planificación (2026-11-30).
