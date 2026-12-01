# T-021 · Login web y rutas protegidas

- **CU:** CU-01 · **Prototipo:** P-04 · **Iteración:** 2 · **Depende de:** T-020, T-007
- **Clase:** Pequeña · **Riesgo:** 🔴 alto (sesión)
- **Rama:** `feat/T-021-login-web` · **Pronóstico:** ~350 líneas
- **Skills:** `react-feature`, `ui-design-system`, `ux-patterns`
- **Estado:** ✅ Hecha

## Specs
- **S1** — "El actor abre la opción \"Administración\" de la aplicación. El sistema muestra el formulario de inicio de sesión." (pasos 1–2)
  - Aceptación: `LoginPage` a pantalla completa con la **aurora** de fondo, una tarjeta de vidrio con logo, título en Fraunces, campos de correo y contraseña (con "mostrar contraseña") y el botón primario "Ingresar". Se llega desde la portada ("Ingreso administrativo") y desde ⌘K.
- **S2** — "El sistema muestra el panel de administración del mapa." (paso 6) → redirige a `/admin` (o a la ruta protegida que se intentó abrir).
- **S3** — "**A1.** … el sistema muestra \"Credenciales incorrectas\" y vuelve al paso 3." → Alert de error con ese texto exacto, la tarjeta hace un *shake* corto (solo con `motion-safe`) y el foco vuelve a la contraseña.
- **S4** — "**A2.** Campos vacíos: si en el paso 3 falta algún dato, el sistema marca los campos obligatorios y no envía la solicitud."
  - Verificación: test de RTL → no se llama a la API y los campos tienen `aria-invalid`.
- **S5** — `AuthProvider` (token en `sessionStorage`, D10), `useAuth`, `ProtectedRoute`, cerrar sesión y el evento `sesion-expirada` (de T-006) → toast "Tu sesión expiró" y vuelta a `/admin/login`.

## Tasks
- [x] **1.1** (S5) `AuthProvider`, `useAuth`, `ProtectedRoute` + tests · evidencia: `auth.test.jsx`: ProtectedRoute sin sesión → login; con sesión muestra la ruta; `sesion-expirada` cierra sesión y vuelve al login · commit: `feat/T-021-login-web`
- [x] **1.2** (S1, S3, S4) `LoginPage` + `LoginForm` + tests A1/A2 · evidencia: tests A2 (campos vacíos → `aria-invalid`, 0 llamadas a fetch) y A1 ("Credenciales incorrectas" + foco a contraseña + campo vaciado) · commit: `feat/T-021-login-web`
- [x] **1.3** (S2, S5) Redirecciones, cierre de sesión y expiración · evidencia: test: tras ingresar vuelve a la ruta protegida pedida. **E2E real en el navegador** (web → API → PostGIS): `/admin` → redirige a login → clave mala = mensaje, correo conservado → clave buena → `/admin` "Sesión de Usuario Prueba" · commit: `feat/T-021-login-web`

## Log
- **L1** — Definida en planificación (2026-11-30).
- **L2** — Cerrada (2026-11-30). 18 tests web, lint limpio, 3 corridas estables. Bugs hallados al verificar: (1) `key` en el form para reiniciar el shake **remontaba el formulario** y borraba el correo y el foco; ahora `useAnimate` anima sin remontar. (2) jsdom sin `ResizeObserver` (Radix): polyfill en `test/setup.js`; `asyncUtilTimeout` 4 s por la carga lazy en frío.
- **L3** — `LoginForm` se exporta con `lazy()` desde `features/auth/index.js`: sin eso entraba motion+Radix en el bundle público (118 kB → 170 kB gzip). Pendiente: logo oficial en la tarjeta; botón "Ingreso administrativo" en la portada (T-008) y atajo ⌘K.
