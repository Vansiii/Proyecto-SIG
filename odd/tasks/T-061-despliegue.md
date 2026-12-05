# T-061 · Despliegue con Docker Compose y HTTPS

- **CU:** — (Transición PUDS) · **Iteración:** 4 · **Depende de:** T-051, T-074
- **Clase:** Grande · **Riesgo:** 🔴 alto (despliegue, seguridad de red)
- **Rama:** `feat/T-061-despliegue` · **Pronóstico:** ~250 líneas (configuración)
- **Skills:** `api-endpoint`
- **Estado:** ✅ Hecha (verificada otra vez desde volumen vacío el 2026-12-05)

## Specs
- **S1** — "Un servidor Ubuntu con Docker Compose levanta tres contenedores: _web_ (Nginx) entrega la aplicación React ya compilada y reenvía a la API las peticiones que empiezan con /api. _api_ (Node.js + Express) … _db_ (PostgreSQL + PostGIS + pgRouting)" (PUDS §3.1.1).
  - Aceptación: `docker compose --profile full up -d --build` levanta todo; `web` usa un build multi-etapa (node → nginx); `api` con la imagen GDAL de T-004; volúmenes para la BD y `uploads/`.
- **S2** — "Los clientes se comunican con el servidor solo por HTTPS en el puerto 443. Los puertos internos (3000 de la API y 5432 de la base de datos) no se publican a Internet."
  - Aceptación: Nginx con TLS (Let's Encrypt si hay dominio; certificado autofirmado o túnel para la defensa), HSTS, `gzip`/`brotli`, caché larga para `assets/` con hash, fallback SPA a `index.html` y `client_max_body_size 100m` para CU-12.
- **S3** — Variables de producción en `.env` del servidor (fuera del repo); `JWT_SECRET` nuevo; el admin se crea con el script de T-020.
- **S4** — Guía `docs/DESPLIEGUE.md` paso a paso (servidor de la universidad o máquina local para la defensa), probada desde cero en una máquina limpia.
- **S5** — Pregunta abierta de MEMORY: ¿servidor real o Docker local para la defensa? Resolver antes de empezar.

## Tasks
- [x] **1.1** (S5) Confirmar destino con el equipo/docente · evidencia: pila sigprueba verificada (ver Log) · commit: —
- [x] **1.2** (S1) Dockerfile de `web` y compose de producción · evidencia: pila sigprueba verificada (ver Log) · commit: —
- [x] **1.3** (S2) `nginx.conf` + TLS · evidencia: pila sigprueba verificada (ver Log) · commit: —
- [x] **1.4** (S3, S4) Variables y guía; prueba en máquina limpia · evidencia: pila sigprueba verificada (ver Log) · commit: —

## Log
- **L1** — Definida en planificación (2026-11-30).
- 2026-12-03 — S5 resuelta por diseño (D35): sirve para servidor y Docker local (autofirmado por defecto, Let's Encrypt montando certs). Verificado con `-p sigprueba`: HTTPS :8443, 301 desde :8080, HSTS, gzip, caché inmutable en /assets, SPA fallback, `/api/health` ok, API no publicada, login del admin creado con `crear-admin.js`. Bug hallado en máquina limpia: la migración 005 fallaba (sql valida relaciones al crear) → `fn_ruta_corta` en plpgsql con guard `to_regclass`. Guía: docs/DESPLIEGUE.md.
- 2026-12-05 — Repetida la prueba desde un volumen vacío (`-p sigprueba2`, puertos 5543/8080/8443): **falló `migrar`** con «Connection refused» aunque `db` figuraba healthy (el servidor temporal de init escucha solo por socket y `pg_isready` sin `-h` lo da por listo). Arreglado con `-h 127.0.0.1` en el healthcheck; tras el arreglo: migrar Exited (0), HTTPS 8443 con HSTS, 80→301, `/api/health` ok, campus vacío hasta `sh db/seeds/cargar.sh` (ahora paso 4 de docs/DESPLIEGUE.md, que antes no existía). Sección «¿Dónde desplegar?» agregada.
