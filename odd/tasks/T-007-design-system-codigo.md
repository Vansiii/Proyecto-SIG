# T-007 · Sistema de diseño en código, kit UI y guía viva

- **CU:** transversal · **Iteración:** 1 · **Depende de:** T-006
- **Clase:** Grande · **Riesgo:** 🟠 medio (contrato visual que usan todas las pantallas)
- **Rama:** `feat/T-007-design-system` · **Pronóstico:** ~900 líneas (en 3 rebanadas)
- **Skills:** `ui-design-system`, `ux-patterns`, `react-feature`
- **Estado:** ⬜ Pendiente

## Objetivo
Llevar `.claude/docs/DESIGN_SYSTEM.md` a código: tokens, temas, tipografía, presets de movimiento y los componentes base del catálogo §10, visibles en una guía viva `/diseno`.

## Specs
- **S1** — Tokens §3.2 en `index.css` (escalas rojo, azul, celeste, niebla y oro; semánticos con `.dark`; radios, sombras y curvas). Fuentes Fraunces y Plus Jakarta Sans con Fontsource (§4).
  - Aceptación: cambiar `.dark` en `<html>` cambia todos los colores semánticos; ningún componente usa hex sueltos (búsqueda de `#[0-9a-f]{6}` en `src/**/*.jsx` → 0, salvo `tiposOrgano.js`).
- **S2** — ⚠️ Verificar la paleta contra el logo oficial que entrega el equipo (`web/src/assets/brand/`) y la referencia `inmuebles.datahuba.com`. Contraste AA en los dos temas para `primary`/`on-primary`, `text`/`bg` y `text-muted`/`surface`.
  - Verificación: tabla de contrastes medida en el Log.
- **S3** — `shared/config/motion.js` (springs, `fadeUp`, `stagger`), `tiposOrgano.js` (§2.4 con glifos lucide) y `basemaps.js` (Positron, Dark Matter, Esri World Imagery con atribución).
- **S4** — Componentes del catálogo §10: Button, IconButton, Badge, Chip/FilterChip, Card, Input/Field, Skeleton, EmptyState, Spinner, Tooltip, Dialog/ConfirmDialog, Tabs, Switch, Toast (sonner), StatTile. Todos con los estados obligatorios de §10 y foco visible.
  - Aceptación: test de RTL de Button (loading, disabled, variantes) y de ConfirmDialog (foco atrapado y devuelto, Esc cierra).
- **S5** — Tema: hook `useTema` (oscuro por defecto en la parte pública, persistido en `localStorage`) con la transición M15 (View Transitions, con alternativa sin ella).
- **S6** — Guía viva `/diseno` (solo `import.meta.env.DEV`): paleta, tipografía, cada componente en todos sus estados y las animaciones M2, M4, M7, M8 y M11 de muestra, con un interruptor de tema y de "movimiento reducido".
  - Verificación: capturas de `/diseno` a 375 px y 1280 px en los dos temas en el Log.
- **S7** — Movimiento reducido (§7.3) respetado por todos los componentes animados.

## Tasks
- [ ] **1.1** (S1) Tokens, temas y fuentes en `index.css` · evidencia: — · commit: —
- [ ] **1.2** (S2) Verificar paleta con el logo y medir contrastes · evidencia: — · commit: —
- [ ] **1.3** (S3) `motion.js`, `tiposOrgano.js`, `basemaps.js` · evidencia: — · commit: —
- [ ] **2.1** (S4) Button, IconButton, Badge, Chip, Card, Field, Skeleton, Spinner, EmptyState + tests · evidencia: — · commit: —
- [ ] **2.2** (S4) Primitivos Radix con estilo: Dialog/ConfirmDialog, Tabs, Tooltip, Switch, DropdownMenu (portales en `z-[1400]`) · evidencia: — · commit: —
- [ ] **2.3** (S4) Toaster (sonner) y StatTile con contador M8 · evidencia: — · commit: —
- [ ] **3.1** (S5) `useTema` + transición M15 · evidencia: — · commit: —
- [ ] **3.2** (S6, S7) Página `/diseno` y comprobación de movimiento reducido · evidencia: — · commit: —

## Log
- **L1** — Definida en planificación (2026-11-30). Pedido del equipo: "un proyecto extraordinario y visualmente increíble, con animaciones, efectos visuales, con los colores de la UAGRM". Paleta tomada de la referencia (D16).
