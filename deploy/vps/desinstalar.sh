#!/bin/sh
# Borra TODO el SIG del VPS y nada más: solo el proyecto Docker `sig` (contenedores, red, volúmenes e
# imágenes propias), las dos imágenes base que Cambadel no usa y la carpeta del repo. Nunca `prune`.
set -e
cd "$(dirname "$0")"
RAIZ=$(cd ../.. && pwd)
[ -f "$RAIZ/deploy/vps/desinstalar.sh" ] && [ -d "$RAIZ/db/migrations" ] || { echo "No parece el repo del SIG: $RAIZ"; exit 1; }
echo "Se borrará:"
echo "  contenedores: $(docker ps -a --filter label=com.docker.compose.project=sig --format '{{.Names}}' | tr '\n' ' ')"
echo "  volúmenes:    $(docker volume ls -q --filter label=com.docker.compose.project=sig | tr '\n' ' ')"
echo "  carpeta:      $RAIZ"
printf "¿Continuar? escribe sig: "
read -r r
[ "$r" = sig ] || { echo "Cancelado."; exit 1; }
docker compose -p sig down --volumes --rmi all --remove-orphans
docker image rm pgrouting/pgrouting:16-3.4-3.6.1 ghcr.io/osgeo/gdal:ubuntu-small-3.9.3 2>/dev/null || true
cd / && rm -rf "$RAIZ"
echo "Listo: no queda nada del SIG. Cambadel sigue así:"
docker ps --filter label=com.docker.compose.project=cambadel --format '  {{.Names}}: {{.Status}}'
