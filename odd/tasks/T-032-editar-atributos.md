# T-032 · Editar atributos del órgano especial

- **CU:** CU-04 · **Prototipo:** P-05 · **Iteración:** 3 · **Depende de:** T-030
- **Clase:** Pequeña · **Riesgo:** 🟢 bajo
- **Rama:** `feat/T-032-editar-atributos` · **Pronóstico:** ~400 líneas
- **Skills:** `api-endpoint`, `react-feature`, `ux-patterns`
- **Estado:** ✅ Hecha

## Specs
- **S1** — "El sistema muestra el formulario con responsable, horario de atención, teléfono, correo, servicios que presta, bloque o piso y fotografía." (paso 2)
  - Aceptación: `FormAtributos` agrupado (Contacto, Atención, Ubicación, Foto) con vista previa en vivo de la ficha pública al lado (escritorio).
- **S2** — "El sistema valida el formato del teléfono, del correo y del horario." (paso 5)
  - Aceptación: validadores compartidos (`shared/lib/validators.js` en web, equivalentes en api): teléfono boliviano (7–8 dígitos, `+591` opcional), correo y horario interpretable por `horario.js` (T-012) o aviso "no se podrá mostrar Abierto/Cerrado".
- **S3** — "El sistema guarda los cambios y registra la fecha de actualización. La ficha pública del órgano muestra la nueva información." (pasos 6–7)
  - Aceptación: 🔒 `PUT /api/organos/:id` (de T-030) guarda `actualizado_por` y `fecha_actualizacion`; se invalida `['organo', id]`.
- **S4** — "**A1.** Formato inválido: … el sistema marca el campo y no guarda." · "**A2.** Cancelar: en cualquier paso, el actor puede cancelar y el sistema descarta los cambios."
  - Verificación: tests de UI A1 y A2; si hay cambios sin guardar, cancelar pide confirmación.
- **S5** — Fotografía: subida de imagen (≤ 3 MB, JPG/PNG/WebP), convertida a WebP de 1600 px en la API (`sharp`) y guardada en el volumen `uploads/`; solo la ruta va a `foto_url` (PUDS §3.2.2.1).

## Tasks
- [x] **1.1** (S2) Validadores + tests (web y api) · evidencia: `api/src/lib/validadores.js` y `web/src/shared/lib/validators.js` · evidencia: `validadores.test.js` y `validators.test.js` · commit: —
- [x] **1.2** (S1, S3) `FormAtributos` + vista previa · evidencia: `AtributosPage.jsx` (Contacto, Atención, Ubicación, Foto) + vista previa con `FichaContenido` · evidencia: `atributos.test.jsx` y navegador a 1280 px · commit: —
- [x] **1.3** (S4) A1/A2 + tests · evidencia: A1 (campos inválidos) y A2 (cancelar con confirmación si hay cambios) · evidencia: `atributos.test.jsx` · commit: —
- [x] **1.4** (S5) Subida de foto + endpoint 🔒 `POST /api/organos/:id/foto` · evidencia: `POST /api/organos/:id/foto` con `sharp` · evidencia: `organos.admin.test.js` (WebP de 1600 px, 401, 415, 413, 404; archivo servido por `/uploads`); 64 tests api · commit: —

## Log
- **L1** — Definida en planificación (2026-11-30).
- **L2** — Implementación (2026-12-01). `PUT /organos/:id` solo actualiza las columnas presentes en el cuerpo (lista fija), así el formulario de CU-02 no borra atributos. Teléfono se guarda normalizado (7–8 dígitos). La foto se envía como cuerpo crudo con su Content-Type (sin multer) y se guarda en `UPLOADS_DIR` (por defecto `api/uploads`, en `.gitignore`); en Docker hace falta un volumen (T-061). Se agregó la dependencia `sharp`. 68 tests web, lint y build OK.
