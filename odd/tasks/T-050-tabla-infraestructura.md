# T-050 · Tabla de infraestructura

- **CU:** CU-10 · **Prototipo:** P-06 · **Iteración:** 4 · **Depende de:** T-033
- **Clase:** Pequeña · **Riesgo:** 🟢 bajo
- **Rama:** `feat/T-050-tabla-infraestructura` · **Pronóstico:** ~350 líneas
- **Skills:** `api-endpoint`, `react-feature`, `ui-design-system`
- **Estado:** ⬜ Pendiente

## Specs
- **S1** — "El sistema consulta los órganos con su tipo, ubicación (bloque), responsable, horario, superficie y clasificación." (paso 2)
  - Aceptación: 🔒 `GET /api/reportes/infraestructura` desde `v_tabla_infraestructura` → `{filas, totalM2}`.
- **S2** — "El sistema muestra la tabla ordenada por tipo de órgano, con la superficie total al final." (paso 3)
  - Aceptación: DataTable con glifo por tipo, cabecera fija y fila de total destacada (cifra con M8); encima, StatTiles (órganos, m² totales, clase más común).
- **S3** — "El actor filtra u ordena la tabla si lo necesita." (paso 4) → orden por columna y filtro por tipo y clasificación, en el cliente.
- **S4** — "**A1.** Datos incompletos: si en el paso 2 a un órgano le falta algún dato, el sistema muestra \"sin dato\" en esa celda." · "**A2.** Sin registros: si no hay órganos registrados, el sistema muestra un aviso y no genera la tabla."
  - Verificación: tests de UI A1 y A2.
- **S5** — Vista de impresión (`@media print`) con logo y fecha, como respaldo del PDF.

## Tasks
- [ ] **1.1** (S1) Endpoint + test · evidencia: — · commit: —
- [ ] **1.2** (S2, S3, S4) `TablaInfraestructuraPage` + tests A1/A2 · evidencia: — · commit: —
- [ ] **1.3** (S5) Estilos de impresión · evidencia: — · commit: —

## Log
- **L1** — Definida en planificación (2026-11-30).
