#!/bin/sh
# Si no hay certificado en /etc/nginx/certs (volumen), genera uno autofirmado para la defensa o pruebas.
# Para producción real, montar fullchain.pem y privkey.pem (Let's Encrypt) en ese volumen.
set -e
mkdir -p /etc/nginx/certs
if [ ! -f /etc/nginx/certs/fullchain.pem ] || [ ! -f /etc/nginx/certs/privkey.pem ]; then
  echo "certificado: generando uno autofirmado para ${SERVER_NAME}"
  openssl req -x509 -nodes -newkey rsa:2048 -days 365 \
    -keyout /etc/nginx/certs/privkey.pem -out /etc/nginx/certs/fullchain.pem \
    -subj "/CN=${SERVER_NAME}" -addext "subjectAltName=DNS:${SERVER_NAME},DNS:localhost,IP:127.0.0.1"
fi
