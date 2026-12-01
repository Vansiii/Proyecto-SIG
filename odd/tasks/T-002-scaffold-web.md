# T-002 · Scaffold de `web/`

- **CU:** — · **Iteración:** 1 · **Depende de:** T-001
- **Clase:** Pequeña · **Riesgo:** 🟢 bajo
- **Rama:** `feat/T-002-scaffold-web` · **Pronóstico:** ~250 líneas (sin lockfile)
- **Skills:** `react-feature`
- **Estado:** ✅ Hecha

## Objetivo
Cliente React + Vite + Tailwind v4 listo para desarrollar, con lint, tests y alias, según STEERING §2 y §3.

## Specs
- **S1** — "La interfaz se construye con React (JSX) empaquetado con Vite, y la cartografía se dibuja con Leaflet" (PUDS §4.1.1) + Tailwind (D2).
  - Aceptación: `npm run dev` sirve en :5173; `npm run lint`, `npm test` (1 test de humo) y `npm run build` pasan sin advertencias.
- **S2** — Versiones fijadas: React 18 + react-leaflet 4 (o 19 + 5 si se aprueba; MEMORY › Preguntas abiertas). Leaflet 1.9.
  - Verificación: salida de `npm ls react react-leaflet leaflet` en el Log.
- **S3** — Alias `@` → `src`; proxy `/api` → `http://localhost:3000`; `.env.example` con `VITE_API_URL`.

## Tasks
- [x] **1.1** (S1) `npm create vite@latest web -- --template react` y limpiar la plantilla · evidencia: plantilla Vite limpiada · commit: ver `feat/T-002-scaffold-web`
- [x] **1.2** (S1) Tailwind v4 con `@tailwindcss/vite`; `index.css` con `@import "tailwindcss"` (los tokens llegan en T-007) · evidencia: `@tailwindcss/vite` en `vite.config.js`; build genera CSS · commit: ver `feat/T-002-scaffold-web`
- [x] **1.3** (S1) ESLint flat (react, react-hooks, jsx-a11y) + Prettier con plugin de Tailwind · evidencia: `npm run lint` sin salida (ESLint 9 flat; jsx-a11y exige ≤ 9) · commit: ver `feat/T-002-scaffold-web`
- [x] **1.4** (S1) Vitest + jsdom + React Testing Library + user-event; `src/test/setup.js` · evidencia: `npm test` → 1 passed · commit: ver `feat/T-002-scaffold-web`
- [x] **1.5** (S2) `leaflet` y `react-leaflet` compatibles; `leaflet/dist/leaflet.css` en `main.jsx` · evidencia: `npm ls`: react 19.3.1, react-leaflet 5.0.0, leaflet 1.9.4 · commit: ver `feat/T-002-scaffold-web`
- [x] **1.6** (S3) `vite.config.js` (alias, proxy) y `.env.example` · evidencia: alias `@`, proxy `/api`, `.env.example` · commit: ver `feat/T-002-scaffold-web`

## Log
- **L1** — Definida en planificación (2026-11-30).
- **L2** — Cerrada (2026-11-30). Se eligió React 19 + react-leaflet 5 (default razonable; ver D18 en MEMORY). `npm run build` OK (219 kB JS). Lint/test/build pasan.
