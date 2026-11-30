---
name: ui-design-system
description: Aplica el sistema de diseño "Campus Vivo" del SIG UAGRM (colores rojo/azul/celeste UAGRM, Fraunces + Plus Jakarta Sans, vidrio, sombras, z-index sobre Leaflet, catálogo de componentes y de animaciones con Motion). Úsala SIEMPRE que crees o modifiques UI en web/ - componentes, estilos, temas claro/oscuro, animaciones, marcadores o efectos visuales.
---

# UI · Sistema de diseño "Campus Vivo"

Fuente de verdad: `.claude/docs/DESIGN_SYSTEM.md`. Esta skill es la guía operativa. Si algo no está en el sistema, **agrégalo allí primero**.

## Antes de escribir UI

1. Busca el componente en DESIGN_SYSTEM §10. Si existe, úsalo o complétalo; no crees uno paralelo.
2. Busca la animación en §7.2 (M1–M16). Si necesitas una nueva, agrégala al catálogo con su número.
3. Identifica el contexto: ¿flota sobre el mapa (vidrio, z ≥ 1100) o es una página normal (surface)?

## Tokens: siempre semánticos

```jsx
// ✅
<div className="bg-surface text-text border border-border rounded-lg shadow-1" />
<button className="bg-primary text-on-primary hover:bg-primary-hover" />
// ❌ hex sueltos o escala directa en componentes
<div className="bg-[#1D327B]" /> <button className="bg-rojo-600" />
```
La escala (`rojo-*`, `azul-*`, `celeste-*`, `niebla-*`) solo se usa en `index.css`, en ilustraciones y en la aurora. Los colores de categoría salen de `shared/config/tiposOrgano.js`.

## Recetas

**Panel de vidrio sobre el mapa**
```jsx
<aside className="fixed z-[1200] bg-glass backdrop-blur-xl backdrop-saturate-150 border border-border rounded-xl shadow-3
                  supports-[not(backdrop-filter:blur(0))]:bg-surface">
```

**Botón con variantes** (`shared/components/ui/Button.jsx`)
```jsx
const variantes = {
  primary: 'bg-primary text-on-primary hover:bg-primary-hover shadow-1 hover:shadow-2',
  secondary: 'bg-secondary text-on-secondary',
  ghost: 'text-text hover:bg-surface-2',
  glass: 'bg-glass backdrop-blur-xl border border-border text-text hover:bg-surface/80',
  danger: 'bg-[var(--color-danger)] text-white',
};
const tamanos = { sm: 'h-9 px-3 text-sm', md: 'h-11 px-4', lg: 'h-13 px-6 text-lg' };
// base: 'inline-flex items-center gap-2 rounded-md font-semibold transition duration-150 ease-[var(--ease-standard)]
//        active:scale-[.97] motion-safe:hover:-translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2
//        focus-visible:outline-focus disabled:opacity-50 disabled:pointer-events-none'
```

**Animación de entrada de panel (Motion)**
```jsx
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { springs, fadeUp } from '@/shared/config/motion';
const reducir = useReducedMotion();
<AnimatePresence mode="wait">
  {abierto && <motion.div key={id} {...fadeUp} transition={reducir ? { duration: .12 } : springs.suave} />}
</AnimatePresence>
```

**Contador (M8)**: `useSpring` + `useTransform` sobre el valor, formateado con `Intl.NumberFormat('es-BO')`. Con movimiento reducido, muestra el valor final.

**Marcador de categoría** (`shared/components/map/MarcadorIcono.jsx` → `L.divIcon`)
```jsx
import { renderToStaticMarkup } from 'react-dom/server';
const html = renderToStaticMarkup(<Pin color={tipo.color} Glifo={tipo.glifo} seleccionado={sel} />);
L.divIcon({ html, className: 'marcador', iconSize: sel ? [40, 40] : [32, 32], iconAnchor: sel ? [20, 40] : [16, 32] });
```
La animación de caída (M2) es CSS en `.marcador > svg` (`@keyframes caer`) dentro de `@media (prefers-reduced-motion: no-preference)`.

**Ruta animada (M7)**: tras montar la capa, toma `layer.getElement()` (path SVG), fija `stroke-dasharray = getTotalLength()` y anima `stroke-dashoffset` a 0 con la API Web Animations (`el.animate`) durante 1200 ms con `--ease-emphasized`.

**Halo de selección (M4)**: clase `.seleccionado` en el path con `stroke-dasharray: 6 6` y `@keyframes marcha { to { stroke-dashoffset: -24 } }` en bucle de 1.2 s (solo `motion-safe`).

## z-index (Leaflet ocupa 200–1000)

`1100` controles propios · `1200` paneles y sheet · `1300` búsqueda · `1400` diálogos y paleta · `1500` toasts. Los portales de Radix deben recibir la clase `z-[1400]`.

## Temas

- `.dark` en `<html>`. La app pública abre en oscuro por defecto y el admin en claro (DESIGN_SYSTEM §3).
- El mapa base cambia con el tema: Positron ↔ Dark Matter. El editor admin usa siempre satélite.
- Prueba cada pantalla en: claro, oscuro y sobre satélite.

## Dependencias de UI permitidas (D12)

`motion`, `lucide-react`, `@radix-ui/react-{dialog,tabs,tooltip,dropdown-menu,switch,toggle-group}`, `vaul` (bottom sheet), `sonner` (toasts), `cmdk` (paleta), `@fontsource-variable/{fraunces,plus-jakarta-sans}`. Cualquier otra requiere una decisión en MEMORY.

## Antes de dar por hecha una UI

Recorre el checklist de DESIGN_SYSTEM §16. Toma capturas a 375 px y a 1280 px en los dos temas y adjúntalas como evidencia en el documento de la tarea.
