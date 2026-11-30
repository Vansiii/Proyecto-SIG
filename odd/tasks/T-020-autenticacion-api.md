# T-020 · Autenticación en la API (JWT)

- **CU:** CU-01 · **Iteración:** 1 · **Depende de:** T-004
- **Clase:** Grande · **Riesgo:** 🔴 alto (seguridad)
- **Rama:** `feat/T-020-autenticacion-api` · **Pronóstico:** ~350 líneas
- **Skills:** `api-endpoint`
- **Estado:** ✅ Hecha

## Specs
- **S1** — "El actor ingresa su correo y contraseña y presiona \"Ingresar\". El sistema verifica las credenciales contra la base de datos (contraseña cifrada con bcrypt)." (pasos 3–4)
  - Aceptación: `POST /api/auth/login {correo, contrasena}` busca un usuario **activo** por correo (sin distinguir mayúsculas) y compara con `bcrypt.compare`.
- **S2** — "El sistema genera un token de sesión (JWT) y lo guarda en el navegador." (paso 5)
  - Aceptación: `200 {token, usuario: {id, nombre, correo, rol}}`; JWT `{sub, rol}`, HS256, expira en 8 h (D10), secreto ≥ 32 bytes desde el entorno.
- **S3** — "**A1.** Credenciales inválidas: si en el paso 4 el correo o la contraseña no coinciden, el sistema muestra \"Credenciales incorrectas\" y vuelve al paso 3."
  - Aceptación: `401 {error:{codigo:"CREDENCIALES_INCORRECTAS", mensaje:"Credenciales incorrectas"}}`, el mismo para correo inexistente, contraseña errónea o cuenta inactiva (no revela cuál). Tiempo de respuesta similar (se compara contra un hash ficticio si no existe el usuario).
- **S4** — "En los casos de uso del Administrador SIG, cada petición lleva el token JWT obtenido en CU-01, y el controlador lo verifica antes de atender la petición." (PUDS §3.3)
  - Aceptación: `middlewares/auth.js` (`requireAuth`): sin token, malformado o vencido → `401`; válido → `req.usuario`.
- **S5** — Limitar intentos de login: 10 por IP cada 15 min (`express-rate-limit`) → `429` con mensaje amable.
- **S6** — Script `npm run crear-admin -- --correo x --nombre y` que pide la contraseña por stdin (nunca en el repo ni en el historial de la shell).

## Tasks
- [x] **1.1** (S1, S2, S3) Módulo `auth` (routes, controller, repository) + tests (ok, contraseña errónea, correo inexistente, inactivo) · evidencia: tests (rojo→verde): 200 con JWT HS256 {sub,rol} exp 8 h y sin hash; 401 idéntico para contraseña errónea / correo inexistente / inactivo; 422 sin campos. Real: curl a la API+BD → 200 y 401 · commit: `feat/T-020-autenticacion-api`
- [x] **1.2** (S4) `requireAuth` + tests (sin token, vencido, firma inválida, válido) · evidencia: `requireAuth` (`middlewares/auth.js`): válido, sin token, malformado, esquema Basic, firma inválida, vencido y `alg: none` → 401 `NO_AUTORIZADO` · commit: `feat/T-020-autenticacion-api`
- [x] **1.3** (S5) Límite de intentos + test · evidencia: test: 3.er intento con max 2 → 429 `DEMASIADOS_INTENTOS` · commit: `feat/T-020-autenticacion-api`
- [x] **1.4** (S6) Script `crear-admin` · evidencia: `npm run crear-admin`: crea (id 1), duplicado → mensaje claro, contraseña < 10 → rechazo; stdin oculto en TTY · commit: `feat/T-020-autenticacion-api`

## Log
- **L1** — Definida en planificación (2026-11-30).
- **L2** — Cerrada (2026-11-30). 15 tests de la API pasan; lint limpio. Decisiones: `crearApp` recibe `jwtSecret`/`jwtExpiresIn`/`limiteLogin` (inyección, sin mocks); correo comparado con `lower()` en SQL; hash ficticio para igualar tiempos. `requireAuth(secret)` solo acepta HS256. Usuario de prueba creado y borrado de la BD local.
- **L3** — Pendiente de despliegue (T-061): activar `trust proxy` tras Nginx, o el límite por IP verá solo la IP del proxy. No hay revocación de tokens (expiran en 8 h; D10).
