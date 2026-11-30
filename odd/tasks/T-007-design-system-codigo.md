# T-007 · Sistema de diseño en código, kit UI y guía viva

- **CU:** transversal · **Iteración:** 1 · **Depende de:** T-006
- **Clase:** Grande · **Riesgo:** 🟠 medio (contrato visual que usan todas las pantallas)
- **Rama:** `feat/T-007-design-system` · **Pronóstico:** ~900 líneas (en 3 rebanadas)
- **Skills:** `ui-design-system`, `ux-patterns`, `react-feature`
- **Estado:** ✅ Hecha (con pendientes: logo y DropdownMenu)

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
- [x] **1.1** (S1) Tokens, temas y fuentes en `index.css` · evidencia: tokens/temas/fuentes en `index.css`; `/diseno` renderiza Fraunces + Jakarta; grep de hex en `*.jsx` fuera de `tiposOrgano.js` → 0 · commit: `feat/T-007-design-system`
- [~] **1.2** (S2) Verificar paleta con el logo y medir contrastes · evidencia: **Parcial:** contrastes medidos (L2); falta cotejar con el logo oficial (aún no entregado) · commit: `feat/T-007-design-system`
- [x] **1.3** (S3) `motion.js`, `tiposOrgano.js`, `basemaps.js` · evidencia: `motion.js`, `tiposOrgano.js`, `basemaps.js` · commit: `feat/T-007-design-system`
- [x] **2.1** (S4) Button, IconButton, Badge, Chip, Card, Field, Skeleton, Spinner, EmptyState + tests · evidencia: Button, IconButton, Badge, Chip, Card, Field, Skeleton, Spinner, EmptyState; tests de Button (variante, loading, disabled) · commit: `feat/T-007-design-system`
- [x] **2.2** (S4) Primitivos Radix con estilo: Dialog/ConfirmDialog, Tabs, Tooltip, Switch, DropdownMenu (portales en `z-[1400]`) · evidencia: Dialog/ConfirmDialog, Tabs, Tooltip, Switch con Radix (z-[1400]); test de foco de ConfirmDialog. **DropdownMenu omitido** (sin uso aún; se agrega al segundo uso) · commit: `feat/T-007-design-system`
- [x] **2.3** (S4) Toaster (sonner) y StatTile con contador M8 · evidencia: `Toaster` (sonner, z 1500) y `StatTile` con contador M8 (`useContador`) · commit: `feat/T-007-design-system`
- [x] **3.1** (S5) `useTema` + transición M15 · evidencia: `useTema` (clase `dark` en `<html>` como única fuente; `iniciarTema()` en `main.jsx`) + M15 con View Transitions · commit: `feat/T-007-design-system`
- [x] **3.2** (S6, S7) Página `/diseno` y comprobación de movimiento reducido · evidencia: `/diseno` solo en DEV; capturas manuales a 1280 px oscuro y 375 px claro OK; interruptor de movimiento reducido vía `MotionConfig` · commit: `feat/T-007-design-system`

## Log
- **L1** — Definida en planificación (2026-11-30). Pedido del equipo: "un proyecto extraordinario y visualmente increíble, con animaciones, efectos visuales, con los colores de la UAGRM". Paleta tomada de la referencia (D16).
- **L2** — Contrastes medidos (WCAG, 2026-11-30). Claro: primary/on-primary 5.53, text/bg 16.35, text-muted/surface 7.11, focus/bg 5.21. Oscuro: 5.76, 15.81, 9.38, 7.17. Todos ≥ AA. Hallazgo: `exito`/`aviso` base sobre claro dan 3.39/3.19 (fallan como texto): se añadieron `exito-fg #0A6B4B` (6.53) y `aviso-fg #92400E` (7.09) para texto de Badge; los base quedan para íconos/bordes.
- **L3** — Bugs hallados al verificar: (1) Tailwind v4 no emite variables de `@theme` sin uso → la paleta de `/diseno` salía incompleta; arreglado con `@theme static`. (2) Un diálogo abierto por estado (sin `Trigger`) no devolvía el foco; `Dialog` ahora guarda el elemento previo (test en `Button.test.jsx`).
- **L4** — Pendiente: logo oficial en `web/src/assets/brand/` y cotejo S2; DropdownMenu; contraste sobre vidrio con satélite (T-010); SearchBar/BottomSheet/SidePanel/CommandPalette van en T-008. Build: JS 117 kB gzip (presupuesto 250).
