# T-060 · Auditoría responsive y de accesibilidad

- **CU:** CU-06..CU-13 · **Iteración:** 4 · **Depende de:** T-041, T-072
- **Clase:** Pequeña · **Riesgo:** 🟢 bajo
- **Rama:** `fix/T-060-auditoria` · **Pronóstico:** variable (correcciones)
- **Skills:** `web-design-guidelines`, `ux-patterns`, `ui-design-system`
- **Estado:** 🟡 En curso

## Specs
- **S1** — Checklist de DESIGN_SYSTEM §16 en **todas** las pantallas (portada, mapa, ficha, ruta, recorrido, login, tablero, órganos, editor, senderos, tabla, capas ArcMap) a 375, 768 y 1280 px, en claro, oscuro y sobre satélite.
- **S2** — WCAG 2.2 AA (§13): navegación completa por teclado, lector de pantalla (NVDA en Windows y VoiceOver en iOS) en los flujos buscar → ficha → ruta y login, contraste medido sobre vidrio en el peor fondo y `prefers-reduced-motion` probado.
- **S3** — Revisión con la skill `web-design-guidelines` sobre el código de `web/src`; cada hallazgo se corrige o se justifica en el Log.
- **S4** — Flujos de §12.1 medidos con 3 personas que no conocen la app (compañeros): número de toques y tiempo, anotados en el Log.

## Tasks
- [ ] **1.1** (S1) Recorrido visual con capturas · evidencia: — · commit: —
- [ ] **1.2** (S2) Teclado + lector de pantalla + contraste · evidencia: — · commit: —
- [ ] **1.3** (S3) Revisión de guidelines y correcciones · evidencia: primera pasada en L2 (público completo, admin por código) · commit: —
- [ ] **1.4** (S4) Prueba rápida con usuarios · evidencia: — · commit: —

## Log
- **L1** — Definida en planificación (2026-11-30).
- **L2** — 2026-12-04, primera pasada (recorrido en vivo a 375 y 1280 px, oscuro). Hallazgos corregidos: (1) portada: a 1280×800 el botón «Abrir el mapa» quedaba bajo el pliegue → columna a alto de ventana con scroll propio y espaciado menor; línea de tablero con fecha y «N de 6 atienden ahora»; (2) mapa: el centro fijo dejaba 5 de 6 órganos fuera de pantalla en celular → encuadre inicial con `fitBounds` descontando panel/hoja; (3) etiquetas fijas encimadas en celular → esperan al zoom 18 bajo 768 px; (4) «Mi ubicación» y «Brújula» eran botones deshabilitados permanentes → «Mi ubicación» funciona (GPS, punto celeste, aviso fuera del campus) y la brújula se quitó (la cubre «¿Qué hay aquí?»); (5) chips de filtro con «1» en cada tipo → quitados (D37), cada fila muestra si atiende ahora; (6) pestaña Ruta era un texto de relleno → selector de destino `ElegirDestino` (también en `/ruta` sin `hasta`); (7) título del panel cortado en tres líneas; (8) hoja móvil decía «6 órganos especiales» sobre una ficha; (9) admin: «Digitalizar» del menú caía en «llegará pronto» → `DigitalizarPage`; migas sin sección en rutas anidadas; (10) 404 genérica y sin `errorElement` (un chunk caído mostraba la pantalla de desarrollador del router) → `Extravio`/`ErrorRuta`; rótulo rojo medido 4,01:1 → `rojo-300`. Evidencia: lint limpio, 180 tests, build OK, capturas en el navegador del IDE. Falta: admin en vivo (sin sesión en esta pasada), claro y satélite, 768 px, NVDA/VoiceOver (S2), prueba con usuarios (S4).
- 2026-12-05 — Segunda pasada (capturas `antes-*`/`despues-*` en `.harness/evidencias/T-060/web/`, 375/768/1280, claro y oscuro, admin incluido). Corregido: editor de senderos con desborde horizontal a 375 px y mapas del admin encajonados → `VistaMapa` a pantalla completa (D42); migas del admin partidas en celular → solo la página actual; ficha móvil tapando el órgano elegido → encuadre en la zona visible; botones con texto de más → una palabra + `aria-label` completo. Lint, 194 tests y build OK. Visto y no corregido: en la captura headless de `/` a 1280 el encuadre inicial sale alejado (igual antes del cambio; en Chrome real se ve bien).
- **L3** — 2026-12-05, marca y pulido (rama `feat/ui-marca-login`). Logo sin fondo en 4 tamaños y variante negativa; login con foto del campus (Wikimedia, CC BY-SA 4.0), tarjeta, ícono de volver en la esquina y sin scroll a 1366×543; portada con el diseño de antes, más viva: el plano presenta un órgano tras otro con tarjeta «Ver ficha», ondas en los pines, módulos que se encienden, fondo con trama y luces; columna derecha compacta sin scroll en pantallas bajas (se quitó una inclinación 3D que movía la página); buscador centrado; panel del mapa plegado = botón con el logo; tablero con entradas animadas y accesos con descripción; paleta ajustada (azul #1B2E74, rojo #C8102E, celeste #3A8DD0). Evidencia: lint, 194 tests, build; capturas en `.harness/evidencias/T-060/web/` (marca-*, v2-*, v3-*) y revisión en Chrome a 1366×543.
- **L4** — 2026-12-05, plano de la portada: módulos con volumen (sombra + techo que sube al pasar), senderos reales recortados al límite con luz que fluye, y ruta a pie real (`/api/rutas`, pgRouting) que se traza desde el órgano anterior hasta el que se presenta. Corregido: al cambiar de órgano el pin desaparecía (reordenar reiniciaba su animación) → orden fijo y rótulo aparte. Evidencia: lint, 194 tests, build; Chrome a 1366×543 sin scroll; capturas `v4-inicio-*`.
