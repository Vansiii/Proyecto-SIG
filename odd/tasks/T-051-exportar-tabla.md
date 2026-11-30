# T-051 · Exportar tabla de infraestructura a PDF y Excel

- **CU:** CU-10 (pasos 5–6) · **Prototipo:** P-06 · **Iteración:** 4 · **Depende de:** T-050
- **Clase:** Pequeña · **Riesgo:** 🟠 medio (generación de archivos y codificación)
- **Rama:** `feat/T-051-exportar-tabla` · **Pronóstico:** ~300 líneas
- **Skills:** `api-endpoint`
- **Estado:** ⬜ Pendiente

## Specs
- **S1** — "El actor elige \"Exportar\" en formato PDF o Excel. El sistema genera el archivo y lo descarga." (pasos 5–6)
  - Aceptación: 🔒 `GET /api/reportes/infraestructura?formato=pdf|xlsx` con `Content-Disposition: attachment; filename="tabla-infraestructura-AAAA-MM-DD.(pdf|xlsx)"`.
- **S2** — PDF (`pdfkit`): cabecera azul UAGRM con filete rojo, logo, título, fecha y usuario; tabla con filas alternas, "(sin dato)" en gris y total al pie; A4 horizontal; tildes correctas (fuente embebida).
- **S3** — Excel (`exceljs`): hoja "Órganos Especiales" con encabezados en negrita y fondo azul, anchos ajustados, columna de superficie numérica con formato `#,##0.00` y fila de total con fórmula `SUM`.
- **S4** — En la UI, botones de exportar con estado de carga y toast al terminar; si falla, toast de error con Reintentar.
  - Verificación: tests que comprueban el tipo MIME y que el xlsx se puede volver a leer con exceljs (número de filas + total).

## Tasks
- [ ] **1.1** (S1, S3) Exportación xlsx + test · evidencia: — · commit: —
- [ ] **1.2** (S1, S2) Exportación pdf + test de MIME · evidencia: — · commit: —
- [ ] **1.3** (S4) Botones de exportar en la página · evidencia: — · commit: —

## Log
- **L1** — Definida en planificación (2026-11-30).
