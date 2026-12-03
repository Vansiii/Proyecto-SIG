# T-013 · "¿Qué hay aquí?" (apuntar con el celular)

- **CU:** CU-08 A1, A2 · **Prototipo:** P-02 · **Iteración:** 2 · **Depende de:** T-012
- **Clase:** Grande · **Riesgo:** 🔴 alto (APIs del dispositivo, iOS/Android distintos, HTTPS obligatorio)
- **Rama:** `feat/T-013-que-hay-aqui` · **Pronóstico:** ~450 líneas
- **Skills:** `geo-mobile`, `postgis-sql`, `ui-design-system`
- **Estado:** ✅ Hecha y verificada (lote 2026-12-02); prueba en dos celulares → equipo

## Specs
- **S1** — "**A1.** Apuntar con el celular: en el paso 1 el actor activa la opción \"¿Qué hay aquí?\". El sistema obtiene la posición del GPS y la orientación del dispositivo (brújula), busca el órgano especial más cercano en esa dirección (funciones ST_DWithin y ST_Azimuth) y continúa en el paso 4."
  - Aceptación: `GET /api/organos/cercano?lat&lng&rumbo` (consulta de la skill `postgis-sql`, radio de 150 m y ±30°) → Ficha o `404`. El cliente abre la ficha de T-012.
  - Verificación: tests SQL con puntos y rumbos conocidos (usuario al sur de la Defensoría mirando al norte → Defensoría).
- **S2** — "**A2.** Permiso de ubicación denegado: si en A1 el usuario no permite el acceso al GPS, el sistema avisa y le pide seleccionar el órgano en el mapa."
  - Aceptación: texto de `ux-patterns`; el botón queda con estado "sin permiso" y tooltip.
- **S3** — iOS: `DeviceOrientationEvent.requestPermission()` dentro del gesto; `webkitCompassHeading`. Android: `deviceorientationabsolute`. Sin brújula fiable → el órgano más cercano sin rumbo, avisándolo.
- **S4** — Experiencia: animación M10 (cono de visión que gira con la brújula y barrido de radar) y M9 (mi ubicación con su precisión); aviso si la precisión es > 50 m; vibración corta al encontrar.
- **S5** — Pruebas reales en Android Chrome **y** iOS Safari sobre HTTPS (túnel) dentro del campus (adelanto de T-063).

## Tasks
- [x] **1.1** (S1) Endpoint `cercano` + tests SQL · evidencia: `db/tests/organo_en_direccion.sql` (incluye la Defensoría real), `organos.test.js`, `.harness/evidencias/T-013/api-peticiones.txt` · commit: 93f39e1
- [x] **1.2** (S3) `obtenerPosicion()` (promesa en vez de `useGeolocation`, ver L2), `useDeviceOrientation` y `rumbo()` con promedio circular + tests · evidencia: `dispositivo.test.js` · commit: 9b9e4ed, f648dc6
- [x] **1.3** (S1, S2) `BotonQueHayAqui` (control del mapa y acción de la ficha): flujo completo y estados · evidencia: `queHayAqui.test.jsx`, `.harness/evidencias/T-013/teclado.txt`, `.harness/evidencias/T-013/web/flujo-4-sin-permiso.png` · commit: aadbfe4, f648dc6, 7d2d6c1
- [x] **1.4** (S4) M9 y M10 con movimiento reducido · evidencia: capturas §16 `.harness/evidencias/T-013/web/` (revisadas.md), `flujo-2/3-reducido` · commit: aadbfe4, f65b789
- [ ] **1.5** (S5) Prueba en dos celulares con capturas en el Log → equipo (Android Chrome + iOS Safari, HTTPS por túnel, en el campus; adelanto de T-063)
- [x] Verificación final del lote: verificar.py --cambiados --todo en verde (lint, vitest web/api, build, pantallas 12, sql, escritorio 3e 10) y --dependencias en verde, 2026-12-02 · evidencia: `.harness/evidencias/T-013/verificaciones.md` · commit: f4717e5

## Log
- **L1** — Definida en planificación (2026-11-30).
- **L2** — 2026-12-02 · Hecha en una sesión (partes 1 y 2). Consulta en la función `fn_organo_en_direccion` (migración 003) para probarla con SQL; azimut y distancias sobre geography. Convenciones (D27 en MEMORY): a ≤ 10 m del órgano cuenta en cualquier dirección; sin rumbo, el más cercano. `obtenerPosicion()` es una promesa y no el hook `useGeolocation`: el flujo la espera dentro del clic; el hook llegará con «Mi ubicación».
- **L3** — Correcciones vistas en el navegador real (no en jsdom): clases de fase/giro movidas al contenedor del mapa (Leaflet rehace el `className` del divIcon); `girarHacia()` evita la vuelta larga del cono en 359°→0°; la capa ya no se apaga antes de que la URL llegue a la ficha.
- **L4** — Chrome actual también expone `DeviceOrientationEvent.requestPermission` (como iOS): en headless sin el permiso `sensors` da `denied`. El aviso «sin brújula» quedó neutral. La acción «¿Qué hay aquí?» de la ficha (P-02, punto 21) quedó viva en el mapa público; la vista previa del admin la deja desactivada.
- **L5** — Verificación de la sesión: `verificar.py db api web --rapido` verde con 10 capturas revisadas; 23 mutaciones «falla sin el cambio» (`.harness/evidencias/T-013/mutaciones.txt`); `.harness/evidencias/T-013/verificaciones.md`.
- **L6** — 2026-12-02 (`/partes lote`). Parte 3 del lote, `/code-review` sobre los 42 commits (9 hallazgos corregidos con prueba que falla sin el arreglo, D31), segunda pasada de escritorio de T-071 y corrida total en verde. La tarea pasa a ✅.
