# Despliegue (T-061, T-062)

Un solo `docker compose` levanta todo: `db` (PostGIS + pgRouting), `migrar` (aplica `db/migrations`), `api`, `web` (Nginx con HTTPS, único servicio público) y `backup`. Sirve igual en un servidor o en una máquina local.

## 1. Configurar
```bash
cp .env.example .env     # editar: POSTGRES_PASSWORD, JWT_SECRET (≥ 32 caracteres), CORS_ORIGIN
```
`CORS_ORIGIN` = la URL pública (p. ej. `https://sig.midominio.bo`). Opcionales: `SERVER_NAME`, `HTTP_PORT` (80), `HTTPS_PORT` (443), `RETENCION_DIAS` (14), `DB_PORT`.

## 2. Certificado
- Sin hacer nada, `web` genera un certificado **autofirmado** (el navegador avisa; vale para la defensa/LAN).
- Con certificado real (Let's Encrypt u otro): copiar `fullchain.pem` y `privkey.pem` al volumen `certs` (`/etc/nginx/certs`) antes de arrancar; se usan en lugar del autofirmado.

## 3. Levantar
```bash
docker compose --profile full up -d --build
docker compose --profile full ps          # migrar debe quedar "Exited (0)"
curl -k https://localhost/api/health      # {"estado":"ok","bd":"ok"}
```
Sin `--profile full` solo se levanta `db` (modo desarrollo).

## 4. Cargar el campus (solo la primera vez)
Una base nueva sale **vacía**: sin esto el mapa no tiene límite, módulos, senderos ni entradas.
```bash
sh db/seeds/cargar.sh      # límite, 38 módulos, red de senderos y 19 entradas de OSM (por confirmar)
```
Reemplaza esas tablas: **no lo repitas** después de editar datos desde el panel (usa `docker compose exec backup sh /respaldo.sh ahora` antes si dudas). Los extintores y centros médicos no vienen en el repo: se digitalizan en `/admin/senderos` o se agregan en `puntos_interes.geojson` (T-005).

## 5. Crear el administrador
```bash
docker compose --profile full run --rm api node scripts/crear-admin.js --correo x@uagrm.edu.bo --nombre "Nombre Apellido"
```
La contraseña (≥ 10 caracteres) se pide por stdin.

## 6. Respaldos (T-062)
- Automático: `backup` hace `pg_dump -Fc` y un `.tar.gz` de las fotos a diario a las 03:00 en `./backups/` y borra los de más de `RETENCION_DIAS`.
- Manual: `docker compose --profile full exec backup sh /respaldo.sh ahora`
- **Probar la restauración** (restaura el último respaldo en una BD temporal y compara los conteos de 8 tablas):
  `docker compose --profile full exec backup sh /probar-restauracion.sh`
- Restaurar de verdad: `pg_restore -d sig_uagrm --clean --if-exists --no-owner backups/sig_uagrm-AAAA-MM-DD.dump`
- Copie `./backups` fuera del servidor periódicamente.

## 7. Actualizar
`git pull && docker compose --profile full up -d --build` (las migraciones son idempotentes y se reaplican solas).

## ¿Dónde desplegar? (monorepo, un solo `docker compose`)
El repositorio ya es un monorepo (`web/`, `api/`, `db/`) y un compose levanta todo; no hay que separar nada. La app **necesita HTTPS** (GPS y brújula del celular lo exigen) y un host con Docker (la API trae GDAL para ArcMap, y la base necesita PostGIS + pgRouting).

| Opción | Cuándo | Cómo |
|---|---|---|
| **Servidor Ubuntu con Docker** (de la universidad o un VPS) | Lo normal para dejarlo publicado | Pasos 1–7. Con dominio: certificado real (§2). Sin dominio: autofirmado. |
| **Máquina local + túnel** (p. ej. `cloudflared tunnel --url https://localhost:8443 --no-tls-verify`) | Defensa o demo sin servidor ni dominio: HTTPS válido y URL pública temporal | Levantar con `HTTPS_PORT=8443`, ejecutar el túnel y abrir la URL que imprime. |
| **Detrás de Cloudflare** (dominio propio) | Dominio sin gestionar certificados | Proxy activo y modo SSL «Full»: acepta el autofirmado del origen. |

Hosting «solo estático» (Vercel/Netlify) **no sirve** para la API ni la base; dividir el stack agrega servicios sin ganancia para este proyecto.

## Notas
- Con el volumen vacío, el healthcheck de `db` usa TCP (`-h 127.0.0.1`): Postgres arranca antes un servidor temporal solo por socket y, sin eso, `migrar` fallaba con «Connection refused» en una máquina limpia.
- La API no se publica: solo `web` expone 80/443. `TRUST_PROXY=1` hace que el límite de intentos del login use la IP real.
- Subidas: hasta 100 MB (`client_max_body_size`), lectura 180 s (importación ArcMap).
- Para probar sin chocar con otro stack: `DB_PORT=5543 HTTP_PORT=8080 HTTPS_PORT=8443 docker compose -p prueba --profile full up -d --build`.

## Railway + Vercel (defensa)

Despliegue temporal sin servidor propio. La base y la API van en Railway; la web, en Vercel.

| Servicio | Dónde | Configuración |
|---|---|---|
| `db` | Railway, carpeta raíz `db` (usa `db/Dockerfile`) | Volumen en `/var/lib/postgresql/data`. Variables: `POSTGRES_DB=sig_uagrm`, `POSTGRES_USER=sig`, `POSTGRES_PASSWORD=${{ secret(32) }}`. El primer arranque aplica migraciones y carga el campus (`db/railway/999_migrar_y_cargar.sh`). Sin dominio público. |
| `api` | Railway, carpeta raíz `api` (usa `api/Dockerfile`) | Dominio público **`sig-uagrm-api.up.railway.app`** (lo usa `web/vercel.json`). Volumen en `/data/uploads` y `RAILWAY_RUN_UID=0`. Variables: `DATABASE_URL=postgresql://${{db.POSTGRES_USER}}:${{db.POSTGRES_PASSWORD}}@${{db.RAILWAY_PRIVATE_DOMAIN}}:5432/${{db.POSTGRES_DB}}`, `JWT_SECRET=${{ secret(48) }}`, `CORS_ORIGIN=https://<proyecto>.vercel.app`, `PORT=3000`, `TRUST_PROXY=2`, y para el primer admin `ADMIN_CORREO`, `ADMIN_NOMBRE`, `ADMIN_CLAVE` (≥ 10 caracteres; solo se usa si no hay usuarios). |
| web | Vercel, carpeta raíz `web` (Vite) | `web/vercel.json` reenvía `/api` y `/uploads` a la API: el navegador no sale del dominio de Vercel (sin CORS). |

Primer admin: lo crea la API al arrancar con `ADMIN_CORREO` / `ADMIN_NOMBRE` / `ADMIN_CLAVE` si la tabla `usuario` está vacía (sin consola). Después puedes borrar `ADMIN_CLAVE` de las variables.
Si el dominio de la API cambia, actualiza `web/vercel.json` y vuelve a desplegar la web.
Al terminar la defensa: borra el proyecto de Railway (con sus volúmenes) y el de Vercel.

## VPS de Cambadel (defensa, aislado)

`deploy/vps/`: proyecto Docker `sig` sin puertos publicados (no toca el Caddy ni el 80/443 de Cambadel), salida por túnel de Cloudflare (`https://….trycloudflare.com`) y topes de memoria (≈ 2 GB).

    git clone -b main https://github.com/Vansiii/Proyecto-SIG.git ~/sig && sh ~/sig/deploy/vps/instalar.sh

El instalador genera los secretos en el servidor (`deploy/vps/.env`, permisos 600), crea el admin inicial e imprime su clave y la URL.
Al terminar: `sh ~/sig/deploy/vps/desinstalar.sh` (pide escribir `sig`; borra solo el proyecto `sig`, sus imágenes base y la carpeta; nunca `prune`).
