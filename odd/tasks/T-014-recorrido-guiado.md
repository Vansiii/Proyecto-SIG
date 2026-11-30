# T-014 · Recorrido guiado por los Órganos Especiales

- **CU:** CU-06 (mejora de experiencia) · **Iteración:** 2 · **Depende de:** T-012
- **Clase:** Pequeña · **Riesgo:** 🟢 bajo
- **Rama:** `feat/T-014-recorrido` · **Pronóstico:** ~250 líneas
- **Skills:** `ux-patterns`, `ui-design-system`, `leaflet-map`
- **Estado:** ⬜ Pendiente

## Objetivo
Equivalente mejorado del "Recorrido por el campus" de la referencia: conocer los 6 órganos con un solo toque, sin buscar.

## Specs
- **S1** — Botón ancho en rojo "Recorrido por los Órganos Especiales" en la pestaña *Explorar* (y en la portada como acción secundaria, si cabe), más la entrada en la paleta ⌘K.
- **S2** — La cámara recorre los 6 órganos con `flyToBounds` (M4, 1200 ms). Cada uno muestra una tarjeta con glifo, nombre, función en una línea, badge de horario y botones Anterior, Siguiente y "Ver ficha"; arriba, una barra de progreso con 6 segmentos.
- **S3** — Autoplay de 6 s por órgano; se pausa al tocar el mapa o la tarjeta; Esc sale y la cámara vuelve a la vista inicial.
- **S4** — Movimiento reducido: sin autoplay y con `setView`. Accesible: la tarjeta anuncia por `aria-live` y los botones se controlan con ← →.
- **S5** — El orden sigue un recorrido a pie lógico (vecino más cercano partiendo de la entrada principal), calculado en el cliente con las ubicaciones.

## Tasks
- [ ] **1.1** (S2, S5) Hook `useRecorrido` (orden, índice, autoplay) + test · evidencia: — · commit: —
- [ ] **1.2** (S1, S2) `RecorridoOrganos` (tarjeta + barra de progreso) · evidencia: — · commit: —
- [ ] **1.3** (S3, S4) Pausa, salida, teclado y movimiento reducido · evidencia: — · commit: —

## Log
- **L1** — Definida en planificación (2026-11-30). Inspirada en la referencia https://inmuebles.datahuba.com ("Recorrido por el campus").
