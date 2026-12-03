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

## 4. Crear el administrador
```bash
docker compose --profile full run --rm api node scripts/crear-admin.js --correo x@uagrm.edu.bo --nombre "Nombre Apellido"
```
La contraseña (≥ 10 caracteres) se pide por stdin.

## 5. Respaldos (T-062)
- Automático: `backup` hace `pg_dump -Fc` y un `.tar.gz` de las fotos a diario a las 03:00 en `./backups/` y borra los de más de `RETENCION_DIAS`.
- Manual: `docker compose --profile full exec backup sh /respaldo.sh ahora`
- **Probar la restauración** (restaura el último respaldo en una BD temporal y compara los conteos de 8 tablas):
  `docker compose --profile full exec backup sh /probar-restauracion.sh`
- Restaurar de verdad: `pg_restore -d sig_uagrm --clean --if-exists --no-owner backups/sig_uagrm-AAAA-MM-DD.dump`
- Copie `./backups` fuera del servidor periódicamente.

## 6. Actualizar
`git pull && docker compose --profile full up -d --build` (las migraciones son idempotentes y se reaplican solas).

## Notas
- La API no se publica: solo `web` expone 80/443. `TRUST_PROXY=1` hace que el límite de intentos del login use la IP real.
- Subidas: hasta 100 MB (`client_max_body_size`), lectura 180 s (importación ArcMap).
- Para probar sin chocar con otro stack: `DB_PORT=5543 HTTP_PORT=8080 HTTPS_PORT=8443 docker compose -p prueba --profile full up -d --build`.
