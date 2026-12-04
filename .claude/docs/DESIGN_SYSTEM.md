# DESIGN_SYSTEM.md — "Campus Vivo"

Sistema de diseño del SIG de Órganos Especiales UAGRM. Es la fuente única de verdad visual y de experiencia: **todo color, tipografía, espaciado, sombra, animación y patrón de interacción sale de aquí**. Si algo no está aquí y hace falta, se agrega aquí primero (y se registra en MEMORY.md).

> Skills que lo aplican: `ui-design-system` (tokens, componentes, motion) y `ux-patterns` (flujos, navegación, microcopy).

---

## 1. Concepto

**"Campus Vivo"**: el campus de la UAGRM, convertido en un mapa que respira. El mapa es el protagonista y ocupa toda la pantalla. La interfaz flota sobre él en paneles de vidrio, con los colores institucionales rojo, azul y celeste. Todo responde con movimiento suave y con intención: los edificios se iluminan al tocarlos, la ruta se dibuja sola hasta tu destino y los puntos de seguridad laten mientras caminas.

### Principios (en orden)

1. **El mapa es el héroe.** La UI se retira cuando no se necesita. Nada tapa el mapa sin motivo.
2. **Tres toques hasta llegar.** Buscar → ver → "Cómo llegar". Cualquier órgano a ≤ 3 interacciones desde que abres la app.
3. **Movimiento con propósito.** Cada animación explica algo: de dónde viene un panel, qué cambió o qué está pasando. Nunca es solo adorno, y siempre respeta `prefers-reduced-motion`.
4. **Claridad institucional.** Rojo para la acción, azul para la estructura y celeste como acento. Quien la vea reconoce a la UAGRM sin leer el logo.
5. **Primero el celular, en el campus, bajo el sol.** Alto contraste, áreas táctiles grandes, una mano y datos móviles.
6. **Accesible para todos.** WCAG 2.2 AA. El color nunca es la única señal: siempre va acompañado de forma, ícono o texto.

---

## 2. Marca y color

### 2.1 Colores institucionales

La UAGRM usa oficialmente **rojo (carmín) y azul (marino)** ([Wikipedia](https://es.wikipedia.org/wiki/Universidad_Aut%C3%B3noma_Gabriel_Ren%C3%A9_Moreno)). Los hex exactos se toman de la referencia visual del equipo, [inmuebles.datahuba.com](https://inmuebles.datahuba.com) (Dpto. Activo Fijo UAGRM), que usa `--u-azul #1d327b`, `--u-rojo #d20a18` y `--u-celeste #398ccb`.

| Token | Hex | Uso |
|---|---|---|
| `rojo-600` | `#D20A18` | **Rojo UAGRM.** Acción primaria (una por vista), selección, filete de marca |
| `azul-800` | `#1D327B` | **Azul UAGRM.** Cabecera, estructura, navegación admin, fondo de la portada |
| `celeste-500` | `#398CCB` | **Celeste UAGRM.** Acento secundario: enlaces, "mi ubicación", información, foco en oscuro |

### 2.2 Escalas

| Paso | Rojo | Azul | Celeste | Niebla (neutro con tinte azul) |
|---|---|---|---|---|
| 50 | `#FEF2F2` | `#F0F4FC` | `#F0F7FC` | `#F7F8FB` |
| 100 | `#FEE2E3` | `#DDE6F8` | `#DDEDF8` | `#EEF0F5` |
| 200 | `#FDCACD` | `#C2D2F2` | `#C2DFF2` | `#DDE1EA` |
| 300 | `#FAA3A8` | `#98B3E8` | `#97CAEA` | `#C2C8D6` |
| 400 | `#F46B73` | `#688BDB` | `#66AEDD` | `#959DB2` |
| 500 | `#E83A44` | `#4767CE` | `#398CCB` | `#6B7489` |
| 600 | `#D20A18` | `#3450BE` | `#2C73B3` | `#50586C` |
| 700 | `#B0081A` | `#2B419F` | `#265C91` | `#3D4456` |
| 800 | `#91091A` | `#1D327B` | `#244F78` | `#272C3A` |
| 900 | `#780D1C` | `#1A2A63` | `#224364` | `#171A24` |
| 950 | `#42030A` | `#0F1838` | `#172A42` | `#0D0F16` |

Blanco sobre `rojo-600` da 5.3:1 y blanco sobre `azul-800` da 11:1, ambos AA. **Acento dorado** (con moderación: "nuevo", destacados): `oro-400 #F2C14E`, `oro-500 #E0A82E`.

### 2.2.1 Lo que tomamos de la referencia (y lo que superamos)

| De inmuebles.datahuba.com | En nuestro proyecto |
|---|---|
| Portada dividida: foto institucional a la izquierda y panel azul con logo y 3 acciones (rojo "Entrar al mapa", vidrio "Ver facultades", vidrio "Ingreso administrativo") | **Igual estructura** (T-008): "Explorar el mapa" · "Ver los 6 órganos" · "Ingreso administrativo", con aurora animada en el panel y foto del campus |
| Cabecera azul con logo y un filete rojo inferior | Cabecera azul-800 con filete rojo de 3 px y degradado sutil |
| Títulos en serif (Baskervville) para el tono institucional | Serif **Fraunces** para display y títulos; sans para la interfaz (§4) |
| Chips de categoría con conteo ("Aulas 20") | Chips de tipo de órgano con glifo y conteo |
| Tarjeta hero con foto ("Ciudad Universitaria, 70 inmuebles") | Tarjeta hero "Ciudad Universitaria · 6 órganos especiales" |
| "Recorrido por el campus" (botón rojo ancho) | **"Recorrido por los Órganos Especiales"**: tour guiado con `flyTo` encadenado (T-014) |
| Leyenda horizontal en la base del mapa | Leyenda horizontal en escritorio y pestaña "Capas" en móvil |
| Controles verticales a la derecha y tema claro/oscuro | Igual, más "¿Qué hay aquí?" y ruta animada |
| Tema oscuro por defecto | **Oscuro por defecto** en la app pública; claro disponible |
| Mapa 3D (MapLibre) | No se adopta: el equipo eligió **Leaflet 2D** (D14). El impacto visual lo damos con estilo cartográfico, vidrio y movimiento |

### 2.3 Semánticos

| Rol | Claro | Oscuro | Ícono |
|---|---|---|---|
| Éxito | `#0E9F6E` | `#34D399` | `CircleCheck` |
| Aviso | `#D97706` | `#FBBF24` | `TriangleAlert` |
| Error | `#DC2626` | `#F87171` | `CircleX` |
| Info | `#2F6FED` | `#60A5FA` | `Info` |

### 2.4 Categorías cartográficas

Cada categoría tiene **color + glifo** (lucide-react). El glifo va dentro del marcador y en la leyenda: el mapa se entiende también en escala de grises.

**Órganos especiales** (D11)

| Tipo | Etiqueta | Color | Glifo |
|---|---|---|---|
| `corte_electoral` | Corte Electoral Universitaria | `#2F6FED` | `Vote` |
| `defensoria_universitaria` | Defensoría Universitaria | `#0E9F6E` | `ShieldCheck` |
| `guarderia` | Guardería Universitaria | `#F59E0B` | `Baby` |
| `canal_tv` | Canal 11 TV Universitaria | `#8B5CF6` | `Tv` |
| `tribunal_justicia` | Tribunal de Justicia Universitaria | `#DB2777` | `Scale` |
| `contraloria` | Contraloría Universitaria | `#0891B2` | `FileSearch` |

**Puntos de interés:** `entrada` `#1D327B` `DoorOpen` · `extintor` `#DC2626` `FireExtinguisher` · `centro_medico` `#0E9F6E` `HeartPulse` · `servicio` `#6B7489` `Info`.

**Vías:** `peatonal` línea continua 3 px `#959DB2` · `vehicular` 5 px `#6B7489` · `escalera` 3 px punteada `#D97706` · `rampa` 3 px rayada `#0E9F6E`.

**Capas externas (ArcMap, CU-12):** una paleta rotativa que no se confunde con las categorías propias: `#64748B`, `#A16207`, `#4D7C0F`, `#0369A1`, `#7E22CE`, `#BE123C`. Contorno siempre discontinuo, para que se lean como "de otro grupo".

---

## 3. Temas (claro y oscuro)

**La app pública abre en oscuro por defecto** (como la referencia) y el panel admin en claro. Un interruptor fuerza el tema y se guarda en `localStorage`. El modo oscuro usa el mapa base *Dark Matter*: de noche, el campus en azul profundo con los edificios encendidos.

### 3.1 Tokens semánticos

Los componentes **solo** usan estos tokens, nunca la escala directamente (excepto categorías cartográficas).

| Token | Claro | Oscuro |
|---|---|---|
| `bg` | niebla-50 | azul-950 |
| `surface` | `#FFFFFF` | `#14204A` |
| `surface-2` | niebla-100 | `#1A2858` |
| `glass` | `rgb(255 255 255 / .72)` | `rgb(20 32 74 / .66)` |
| `border` | niebla-200 | `rgb(255 255 255 / .08)` |
| `text` | niebla-900 | `#F2F4FA` |
| `text-muted` | niebla-600 | niebla-300 |
| `primary` | rojo-600 | rojo-400 |
| `primary-hover` | rojo-700 | rojo-300 |
| `on-primary` | `#FFFFFF` | rojo-950 |
| `secondary` | azul-800 | azul-200 |
| `on-secondary` | `#FFFFFF` | azul-950 |
| `focus` | rojo-600 | celeste-400 |

### 3.2 Implementación (Tailwind v4, `web/src/index.css`)

```css
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));

@theme {
  --font-display: "Fraunces Variable", Georgia, serif;
  --font-sans: "Plus Jakarta Sans Variable", ui-sans-serif, system-ui, sans-serif;

  --color-rojo-50: #FEF2F2; --color-rojo-100: #FEE2E3; --color-rojo-200: #FDCACD; --color-rojo-300: #FAA3A8;
  --color-rojo-400: #F46B73; --color-rojo-500: #E83A44; --color-rojo-600: #D20A18; --color-rojo-700: #B0081A;
  --color-rojo-800: #91091A; --color-rojo-900: #780D1C; --color-rojo-950: #42030A;
  --color-azul-50: #F0F4FC; --color-azul-100: #DDE6F8; --color-azul-200: #C2D2F2; --color-azul-300: #98B3E8;
  --color-azul-400: #688BDB; --color-azul-500: #4767CE; --color-azul-600: #3450BE; --color-azul-700: #2B419F;
  --color-azul-800: #1D327B; --color-azul-900: #1A2A63; --color-azul-950: #0F1838;
  --color-celeste-50: #F0F7FC; --color-celeste-100: #DDEDF8; --color-celeste-200: #C2DFF2; --color-celeste-300: #97CAEA;
  --color-celeste-400: #66AEDD; --color-celeste-500: #398CCB; --color-celeste-600: #2C73B3; --color-celeste-700: #265C91;
  --color-celeste-800: #244F78; --color-celeste-900: #224364; --color-celeste-950: #172A42;
  --color-niebla-50: #F7F8FB; --color-niebla-100: #EEF0F5; --color-niebla-200: #DDE1EA;
  --color-niebla-300: #C2C8D6; --color-niebla-400: #959DB2; --color-niebla-500: #6B7489;
  --color-niebla-600: #50586C; --color-niebla-700: #3D4456; --color-niebla-800: #272C3A;
  --color-niebla-900: #171A24; --color-niebla-950: #0D0F16;
  --color-oro-400: #F2C14E; --color-oro-500: #E0A82E;

  /* semánticos: apuntan a variables que cambian por tema */
  --color-bg: var(--bg); --color-surface: var(--surface); --color-surface-2: var(--surface-2);
  --color-glass: var(--glass); --color-border: var(--border);
  --color-text: var(--text); --color-text-muted: var(--text-muted);
  --color-primary: var(--primary); --color-primary-hover: var(--primary-hover); --color-on-primary: var(--on-primary);
  --color-secondary: var(--secondary); --color-on-secondary: var(--on-secondary); --color-focus: var(--focus);

  --radius-sm: 8px; --radius-md: 12px; --radius-lg: 16px; --radius-xl: 24px; --radius-2xl: 32px;
  --shadow-1: 0 1px 2px rgb(15 24 56 / .06), 0 1px 3px rgb(15 24 56 / .08);
  --shadow-2: 0 4px 12px rgb(15 24 56 / .10), 0 2px 4px rgb(15 24 56 / .06);
  --shadow-3: 0 12px 32px rgb(15 24 56 / .16), 0 4px 8px rgb(15 24 56 / .08);
  --shadow-glow: 0 0 0 4px rgb(210 10 24 / .18), 0 8px 24px rgb(176 8 26 / .35);

  --ease-standard: cubic-bezier(.2, 0, 0, 1);
  --ease-emphasized: cubic-bezier(.3, 0, 0, 1);
  --ease-exit: cubic-bezier(.4, 0, 1, 1);
}

:root {
  --bg: var(--color-niebla-50); --surface: #fff; --surface-2: var(--color-niebla-100);
  --glass: rgb(255 255 255 / .72); --border: var(--color-niebla-200);
  --text: var(--color-niebla-900); --text-muted: var(--color-niebla-600);
  --primary: var(--color-rojo-600); --primary-hover: var(--color-rojo-700); --on-primary: #fff;
  --secondary: var(--color-azul-800); --on-secondary: #fff; --focus: var(--color-rojo-600);
}
.dark {
  --bg: var(--color-azul-950); --surface: #14204A; --surface-2: #1A2858;
  --glass: rgb(20 32 74 / .66); --border: rgb(255 255 255 / .08);
  --text: #F2F4FA; --text-muted: var(--color-niebla-300);
  --primary: var(--color-rojo-400); --primary-hover: var(--color-rojo-300); --on-primary: var(--color-rojo-950);
  --secondary: var(--color-azul-200); --on-secondary: var(--color-azul-950); --focus: var(--color-celeste-400);
}
```

---

## 4. Tipografía

| Familia | Uso | Paquete |
|---|---|---|
| **Fraunces** (variable, serif) | Display, títulos y marca: tono institucional como la referencia, pero moderno | `@fontsource-variable/fraunces` |
| **Plus Jakarta Sans** (variable) | Todo lo demás | `@fontsource-variable/plus-jakarta-sans` |

Se sirven desde el propio bundle (sin Google Fonts: privacidad y modo sin conexión). Las cifras usan `tabular-nums`.

| Token | Tamaño / interlínea | Peso | Familia | Uso |
|---|---|---|---|---|
| `display` | 40/44 (móvil 32/36) | 600 | Fraunces | Portada, splash, títulos hero |
| `h1` | 28/34 | 600 | Fraunces | Título de página admin |
| `h2` | 22/28 | 600 | Fraunces | Nombre del órgano en la ficha |
| `h3` | 18/24 | 600 | Jakarta | Secciones de panel |
| `body` | 16/24 | 400 | Jakarta | Texto general (**nunca < 16 px en inputs**: evita el zoom de iOS) |
| `body-sm` | 14/20 | 400–500 | Jakarta | Metadatos, tablas |
| `caption` | 12/16 | 500 | Jakarta | Etiquetas de leyenda, badges |
| `metric` | 32/36 | 800 | Jakarta, `tabular-nums` | "230 m · 3 min" |

Títulos con `text-wrap: balance`, párrafos con `text-wrap: pretty`, y un tracking de −0.01em en Fraunces a partir de 22 px (eje `opsz` automático).

---

## 5. Espacio, forma y profundidad

- **Espaciado:** escala de 4 px de Tailwind (`1` = 4 px). En los paneles: padding 16 (móvil) / 20 (escritorio), y 12 entre elementos relacionados, 24 entre grupos.
- **Radios:** botones e inputs `md` (12) · tarjetas `lg` (16) · paneles flotantes y bottom sheet `xl` (24, solo esquinas superiores en el sheet) · chips `full`.
- **Elevación:** `shadow-1` en tarjetas en reposo, `shadow-2` en hover y en controles del mapa, `shadow-3` en paneles flotantes y diálogos, `shadow-glow` en la selección activa.
- **Vidrio (glass):** paneles flotantes sobre el mapa con `bg-glass backdrop-blur-xl backdrop-saturate-150 border border-border`. Si el navegador no soporta `backdrop-filter`, se usa `surface` opaco.

### 5.1 Capas (z-index)

Leaflet usa z-index de **200 a 1000** en sus panes y controles. Toda la UI flotante va por encima:

| Capa | z-index |
|---|---|
| Mapa (panes de Leaflet) | 200–700 |
| Controles de Leaflet | 800–1000 |
| Controles propios del mapa (FABs, leyenda) | 1100 |
| Paneles flotantes / bottom sheet | 1200 |
| Barra de búsqueda | 1300 |
| Overlays, diálogos, command palette | 1400 |
| Toasts | 1500 |

---

## 6. Iconografía e ilustración

- **lucide-react**: trazo 1.75, tamaños 16 (inline), 20 (botones), 24 (navegación). Los íconos decorativos llevan `aria-hidden`; los botones solo-ícono llevan `aria-label`.
- **Marcadores del mapa:** pin SVG propio (gota) relleno con el color de la categoría, glifo blanco de 14 px y sombra suave. 32 px en reposo, 40 px seleccionado. Se generan con `L.divIcon` y un componente React renderizado a string.
- **Ilustraciones de estados vacíos:** trazos lineales en azul-300 con un acento rojo, estilo "plano del campus". Son SVG inline y ligeros (< 4 KB cada uno).
- **Logo:** el oficial de la UAGRM, que entrega el equipo, va en `web/src/assets/brand/`. **No redibujar ni recolorear el escudo.**

---

## 7. Movimiento

Biblioteca: **Motion** (`motion/react`) para animaciones de React y gestos. CSS/Tailwind para transiciones simples de hover y focus. Leaflet `flyTo` para la cámara del mapa.

### 7.1 Duraciones y curvas

| Token | ms | Uso |
|---|---|---|
| `instant` | 100 | Presionado, toggles |
| `fast` | 160 | Hover, tooltips, chips |
| `base` | 240 | Paneles, tarjetas, cambios de estado |
| `slow` | 400 | Bottom sheet, transiciones de página |
| `cinematic` | 800–1200 | `flyTo`, dibujo de ruta, splash |

- Entradas con `ease-emphasized`, salidas con `ease-exit` y ~70 % de la duración de entrada.
- Resortes de Motion: `suave = { type: 'spring', stiffness: 260, damping: 30 }` para paneles y sheet; `vivo = { type: 'spring', stiffness: 500, damping: 28 }` para marcadores y botones.

```js
// shared/config/motion.js
export const springs = { suave: { type: 'spring', stiffness: 260, damping: 30 }, vivo: { type: 'spring', stiffness: 500, damping: 28 } };
export const fadeUp = { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 } };
export const stagger = (s = 0.04) => ({ animate: { transition: { staggerChildren: s } } });
```

### 7.2 Catálogo de animaciones

| # | Momento | Animación | Duración |
|---|---|---|---|
| M1 | **Splash** (primera visita de la sesión) | El escudo aparece con fade y escala 0.9→1, el contorno del campus se dibuja (`stroke-dashoffset`) y el mapa se revela con un barrido circular (`clip-path: circle()`) desde el centro | 1200 ms; se salta con un toque. Nunca se repite en la sesión |
| M2 | Carga de capas | Los polígonos aparecen con fade escalonado por tipo; los marcadores "caen" (y −16 → 0, resorte vivo) | 40 ms entre elementos |
| M3 | Hover de un edificio (escritorio) | Relleno 0.35→0.55 y borde 2→3 px; tooltip con el nombre | fast |
| M4 | **Selección** | Cámara `flyToBounds` + el polígono gana un halo pulsante (borde con `stroke-dasharray` animado en bucle lento) + el marcador crece de 32 a 40 px | 900 ms cámara |
| M5 | Abrir ficha | Móvil: el sheet sube a "medio" con resorte suave. Escritorio: el panel lateral hace cross-fade de contenido con `fadeUp` | slow |
| M6 | Lista de resultados | Stagger `fadeUp` | 40 ms/ítem, máx. 8 animados |
| M7 | **Dibujo de ruta** | La línea se traza desde el origen hasta el destino (`stroke-dashoffset` del path SVG de Leaflet), luego un punto rojo recorre la ruta una vez y los puntos de seguridad aparecen con un "ping" al pasar | 1200 ms + 1600 ms |
| M8 | Cifras (distancia, minutos, m²) | Contador de 0 al valor (`useSpring` de Motion) | 600 ms |
| M9 | "Mi ubicación" | Punto celeste con anillo pulsante (`animate-ping` lento) + círculo de precisión translúcido | bucle 2 s |
| M10 | "¿Qué hay aquí?" | Cono de visión (sector SVG) que gira con la brújula y radar barriendo hasta encontrar el órgano | continuo |
| M11 | Botones | Presionado `scale .97` (instant); hover con elevación `shadow-2` y `-translate-y-px` | instant/fast |
| M12 | Skeletons | Shimmer con gradiente que se desplaza | 1.4 s bucle |
| M13 | Toasts | Entran desde abajo (móvil) o arriba-derecha (escritorio) con resorte; salen con fade | base |
| M14 | Cambio de página (admin) | `AnimatePresence` con `fadeUp` del contenido; la navegación lateral queda fija | base |
| M15 | Cambio de tema | View Transitions API: revelado circular desde el botón del tema (si no hay soporte, cambio directo) | 500 ms |
| M16 | Guardar en el editor (admin) | El polígono guardado parpadea en verde éxito y su superficie aparece con el contador M8 | base |
| M17 | Aurora y grano (portada, login, tablero) | Manchas de luz que derivan con `transform` en `.aurora::before` (26 s, alterna) y grano SVG en `::after`; quieta con movimiento reducido | CSS |
| M18 | Pestaña activa | La pastilla de `Tabs` se desliza con `layoutId` (resorte vivo) y el contenido entra con fade + 6 px | motion |
| M19 | Portada (directorio del campus) | El límite real del campus se dibuja (1,4 s), aparecen los 38 módulos escalonados y brotan los 6 órganos; pasar o enfocar una fila del directorio enciende su órgano en el plano (rótulo + halo) y atenúa el resto | CSS |
| M20 | Botón primario | Degradado rojo 600→800 (texto blanco ≥ 5:1 en los dos temas) con destello diagonal al pasar (`.relleno-primario`) | CSS |

### 7.3 Movimiento reducido (obligatorio)

Con `prefers-reduced-motion: reduce`:
- se omiten el splash (M1), los bucles (halo M4, ping M9 y M7 recorrido) y el contador (M8 muestra el valor final);
- `flyTo` pasa a `setView` y los paneles usan fade de 120 ms en lugar de deslizar;
- la ruta aparece completa de inmediato.

Se implementa con `useReducedMotion()` de Motion y `motion-safe:`/`motion-reduce:` de Tailwind. **Ninguna animación bloquea la interacción.**

---

## 8. Efectos visuales

- **Aurora institucional:** fondo de splash, login y cabecera del tablero admin. Es un gradiente radial animado muy lento (20 s) entre rojo 700, azul 900 y celeste 700, con ruido sutil (SVG `feTurbulence` al 4 % de opacidad) para evitar bandas.
  ```css
  .aurora { background: radial-gradient(60% 80% at 20% 10%, var(--color-rojo-700) 0%, transparent 60%),
                        radial-gradient(70% 90% at 90% 80%, var(--color-celeste-700) 0%, transparent 55%),
                        var(--color-azul-900); }
  ```
- **Viñeta del mapa:** sombra interna suave en los bordes del mapa para que los paneles de vidrio destaquen (`box-shadow: inset 0 0 120px rgb(15 24 56 / .18)`; 0.35 en oscuro).
- **Brillo de selección:** `shadow-glow` en la tarjeta o el botón activo, y filtro `drop-shadow` con el color de la categoría en el marcador seleccionado.
- **Foto hero de la ficha:** imagen del edificio con gradiente inferior (`from-black/70`) sobre el que va el nombre. Sin foto, se usa un patrón con el glifo de la categoría sobre su color al 12 %.
- **Bordes vivos:** el campo de búsqueda con foco muestra un borde con gradiente cónico rojo→celeste girando lento (solo con `motion-safe`).

**Límite:** como máximo 2 efectos "wow" visibles a la vez. El mapa y el contenido siempre ganan.

---

## 9. Cartografía

### 9.1 Mapas base (selector en el control de capas)

| Nombre | Fuente | Cuándo |
|---|---|---|
| Claro (por defecto) | CARTO Positron | Tema claro |
| Noche | CARTO Dark Matter | Tema oscuro (automático) |
| Satélite | Esri World Imagery | Para reconocer edificios; obligatorio en el editor admin |

Atribución siempre visible y legible. Para producción se revisan las políticas de uso de los proveedores (MEMORY › Trampas).

### 9.2 Estilo de capas

| Capa | Reposo | Hover | Seleccionado | Atenuado (otro seleccionado) |
|---|---|---|---|---|
| Polígono de órgano | relleno color 0.35, borde color 2 px | relleno 0.55, borde 3 px | relleno 0.6, borde 3 px, halo animado | relleno 0.12, borde 1 px |
| Módulo o edificio de contexto | relleno niebla-300 0.25, borde niebla-400 1 px | — | — | — |
| Capa externa | relleno color 0.25, borde 1.5 px discontinuo | relleno 0.45 | igual que el órgano | 0.1 |
| Ruta | rojo 6 px + casing blanco 10 px (azul-950 en oscuro) | — | — | — |

- **Etiquetas:** nombres de órganos como tooltips permanentes a partir del zoom 17, en pastilla de vidrio `caption`. Por debajo, solo el marcador.
- **Zoom:** inicial 17 centrado en el campus; mínimo 7 (departamento, para ver las sedes provinciales, T-085); máximo 20; `maxBounds` = departamento de Santa Cruz con margen oeste por el panel lateral. Con zoom < 13 se oculta el velo exterior del campus.

### 9.3 Leyenda

Panel de vidrio colapsable abajo a la derecha (escritorio) o pestaña "Capas" del sheet (móvil). Cada fila tiene glifo, etiqueta e interruptor de visibilidad, agrupadas en *Órganos especiales*, *Seguridad*, *Senderos*, *Otros grupos (ArcMap)* y *Mapa base*. Al pasar el cursor por una fila de la leyenda se resaltan sus elementos en el mapa.

---

## 10. Componentes

Todos viven en `web/src/shared/components/ui/` (genéricos) o en su feature. Los primitivos accesibles son de **Radix UI** (Dialog, Tabs, Tooltip, DropdownMenu, Switch, ToggleGroup), y el estilo es propio.

| Componente | Anatomía y variantes | Estados obligatorios |
|---|---|---|
| **Button** | `primary` (rojo), `secondary` (azul), `ghost`, `glass`, `danger`; tamaños `sm 36`, `md 44`, `lg 52`; ícono opcional a la izquierda o derecha | hover, active (scale .97), focus (anillo doble), disabled, loading (spinner y texto que se conserva) |
| **IconButton** | Circular 44 px; `glass` sobre el mapa | Igual que Button + tooltip |
| **SearchBar** | Pastilla de vidrio 52 px, ícono, input, atajo `/` visible en escritorio y botón de limpiar | foco con borde vivo, cargando, sin resultados |
| **CommandPalette** | `Ctrl/⌘ K` (cmdk): órganos, acciones ("Cómo llegar a…", "Cambiar tema", "Ir al panel admin") | vacío, navegación por teclado |
| **Chip / FilterChip** | Filtro por tipo con glifo y color de la categoría | seleccionado (relleno), no seleccionado (borde) |
| **Badge** | `abierto` (éxito, punto pulsante), `cerrado` (niebla), `pronto cierra` (aviso), `nuevo` (oro) | — |
| **OrganoCard** | Glifo en círculo de color, nombre, bloque, badge de horario, chevron | hover (lift), seleccionada (glow) |
| **FichaOrgano** | Foto hero o patrón · nombre (h2) · tipo · badge "Abierto ahora" · **acciones rápidas**: Cómo llegar (primary), Llamar (`tel:`), Compartir (Web Share API, si no hay copia el enlace), ¿Qué hay aquí? · secciones: función, responsable, horario, contacto, servicios, superficie (contador) | cargando (skeleton con la misma forma), error con Reintentar, "(sin dato)" en campos vacíos |
| **BottomSheet** (móvil) | `vaul`, con puntos de anclaje `peek 96 px` · `medio 50 %` · `completo 92 %`, asa visible y arrastre | arrastre, anclaje, se cierra con Esc o hacia abajo |
| **SidePanel** (escritorio) | Vidrio de 400 px, flotante a 16 px de los bordes, con pestañas *Explorar · Ruta · Capas* | colapsado (solo íconos, 64 px) |
| **MapControls** | Columna de IconButtons glass: zoom ±, mi ubicación, ¿qué hay aquí?, brújula (norte), pantalla completa | activo, sin permiso (tachado + tooltip explicativo) |
| **RouteSummary** | Métricas grandes `metric` (distancia · minutos), chips de seguridad ("1 extintor", "1 centro médico a 30 m") e indicaciones paso a paso | calculando (barra de progreso indeterminada roja), sin camino |
| **StepList** | Pasos numerados con ícono de giro; el paso activo se resalta y centra el mapa en su tramo | — |
| **Toast** | `sonner`, con variantes semánticas | — |
| **Dialog / ConfirmDialog** | Radix, overlay azul-950/50 con blur; las acciones destructivas usan `danger` y el texto del CU | — |
| **DataTable** (admin) | Cabecera fija, orden por columna, filtro, filas con hover, total al pie (CU-10), "(sin dato)" en gris | vacía, cargando (skeleton de filas) |
| **Form fields** | Label arriba, ayuda debajo, error en rojo con ícono y texto, `aria-describedby` | foco, error, deshabilitado |
| **Dropzone** (CU-12) | Área punteada con ilustración y formatos aceptados; al soltar archivos muestra un **stepper**: Subir → Analizar → Revisar capas → Importar | arrastrando (borde rojo animado), progreso, error por formato |
| **StatTile** (admin) | Cifra `metric` con contador, etiqueta e ícono en círculo azul-100 | — |
| **EmptyState** | Ilustración, título, una frase y una acción | — |
| **Skeleton** | Misma forma que el contenido final, con shimmer M12 | — |

Al elegir un componente nuevo se busca primero en esta tabla. Se crea uno nuevo **al segundo uso**, nunca antes.

---

## 11. Layouts y navegación

### 11.1 Puntos de quiebre

`sm 640` · `md 768` (el panel lateral reemplaza al bottom sheet) · `lg 1024` · `xl 1280`. El diseño parte de **375 px**.

### 11.1.1 Portada (`/inicio`, primera pantalla de la sesión)

Inspirada en la referencia. En escritorio se divide en dos columnas y en móvil la foto queda arriba (40 vh) con el panel debajo.

```
┌─────────────────────────────┬──────────────────────────────────────┐
│                             │  [Logo]  ÓRGANOS ESPECIALES · UAGRM  │
│   FOTO DEL CAMPUS           │  ▌ Sistema de Información Geográfica │  ← filete rojo
│   (Ken Burns: zoom 1→1.06   │                                      │
│    en 20 s, motion-safe)    │  Encuentra la Corte Electoral, la    │
│                             │  Defensoría y 4 órganos más, y llega │
│   degradado azul-950 → 0    │  caminando.                          │
│   "Ciudad Universitaria"    │  [ 📍 Explorar el mapa        ] rojo │
│                             │  [ ☰  Ver los 6 órganos       ] glass│
│                             │  [ 🔒 Ingreso administrativo   ] glass│
│                             │        (panel con aurora animada)    │
└─────────────────────────────┴──────────────────────────────────────┘
```

Los botones entran con stagger M6, el logo aparece con fade y escala, y el panel tiene la aurora §8. Desde la portada se navega al mapa con la transición M1: barrido circular desde el botón pulsado. La portada se salta si se entra con un enlace profundo (`/organo/:id`, `/ruta`).

### 11.2 App pública: móvil (< 768)

```
┌──────────────────────────┐
│ [≡]  🔍 Buscar órgano… [◐]│  ← SearchBar flotante (glass)
│                          │
│        M A P A           │            [＋]
│   (pantalla completa)    │            [－]
│                          │            [◎] mi ubicación
│                          │            [⌖] ¿qué hay aquí?
│ ╭──────────────────────╮ │
│ │ ▔▔▔  (asa)           │ │  ← BottomSheet: peek
│ │ 6 órganos especiales │ │     chips de filtro por tipo
│ │ [🗳][🛡][👶][📺][⚖][🔎]│ │
│ ╰──────────────────────╯ │
└──────────────────────────┘
```

### 11.3 App pública: escritorio (≥ 768)

```
┌────────────────────────────────────────────────────────────┐
│ ╭─ SidePanel (glass) ─╮                  🔍 Buscar…  ⌘K  [◐]│
│ │ UAGRM · Órganos     │                                     │
│ │ [Explorar|Ruta|Capas]                                [＋]  │
│ │ ▸ Corte Electoral   │          M A P A               [－]  │
│ │ ▸ Defensoría        │                                [◎]  │
│ │ ▸ …                 │                         ╭─Leyenda─╮ │
│ ╰─────────────────────╯                         ╰─────────╯ │
└────────────────────────────────────────────────────────────┘
```

### 11.4 Panel de administración

Sidebar azul-800 fija (colapsable a íconos) con *Tablero · Órganos · Digitalizar · Senderos y seguridad · Tabla de infraestructura · Capas ArcMap · Ver mapa público*. Encima del contenido hay una barra con migas de pan y el usuario. En el tablero, la cabecera usa la aurora, con StatTiles: órganos, superficie total, senderos (km), puntos de seguridad y capas externas.

### 11.5 Estado en la URL (enlaces compartibles)

| URL | Muestra |
|---|---|
| `/` | Mapa |
| `/organo/:id` | Mapa centrado con la ficha abierta |
| `/ruta?hasta=:id&desde=lng,lat` | Ruta calculada |
| `/admin/...` | Panel |

"Compartir" usa estas URLs. El botón atrás del navegador cierra paneles en el orden en que se abrieron.

---

## 12. Experiencia de usuario

### 12.1 Flujos clave (objetivo de toques)

| Tarea | Flujo | Toques |
|---|---|---|
| Encontrar la Defensoría | Escribir "def" → tocar sugerencia | 2 |
| Saber si está abierta | Ya visible en la sugerencia y la ficha (badge) | 0 extra |
| Llegar | "Cómo llegar" → confirmar "Mi ubicación" | 2 |
| Saber qué edificio tengo enfrente | ⌖ "¿Qué hay aquí?" → apuntar | 1 |
| Conocer los 6 órganos sin buscar | "Recorrido por los Órganos Especiales" → la cámara vuela de uno en uno, con tarjeta y "Siguiente/Anterior", autoplay de 6 s y pausa al tocar | 1 |
| Admin: corregir un horario | Órganos → fila → editar → guardar | 4 |

### 12.2 Voz y tono

Español claro y cercano, de **tú**, sin jerga técnica en la parte pública ("polígono" solo en admin).
- **Botones:** verbo + objeto: "Cómo llegar", "Guardar cambios", "Importar 3 capas".
- **Errores:** qué pasó + qué hacer. "No pudimos cargar el mapa. Revisa tu conexión y toca Reintentar."
- **Mensajes del CU, textuales:** "Credenciales incorrectas", "No se encontraron resultados".
- **Datos faltantes:** "(sin dato)". **Nunca** se inventan.

### 12.3 Primera visita

Splash M1 y luego una sola tarjeta con tres consejos ilustrados ("Busca un órgano", "Toca un edificio", "Te llevamos caminando"), con los botones "Entendido" y "No mostrar de nuevo" (este último se guarda en `localStorage`). Sin tours largos.

### 12.4 Atajos de teclado (escritorio)

`/` buscar · `Ctrl/⌘ K` paleta · `Esc` cerrar panel · `L` leyenda · `M` mi ubicación · `+`/`−` zoom · `T` tema. Hay una ayuda visible con `?`.

### 12.5 Retroalimentación

- Toda acción responde en menos de 100 ms (estado presionado). Si la respuesta tarda más de 400 ms aparece un skeleton o un spinner.
- Las rutas y resultados se anuncian por `aria-live="polite"`: "Ruta lista: 230 metros, 3 minutos."
- Vibración corta (`navigator.vibrate(15)`) al terminar de calcular la ruta, solo en móvil, si el dispositivo la soporta y no hay movimiento reducido.

### 12.6 Sin conexión y errores del mundo real

- Sin teselas: fondo niebla con la retícula del campus y las capas propias encima (CU-06 A1).
- Sin GPS o permiso denegado: siempre queda la opción de elegir en el mapa, explicada en una línea.
- Precisión del GPS > 50 m: aviso "Tu ubicación es aproximada" y el círculo de precisión visible.

---

## 13. Accesibilidad (WCAG 2.2 AA)

- Contraste: texto ≥ 4.5:1 y componentes o íconos ≥ 3:1, verificado en los dos temas. **Sobre vidrio, el contraste se mide contra el peor fondo posible** (satélite).
- **Foco:** anillo doble `outline: 2px solid var(--focus); outline-offset: 2px` más un halo blanco o azul según el fondo. Nunca `outline: none` sin reemplazo.
- Áreas táctiles ≥ 44×44 px, con separación ≥ 8 px.
- **Alternativa al mapa:** la lista de órganos del panel o sheet es una lista navegable con lector de pantalla que lleva a la misma ficha. El mapa tiene `aria-label` y no atrapa el foco.
- Orden de foco lógico: búsqueda → panel → controles del mapa → mapa.
- Diálogos con foco atrapado y devuelto al cerrar (Radix). Los formularios llevan label visible, errores asociados (`aria-describedby`) y `aria-invalid`.
- Movimiento reducido según §7.3. Nada parpadea más de 3 veces por segundo.

---

## 14. Rendimiento (también es UX)

| Presupuesto | Meta |
|---|---|
| LCP en 4G (celular de gama media) | < 2.5 s |
| JS inicial (gzip) | < 250 KB |
| INP | < 200 ms |
| Lighthouse (Performance, Accessibility, Best Practices) | ≥ 90 |

- Se cargan bajo demanda `/admin/*`, leaflet-draw, cmdk, la exportación y la importación.
- Las fotos van en WebP con `loading="lazy"` y tamaños declarados (sin saltos de layout).
- Las animaciones se hacen solo con `transform`/`opacity`, salvo los trazos SVG de la ruta y el halo.

---

## 15. Hacer / No hacer

| ✅ Hacer | ❌ No hacer |
|---|---|
| Rojo solo para la acción principal de cada vista | Tres botones rojos compitiendo |
| Glifo + color en cada categoría | Distinguir órganos solo por color |
| Vidrio sobre el mapa | Vidrio sobre fondos lisos (no aporta) |
| Animar para explicar un cambio | Animar porque sí o en bucle sin motivo |
| Usar tokens semánticos (`bg-surface`, `text-muted`) | Hex sueltos en componentes |
| "(sin dato)" | Inventar un teléfono de ejemplo |
| Un solo panel abierto a la vez en móvil | Sheets apilados |

---

## 16. Checklist de revisión visual (antes de marcar una tarea UI como hecha)

- [ ] Se ve bien en 375 px, 768 px y 1280 px, en **claro y oscuro**, y sobre satélite.
- [ ] Solo usa tokens del sistema y componentes del catálogo.
- [ ] Tiene estados de carga, error, vacío y "(sin dato)".
- [ ] Funciona entera con teclado, con foco visible.
- [ ] Respeta el movimiento reducido (§7.3).
- [ ] Contraste AA verificado.
- [ ] Las animaciones usadas están en el catálogo §7.2 (si hay una nueva, se agrega allí).
- [ ] Ningún presupuesto de §14 empeora.
