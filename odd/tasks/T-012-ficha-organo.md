# T-012 · Ficha del órgano especial

- **CU:** CU-08 (flujo principal) · **Prototipo:** P-02 · **Iteración:** 2 · **Depende de:** T-010
- **Clase:** Pequeña · **Riesgo:** 🟠 medio (parser de horarios con formatos reales variados)
- **Rama:** `feat/T-012-ficha-organo` · **Pronóstico:** ~450 líneas
- **Skills:** `api-endpoint`, `react-feature`, `ui-design-system`, `ux-patterns`
- **Estado:** ⬜ Pendiente

## Specs
- **S1** — "El actor toca o hace clic sobre un órgano especial en el mapa. El sistema identifica el elemento seleccionado. El sistema solicita a la API los atributos del órgano." (pasos 1–3)
  - Aceptación: `GET /api/organos/:id` → Ficha con `superficieTotalM2`; `404` si no existe o está inactivo. Abre en `/organo/:id` (enlace compartible).
- **S2** — "El sistema muestra la ficha: nombre, función, responsable, horario de atención, teléfono, servicios, superficie y fotografía." (paso 4)
  - Aceptación: `FichaOrgano` según DESIGN_SYSTEM §10: foto hero (o patrón con glifo), nombre en Fraunces, superficie con contador M8 y "(sin dato)" en los campos vacíos. Sheet en `medio` en móvil (M5) y panel con cross-fade en escritorio.
- **S3** — "El actor cierra la ficha o elige \"Cómo llegar\" (CU-09)." (paso 5) → botón primario; enlaza a T-041 (hasta entonces, deshabilitado con el tooltip "Próximamente").
- **S4** — Acciones rápidas: **Llamar** (`tel:`, solo si hay teléfono), **Compartir** (Web Share API; si no está, copia el enlace y avisa con un toast) y **¿Qué hay aquí?** (T-013).
- **S5** — Badge "Abierto ahora / Cerrado / Pronto cierra" con un parser puro `horario.js` en zona `America/La_Paz` (skill `ux-patterns`). Tests con **todos** los formatos de `Proyecto SIG/organos_datos.json`; si no se puede interpretar, no hay badge.
- **S6** — Estados: skeleton con la forma de la ficha y error con Reintentar.

## Tasks
- [ ] **1.1** (S1) Endpoint ficha (consulta con `SUM(superficie_m2)`) + tests 200/404 · evidencia: — · commit: —
- [ ] **1.2** (S5) `shared/lib/horario.js` + tests con los formatos reales · evidencia: — · commit: —
- [ ] **1.3** (S2, S6) `FichaOrgano` + skeleton + error · evidencia: — · commit: —
- [ ] **1.4** (S3, S4) Acciones rápidas · evidencia: — · commit: —
- [ ] **1.5** (S1) Ruta `/organo/:id` sincronizada con la selección y el botón atrás · evidencia: — · commit: —

## Log
- **L1** — Definida en planificación (2026-11-30).
