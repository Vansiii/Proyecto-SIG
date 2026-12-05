#!/bin/sh
# Primer arranque en Railway (volumen vacío): tras 001/002 aplica las migraciones y carga el campus,
# lo mismo que `migrar` + `sh db/seeds/cargar.sh` en local. Corre por socket, dentro de initdb.
set -e
p() { psql -q -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" "$@"; }
for f in /migraciones/*.sql; do echo "migración $f"; p -f "$f"; done
for f in limite_campus puntos_interes senderos modulos entradas_osm; do
  if [ -f "/seeds/geojson/$f.geojson" ]; then echo "cargando $f"; p -f "/seeds/sql/$f.sql"; fi
done
