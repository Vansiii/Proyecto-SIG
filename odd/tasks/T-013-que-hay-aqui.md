# T-013 · "¿Qué hay aquí?" (apuntar con el celular)

- **CU:** CU-08 A1, A2 · **Prototipo:** P-02 · **Iteración:** 2 · **Depende de:** T-012
- **Clase:** Grande · **Riesgo:** 🔴 alto (APIs del dispositivo, iOS/Android distintos, HTTPS obligatorio)
- **Rama:** `feat/T-013-que-hay-aqui` · **Pronóstico:** ~450 líneas
- **Skills:** `geo-mobile`, `postgis-sql`, `ui-design-system`
- **Estado:** ⬜ Pendiente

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
- [ ] **1.1** (S1) Endpoint `cercano` + tests SQL · evidencia: — · commit: —
- [ ] **1.2** (S3) `useGeolocation`, `useDeviceOrientation` y la función `rumbo()` con promedio circular + tests · evidencia: — · commit: —
- [ ] **1.3** (S1, S2) `BotonQueHayAqui`: flujo completo y estados · evidencia: — · commit: —
- [ ] **1.4** (S4) M9 y M10 con movimiento reducido · evidencia: — · commit: —
- [ ] **1.5** (S5) Prueba en dos celulares con capturas en el Log · evidencia: — · commit: —

## Log
- **L1** — Definida en planificación (2026-11-30).
