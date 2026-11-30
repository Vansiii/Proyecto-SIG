# T-065 · Pulido de microinteracciones y rendimiento

- **CU:** transversal · **Iteración:** 4 · **Depende de:** T-060
- **Clase:** Pequeña · **Riesgo:** 🟠 medio (optimizar sin romper)
- **Rama:** `perf/T-065-pulido` · **Pronóstico:** variable
- **Skills:** `ui-design-system`, `react-feature`
- **Estado:** ⬜ Pendiente

## Specs
- **S1** — Presupuestos de DESIGN_SYSTEM §14: LCP < 2,5 s en 4G simulado (Moto G Power en Lighthouse), JS inicial < 250 KB gzip, INP < 200 ms y Lighthouse ≥ 90 en Performance, Accessibility y Best Practices en `/` y `/organo/:id`.
  - Verificación: informes de Lighthouse adjuntos en el Log (antes y después).
- **S2** — Carga diferida verificada (`/admin/*`, leaflet-draw, cmdk, interop y exportación) con el análisis de bundle (`rollup-plugin-visualizer`).
- **S3** — Repaso del catálogo de movimiento §7.2: cada animación M1–M16 implementada se ve fluida a 60 fps en un celular de gama media (perfil de Chrome DevTools con CPU ×4) y respeta el movimiento reducido.
- **S4** — Detalles: favicon y `manifest.webmanifest` con colores UAGRM (instalable como PWA ligera, sin modo sin conexión), `theme-color` por tema, imagen Open Graph para compartir (`/organo/:id` con nombre del órgano) y metadatos de título por ruta.

## Tasks
- [ ] **1.1** (S1, S2) Medir, analizar el bundle y optimizar · evidencia: — · commit: —
- [ ] **1.2** (S3) Perfilado de animaciones · evidencia: — · commit: —
- [ ] **1.3** (S4) Manifest, iconos, OG y títulos · evidencia: — · commit: —

## Log
- **L1** — Definida en planificación (2026-11-30).
