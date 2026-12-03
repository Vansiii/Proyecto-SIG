# T-051 · Exportar tabla de infraestructura a PDF y Excel

- **CU:** CU-10 (pasos 5–6) · **Prototipo:** P-06 · **Iteración:** 4 · **Depende de:** T-050
- **Clase:** Pequeña · **Riesgo:** 🟠 medio (generación de archivos y codificación)
- **Rama:** `feat/T-051-exportar-tabla` · **Pronóstico:** ~300 líneas
- **Skills:** `api-endpoint`
- **Estado:** ✅ Hecha y verificada (lote 2026-12-02)

## Specs
- **S1** — "El actor elige \"Exportar\" en formato PDF o Excel. El sistema genera el archivo y lo descarga." (pasos 5–6)
  - Aceptación: 🔒 `GET /api/reportes/infraestructura?formato=pdf|xlsx` con `Content-Disposition: attachment; filename="tabla-infraestructura-AAAA-MM-DD.(pdf|xlsx)"`.
- **S2** — PDF (`pdfkit`): cabecera azul UAGRM con filete rojo, logo, título, fecha y usuario; tabla con filas alternas, "(sin dato)" en gris y total al pie; A4 horizontal; tildes correctas (fuente embebida).
- **S3** — Excel (`exceljs`): hoja "Órganos Especiales" con encabezados en negrita y fondo azul, anchos ajustados, columna de superficie numérica con formato `#,##0.00` y fila de total con fórmula `SUM`.
- **S4** — En la UI, botones de exportar con estado de carga y toast al terminar; si falla, toast de error con Reintentar.
  - Verificación: tests que comprueban el tipo MIME y que el xlsx se puede volver a leer con exceljs (número de filas + total).

## Tasks
- [x] **1.1** (S1, S3) Exportación xlsx + test · evidencia: `reportes.test.js` (relee el xlsx con exceljs), `.harness/evidencias/T-051/api-peticiones.txt`, `xlsx-leido.txt` · commit: 6155969
- [x] **1.2** (S1, S2) Exportación pdf + test de MIME · evidencia: `reportes.test.js` (MIME, fuente embebida, A4 horizontal), `pdf-pagina-1.png`, `pdf-pagina-2.png` (varias páginas) · commit: 6155969, 077a855
- [x] **1.3** (S4) Botones de exportar en la página · evidencia: `reportes.test.jsx` (2 de S4), capturas §16 en `web/revisadas.md`, `flujo.txt`, `mutaciones.txt` 17/17 · commit: 26480af
- [x] Verificación final del lote: verificar.py --cambiados --todo en verde (lint, vitest web/api, build, pantallas 12, sql, escritorio 3e 10) y --dependencias en verde, 2026-12-02 · evidencia: `.harness/evidencias/T-051/verificaciones.md` · commit: f4717e5

## Log
- **L1** — Definida en planificación (2026-11-30).
- **L2** — 2026-12-02 · Hecha en una sesión con `/partes` (partes 1 y 2) y verificada (`verificaciones.md`). Decisiones: formato desconocido → `422 DATOS_INVALIDOS` (convención del proyecto); fecha del nombre en `America/La_Paz`; usuario del PDF = `usuario.nombre` por el `sub` del token; fuente Plus Jakarta Sans de `@fontsource` (WOFF) embebida; logo provisional (`favicon.svg` → `api/assets/logo.png`) hasta el escudo oficial; las etiquetas de tipo y clase se copian en `reportes.export.js` (están en la web); filas del PDF que crecen con el texto y títulos repetidos en cada página; «(sin dato)» también en el xlsx (el `SUM` lo ignora). En la UI, bajo `lg` los botones dicen «PDF»/«Excel» e Imprimir es solo icono, con nombre accesible completo. CORS expone `Content-Disposition`. `api()` acepta `crudo` para descargas.
- **L3** — 2026-12-02 (`/partes lote`). Parte 3 del lote, `/code-review` sobre los 42 commits (9 hallazgos corregidos con prueba que falla sin el arreglo, D31), segunda pasada de escritorio de T-071 y corrida total en verde. La tarea pasa a ✅. La imagen Docker no copiaba `assets/` (PDF 500 en el contenedor): corregido (f4717e5); carga del PDF vista en Chrome real.
