# T-030 · Gestionar órganos especiales

- **CU:** CU-02 · **Prototipo:** P-05 · **Iteración:** 2 · **Depende de:** T-034
- **Clase:** Grande · **Riesgo:** 🟠 medio (escritura en datos persistentes)
- **Rama:** `feat/T-030-gestionar-organos` · **Pronóstico:** ~550 líneas
- **Skills:** `api-endpoint`, `react-feature`, `ui-design-system`, `ux-patterns`
- **Estado:** ⬜ Pendiente

## Specs
- **S1** — "El actor selecciona \"Órganos Especiales\" en el panel de administración. El sistema muestra la lista de órganos registrados con su tipo y estado." (pasos 1–2)
  - Aceptación: 🔒 `GET /api/organos?todos=1`; DataTable con glifo, nombre, tipo, estado (badge), última actualización y acciones.
- **S2** — "El actor elige \"Nuevo\", o selecciona un órgano y elige \"Editar\". El sistema muestra el formulario con nombre, tipo de órgano y descripción." (pasos 3–4)
  - Aceptación: un Drawer lateral con el formulario; el tipo se elige con tarjetas visuales (glifo + color) de los 6 tipos.
- **S3** — "El actor completa los datos y presiona \"Guardar\". El sistema valida los datos y guarda el registro. El sistema actualiza la lista y la capa del mapa." (pasos 5–7)
  - Aceptación: 🔒 `POST /api/organos` → `201`, `PUT /api/organos/:id` → `200`, guardando `actualizado_por` y `fecha_actualizacion`; se invalidan `['organos']` y `['capas']`; toast de éxito.
- **S4** — "**A1.** Nombre duplicado: si en el paso 6 ya existe un órgano con el mismo nombre, el sistema muestra un aviso y no guarda."
  - Verificación: test de API `409 NOMBRE_DUPLICADO` (sin distinguir mayúsculas ni tildes) y test de UI con el error en el campo.
- **S5** — "**A2.** Dar de baja: si en el paso 3 el actor elige \"Eliminar\", el sistema pide confirmación y marca el órgano como inactivo (baja lógica) para conservar su historial."
  - Aceptación: ConfirmDialog con el texto de `ux-patterns`; 🔒 `DELETE` → `estado='inactivo'`, `204`; filtro "Mostrar inactivos" y acción "Reactivar".
- **S6** — Puntos de extensión hacia CU-03 y CU-04: acciones "Digitalizar en el mapa" (T-031) y "Editar atributos" (T-032) en cada fila.

## Tasks
- [ ] **1.1** (S1, S3, S4, S5) Endpoints de escritura + validación + tests (201, 200, 409, 204, sin token) · evidencia: — · commit: —
- [ ] **1.2** (S1) `ListaOrganos` (DataTable) con filtros · evidencia: — · commit: —
- [ ] **1.3** (S2, S3, S4) `FormOrgano` en Drawer + mutaciones + invalidación · evidencia: — · commit: —
- [ ] **1.4** (S5) Baja lógica y reactivar · evidencia: — · commit: —
- [ ] **1.5** (S6) Acciones de extensión · evidencia: — · commit: —

## Log
- **L1** — Definida en planificación (2026-11-30).
