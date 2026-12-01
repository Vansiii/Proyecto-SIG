# T-030 · Gestionar órganos especiales

- **CU:** CU-02 · **Prototipo:** P-05 · **Iteración:** 2 · **Depende de:** T-034
- **Clase:** Grande · **Riesgo:** 🟠 medio (escritura en datos persistentes)
- **Rama:** `feat/T-030-gestionar-organos` · **Pronóstico:** ~550 líneas
- **Skills:** `api-endpoint`, `react-feature`, `ui-design-system`, `ux-patterns`
- **Estado:** ✅ Hecha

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
- [x] **1.1** (S1, S3, S4, S5) Endpoints de escritura + validación + tests (201, 200, 409, 204, sin token) · evidencia: `organos.routes.js`/`organos.repository.js` · evidencia: `organos.admin.test.js` (401 sin token, 201, 409 sin mayúsculas/tildes y por 23505, 422, 200, 404, 204 baja lógica); 43 tests api, lint OK. Sin probar contra PostGIS real · commit: —
- [x] **1.2** (S1) `ListaOrganos` (DataTable) con filtros · evidencia: `OrganosPage.jsx` (tabla, «Mostrar inactivos») · evidencia: `organos.test.jsx` y navegador · commit: —
- [x] **1.3** (S2, S3, S4) `FormOrgano` en Drawer + mutaciones + invalidación · evidencia: `FormOrgano.jsx` en cajón lateral (`Dialog lateral`) + `useOrganosAdmin.js` · evidencia: tests crear/editar/obligatorios/409 y navegador (error 409 en el campo); invalida organos, capas, buscar, organo, admin-resumen · commit: —
- [x] **1.4** (S5) Baja lógica y reactivar · evidencia: ConfirmDialog + Reactivar (PUT con `estado`) · evidencia: tests S5 · commit: —
- [x] **1.5** (S6) Acciones de extensión · evidencia: botones «Digitalizar» y «Atributos» deshabilitados con «Próximamente» (T-031, T-032) · evidencia: `OrganosPage.jsx` · commit: —

## Log
- **L1** — Definida en planificación (2026-11-30).
- **L2** — Implementación (2026-12-01). El `PUT` solo guarda nombre, tipo, descripción y `estado` opcional (reactivar); T-032 amplía los campos. Un órgano nuevo no tiene `ubicacion` y no sale en el mapa hasta digitalizarlo (T-031). 58 tests web, lint y build OK.
