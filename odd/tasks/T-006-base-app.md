# T-006 · Base de la app: router, cliente API y TanStack Query

- **CU:** — · **Iteración:** 1 · **Depende de:** T-002
- **Clase:** Pequeña · **Riesgo:** 🟢 bajo
- **Rama:** `feat/T-006-base-app` · **Pronóstico:** ~250 líneas
- **Skills:** `react-feature`
- **Estado:** ✅ Hecha

## Objetivo
El esqueleto del que dependen todas las features: providers, rutas y un cliente HTTP con manejo uniforme de errores y token.

## Specs
- **S1** — Rutas (DESIGN_SYSTEM §11.5): `/inicio` (portada), `/` (mapa), `/organo/:id`, `/ruta`, `/admin/login`, `/admin/*`; las páginas de admin se cargan con `lazy()`.
  - Aceptación: navegar entre rutas vacías; una ruta inexistente muestra un 404 amable con "Volver al mapa".
- **S2** — `shared/api/client.js`: `baseURL` desde `VITE_API_URL`, adjunta `Authorization` si hay token, lanza `ApiError {status, codigo, mensaje, campos}` desde el formato de STEERING §4; un 401 global emite el evento `sesion-expirada`.
  - Verificación: tests de éxito, 4xx → `ApiError`, error de red → `ApiError` con `codigo: 'RED'`.
- **S3** — `QueryClientProvider` con `staleTime` de 5 min para las capas y `retry: 1`; Devtools solo en desarrollo.

## Tasks
- [x] **1.1** (S1) `app/App.jsx` (providers) y `app/router.jsx` con lazy admin y 404 · evidencia: `App.test.jsx`: mapa en `/` y `/organo/3`, 404 con enlace "Volver al mapa", admin lazy; build genera chunks `LoginPage`/`AdminPage` aparte · commit: `feat/T-006-base-app`
- [x] **1.2** (S2) `shared/api/client.js` + tests · evidencia: `client.test.js`: éxito+token, 204, 4xx→ApiError, red→`RED`, 401 con/sin token (5 tests) · commit: `feat/T-006-base-app`
- [x] **1.3** (S3) QueryClient configurado · evidencia: `queryClient.js` staleTime 5 min, retry 1; Devtools lazy solo en DEV (sin chunk en el build) · commit: `feat/T-006-base-app`

## Log
- **L1** — Definida en planificación (2026-11-30).
- **L2** — Cerrada (2026-11-30). Lint limpio, 9 tests, build OK (107 kB gzip). Decisiones: `/organo/:id` y `/ruta` reutilizan `MapaPage` (son estados del mapa); el 401 solo emite `sesion-expirada` si se había enviado token (un login fallido no debe expulsar). Token en `sessionStorage` clave `sig_token` (D10). Páginas son placeholders hasta T-008/T-021. react-router v8.
