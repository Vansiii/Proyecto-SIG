# T-008 · Portada y shell de la app pública

- **CU:** CU-06 (contenedor) · **Prototipo:** P-01, P-02 · **Iteración:** 1 · **Depende de:** T-007
- **Clase:** Grande · **Riesgo:** 🟠 medio (define la navegación de toda la parte pública)
- **Rama:** `feat/T-008-portada-shell` · **Pronóstico:** ~800 líneas (en 2 rebanadas)
- **Skills:** `ui-design-system`, `ux-patterns`, `leaflet-map`
- **Estado:** ✅ Hecha y verificada (lote 2026-12-02)

## Objetivo
La primera impresión y el armazón donde viven todas las vistas públicas: portada al estilo de la referencia, mapa a pantalla completa, BottomSheet en móvil, SidePanel en escritorio, búsqueda flotante, controles del mapa, tema y paleta de comandos.

## Specs
- **S1** — Portada (DESIGN_SYSTEM §11.1.1): foto del campus con Ken Burns y un panel azul con aurora, logo, título en Fraunces, filete rojo y 3 acciones ("Explorar el mapa" en rojo; "Ver los 6 órganos" e "Ingreso administrativo" en vidrio). En móvil, foto arriba y panel debajo.
  - Aceptación: la portada se ve a la primera visita de la sesión; si se entra con un enlace profundo (`/organo/:id`, `/ruta`) se salta.
- **S2** — Transición portada → mapa: M1 (barrido circular desde el botón y el contorno del campus que se dibuja), que se salta con un toque y se omite con movimiento reducido.
- **S3** — Shell público (§11.2–11.3): `MapaBase` a pantalla completa (centro y zoom de `constants.js`, `maxBounds`, mapa base según tema); SearchBar flotante (`z-1300`); MapControls (zoom, mi ubicación, ¿qué hay aquí?, brújula y pantalla completa, por ahora como contenedores); **BottomSheet** (`vaul`, anclajes 96 px, 50 % y 92 %) en < 768 px y **SidePanel** de vidrio con pestañas *Explorar · Ruta · Capas* en ≥ 768 px.
  - Aceptación: el sheet se arrastra y se ancla; Esc o atrás lo cierran; en escritorio el panel colapsa a 64 px.
- **S4** — Cabecera de marca en el panel: logo + "Órganos Especiales · UAGRM" + filete rojo (como la referencia), botón de tema y botón "Inicio".
- **S5** — Paleta de comandos `⌘K / Ctrl+K` (cmdk) con acciones globales: ir al mapa, cambiar tema, recorrido, ingreso admin. Las entradas de órganos se agregan en T-011. Atajos §12.4 (`/`, `Esc`, `T`, `?`).
- **S6** — Primera visita (§12.3): tarjeta de 3 consejos con "Entendido" y "No mostrar de nuevo" (`localStorage`).
- **S7** — Viñeta del mapa (§8) y z-index (§5.1) verificados sobre los panes de Leaflet.

## Tasks
- [x] **1.1** (S1) `InicioPage` con foto, aurora, logo y acciones (stagger M6) · evidencia: `/inicio` verificada en navegador a 1280 px · commit: —
- [x] **1.2** (S2) Transición M1 y omisión con movimiento reducido · evidencia: `revelarDesde` (View Transitions) con omisión por movimiento reducido · commit: —
- [x] **1.3** (S3, S7) `MapaBase` (react-leaflet) con mapa base por tema, `maxBounds` y viñeta · evidencia: mapa OSM claro/noche con `maxBounds` y viñeta, vista en navegador · commit: —
- [x] **2.1** (S3) BottomSheet (vaul) y SidePanel con pestañas; layout responsive en `MapaPage` · evidencia: `mapa.test.jsx` (hoja en móvil) + verificación en 375 y 1280 px · commit: —
- [x] **2.2** (S3, S4) SearchBar (visual), MapControls (contenedor) y cabecera de marca · evidencia: buscador, controles y cabecera de marca visibles en navegador · commit: —
- [x] **2.3** (S5) Command palette y atajos con ayuda `?` · evidencia: `mapa.test.jsx`: Ctrl+K, Esc, `/`, `?` · commit: —
- [x] **2.4** (S6) Tarjeta de primera visita · evidencia: `mapa.test.jsx`: persistencia de «No mostrar de nuevo» · commit: —
- [x] **2.5** Capturas a 375 px y 1280 px, claro y oscuro (checklist §16) · evidencia: `.harness/evidencias/T-008/web/` (portada y shell, 375/768/1280, claro y oscuro, `revisadas.md`); contraste de los botones de vidrio corregido · commit: 9f4ef26
- [x] **2.6** Verificación final del lote: verificar.py --cambiados --todo en verde (lint, vitest web/api, build, pantallas 12, sql, escritorio 3e 10) y --dependencias en verde, 2026-12-02 · evidencia: `.harness/evidencias/T-008/verificaciones.md` · commit: f4717e5

## Log
- **L1** — Definida en planificación (2026-11-30). Referencia visual del equipo: https://inmuebles.datahuba.com (portada dividida, cabecera azul con filete rojo, botón rojo principal).
- **L2** — Implementación (2026-11-30). Desvíos: vaul → `motion` (D21, Dialog siempre modal); basemap CARTO → OSM por API key. La portada usa imagen satelital real de Esri (export por bbox) con degradado azul de respaldo. Logo pendiente: `favicon.svg` actúa de marca provisional. Mapa en chunk lazy (MapaPage 82 kB gzip); main 168 kB gzip. 23 tests, lint y build OK.
- **L3** — 2026-12-02 (modo `partes`, junto con T-010). Capturas §16 con `navegador.mjs capturas`. Defecto encontrado: en tema claro los botones de vidrio de la portada salían gris claro con texto blanco (contraste insuficiente): el panel es azul en los dos temas y `.dark` no valía en un subárbol porque los semánticos de `@theme` se resuelven en `:root`; `.dark` los vuelve a declarar. Observación para T-060: a 375 px la vista inicial muestra solo Canal 11 y a 768 px los órganos quedan contra el borde (el centro no compensa el panel).
- **L4** — 2026-12-02 (`/partes lote`). Parte 3 del lote, `/code-review` sobre los 42 commits (9 hallazgos corregidos con prueba que falla sin el arreglo, D31), segunda pasada de escritorio de T-071 y corrida total en verde. La tarea pasa a ✅.
