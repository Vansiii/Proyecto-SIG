# T-032 · Editar atributos del órgano especial

- **CU:** CU-04 · **Prototipo:** P-05 · **Iteración:** 3 · **Depende de:** T-030
- **Clase:** Pequeña · **Riesgo:** 🟢 bajo
- **Rama:** `feat/T-032-editar-atributos` · **Pronóstico:** ~400 líneas
- **Skills:** `api-endpoint`, `react-feature`, `ux-patterns`
- **Estado:** ⬜ Pendiente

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
- [ ] **1.1** (S2) Validadores + tests (web y api) · evidencia: — · commit: —
- [ ] **1.2** (S1, S3) `FormAtributos` + vista previa · evidencia: — · commit: —
- [ ] **1.3** (S4) A1/A2 + tests · evidencia: — · commit: —
- [ ] **1.4** (S5) Subida de foto + endpoint 🔒 `POST /api/organos/:id/foto` · evidencia: — · commit: —

## Log
- **L1** — Definida en planificación (2026-11-30).
