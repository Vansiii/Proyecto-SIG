# T-086 · Carga rápida y mapa sin conexión

- **CU:** CU-06 (Visualizar mapa), no funcional  ·  **Prototipo:** P-01
- **Clase:** Pequeña  ·  **Riesgo:** medio — un Service Worker mal hecho sirve datos viejos o privados
- **Rama:** `feat/T-086-carga-rapida-offline`
- **Pronóstico:** ~200 líneas  ·  **Acumulado:** 0
- **Entrega:** un-solo-pr
- **Tests:** Vitest en `web/` (`sw.test.js`): reglas de caché del Service Worker
- **Estado:** ✅ Hecha

## Specs

> Pedido del usuario (no está en el PUDS).

- **S1** — «El mapa debería usar técnicas y métodos de carga rápida […] guardarlo en la caché […] para que luego no necesite internet para cargarlo».
  - Aceptación: tras una visita con red, la app abre sin conexión con los últimos datos públicos y las teselas ya vistas.
  - Verificación: `sw.test.js`; navegador con el build (`vite preview`) en modo sin conexión.
- **S2** — Política de teselas de OSM: se puede guardar lo visto (mínimo 7 días), no descargar zonas por adelantado.
  - Aceptación: solo se guardan teselas pedidas por el mapa; caducan a los 7 días; tope de entradas. El satélite (Esri) no se guarda.
- **S3** — Las respuestas con `Authorization` (admin) nunca se guardan; los datos públicos se piden primero a la red, para que lo que guarda el admin se vea al momento (CU-02 paso 7).

## Tasks

- [x] **1.1** (S1–S3) web — `public/sw.js` + `sw.test.js` · evidencia: 6/6 tests; web 191/191, lint y build ok · commit: ver rama
- [x] **1.2** (S1) web — registro solo en producción, `networkMode: 'offlineFirst'`, teselas con `crossOrigin` · evidencia: navegador con `vite preview`. Visita con red; luego, con el servidor apagado, `/` y `/organo/1` abren con mapa, 10 marcadores, 20 teselas y logo. Una ficha nunca abierta muestra su error de conexión · commit: ver rama

## Log

- **L1** — Petición original (textual): «Sí, implementa T-086» (diseño: opciones 1 y 2).
- **L2** — 2026-12-04 — La opción 2 (gzip y recorte de decimales) se descarta. Nginx de producción ya comprime `/api` (`gzip on`, `application/json`) y cachea `/assets` un año (T-061). Además, `/api/capas` comparte consultas con la exportación a ArcMap (CU-13): recortar decimales perdería precisión al exportar.
- **L3** — 2026-12-04 — Service Worker escrito a mano, sin `vite-plugin-pwa`, porque el plugin aún no declara Vite 8 en sus peerDependencies. Teselas con `crossOrigin`: una respuesta opaca no deja leer cabeceras y Chrome la cuenta como ~7 MB de cuota.
- **L4** — 2026-12-04 — Sin conexión la app abría en blanco: los archivos estaban guardados, pero `vite preview` responde `Vary: Origin` y los módulos con `crossorigin` no acertaban en la caché. Se usa `ignoreVary` en todos los `match`. El logo (sin hash) se guarda al instalar.
