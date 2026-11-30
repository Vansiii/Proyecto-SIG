# T-011 · Buscar órgano especial

- **CU:** CU-07 · **Prototipo:** P-02 · **Iteración:** 2 · **Depende de:** T-010
- **Clase:** Pequeña · **Riesgo:** 🟢 bajo
- **Rama:** `feat/T-011-buscar-organo` · **Pronóstico:** ~350 líneas
- **Skills:** `api-endpoint`, `react-feature`, `ux-patterns`
- **Estado:** ⬜ Pendiente

## Specs
- **S1** — "El actor escribe en el buscador el nombre del órgano, por ejemplo \"Defensoría\". El sistema muestra sugerencias mientras el actor escribe." (pasos 1–2)
  - Aceptación: `GET /api/organos/buscar?q=&tipo=` con `ILIKE` e `unaccent` ("defensoria" encuentra "Defensoría"); debounce de 200 ms; sugerencias con glifo, nombre y badge de horario (M6).
- **S2** — "El actor selecciona un resultado. El sistema centra y acerca el mapa al órgano y resalta su polígono." (pasos 3–4)
  - Aceptación: `flyToBounds` + selección M4, **sin una nueva llamada al servidor** (la geometría ya está en `['capas']`); la URL pasa a `/organo/:id`.
- **S3** — "El sistema muestra un resumen del órgano con la opción de ver su ficha completa (CU-08)." (paso 5)
- **S4** — "**A1.** Sin resultados: … el sistema muestra \"No se encontraron resultados\" y la lista de los cuatro Órganos Especiales disponibles." → la lista de los **6** (D11).
- **S5** — "**A2.** Filtro por tipo: en el paso 1 el actor puede filtrar por tipo de órgano en lugar de escribir." → FilterChips.
- **S6** — Teclado: `/` enfoca; ↑ ↓ Enter Esc; `aria-activedescendant` y `aria-live` con el número de resultados. Los órganos se agregan también a la paleta `⌘K`.

## Tasks
- [ ] **1.1** (S1) Endpoint `buscar` (+ extensión `unaccent` en una migración) y test · evidencia: — · commit: —
- [ ] **1.2** (S1, S6) `Buscador` (combobox accesible) con debounce y estados · evidencia: — · commit: —
- [ ] **1.3** (S2, S3) Selección → cámara, resaltado, URL y resumen · evidencia: — · commit: —
- [ ] **1.4** (S4, S5) Sin resultados + chips; test "No se encontraron resultados" · evidencia: — · commit: —
- [ ] **1.5** (S6) Órganos en la paleta ⌘K · evidencia: — · commit: —

## Log
- **L1** — Definida en planificación (2026-11-30).
