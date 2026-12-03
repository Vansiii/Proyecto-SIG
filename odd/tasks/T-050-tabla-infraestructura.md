# T-050 · Tabla de infraestructura

- **CU:** CU-10 · **Prototipo:** P-06 · **Iteración:** 4 · **Depende de:** T-033
- **Clase:** Pequeña · **Riesgo:** 🟢 bajo
- **Rama:** `feat/T-050-tabla-infraestructura` · **Pronóstico:** ~350 líneas
- **Skills:** `api-endpoint`, `react-feature`, `ui-design-system`
- **Estado:** ✅ Hecha y verificada (lote 2026-12-02)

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
- [x] **1.1** (S1) Endpoint + test · evidencia: `reportes.test.js`, `.harness/evidencias/T-050/api-peticiones.txt` (6 peticiones reales) · commit: a72c21a
- [x] **1.2** (S2, S3, S4) `TablaInfraestructuraPage` + tests A1/A2 · evidencia: `reportes.test.jsx` (5), capturas §16 en `web/revisadas.md`, `flujo.txt`, `mutaciones.txt` 10/10 · commit: 2613adf, 188fe9d
- [x] **1.3** (S5) Estilos de impresión · evidencia: `web/flujo-3-impresion-desde-oscuro.png` · commit: 2613adf
- [x] Verificación final del lote: verificar.py --cambiados --todo en verde (lint, vitest web/api, build, pantallas 12, sql, escritorio 3e 10) y --dependencias en verde, 2026-12-02 · evidencia: `.harness/evidencias/T-050/verificaciones.md` · commit: f4717e5

## Log
- **L1** — Definida en planificación (2026-11-30).
- **L2** — 2026-12-02 · Hecha en una sesión con `/partes` (partes 1 y 2) y verificada (`verificaciones.md`). Decisiones: órgano sin ambientes → `superficieM2: null` («sin dato», A1) en vez del 0 de la vista (`NULLIF` en el repositorio, la vista del PUDS no cambia); `clasificaciones` como arreglo; el pie suma las filas visibles cuando hay filtro y usa el `totalM2` de PostGIS sin filtro; «clase más común» cuenta las clases de las filas (empate → la menor). `StatTile` ahora formatea en es-BO (afecta tablero, ficha y panel de superficie). Página en `features/reportes/` (como `features/admin/`), sin `pages/TablaInfraestructuraPage.jsx` de STEERING. Solo JSON: `?formato=pdf|xlsx` → T-051.
- **L3** — 2026-12-02 (`/partes lote`). Parte 3 del lote, `/code-review` sobre los 42 commits (9 hallazgos corregidos con prueba que falla sin el arreglo, D31), segunda pasada de escritorio de T-071 y corrida total en verde. La tarea pasa a ✅.
