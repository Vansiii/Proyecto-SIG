#!/bin/sh
# Instala el SIG en el VPS (proyecto Docker `sig`, aislado de Cambadel). En el VPS:
#   git clone -b main https://github.com/Vansiii/Proyecto-SIG.git ~/sig && sh ~/sig/deploy/vps/instalar.sh
# Opcional: ADMIN_CORREO=tu@uagrm.edu.bo ADMIN_NOMBRE="Tu Nombre" sh ~/sig/deploy/vps/instalar.sh
set -e
cd "$(dirname "$0")"
git -C ../.. pull -q --ff-only || true
if [ ! -f .env ]; then
  # Secretos generados aquí, en el servidor; quedan solo en deploy/vps/.env (permisos 600, fuera de git).
  umask 077
  clave=$(openssl rand -base64 15 | tr -d '/+=')
  cat > .env <<EOT
POSTGRES_DB=sig_uagrm
POSTGRES_USER=sig
POSTGRES_PASSWORD=$(openssl rand -hex 24)
JWT_SECRET=$(openssl rand -hex 32)
ADMIN_CORREO=${ADMIN_CORREO:-admin@uagrm.edu.bo}
ADMIN_NOMBRE=${ADMIN_NOMBRE:-Administrador SIG}
ADMIN_CLAVE=$clave
EOT
  echo "Admin inicial: ${ADMIN_CORREO:-admin@uagrm.edu.bo}  clave: $clave  (también en $(pwd)/.env)"
fi
docker compose up -d --build
echo "Esperando la URL del túnel…"
url=''
for _ in $(seq 1 40); do
  url=$(docker compose logs tunel 2>&1 | grep -o 'https://[a-z0-9-]*\.trycloudflare\.com' | tail -n1)
  [ -n "$url" ] && break
  sleep 3
done
docker compose ps
echo "SIG publicado en: ${url:-(aún sin URL: docker compose -f $(pwd)/docker-compose.yml logs tunel)}"
echo "La URL cambia si se reinicia el túnel. Borrar todo: sh $(pwd)/desinstalar.sh"
