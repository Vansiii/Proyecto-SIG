#!/bin/sh
# Carga idempotente de los GeoJSON digitalizados (EPSG:4326) a PostGIS. T-005.
# Cada archivo es opcional: si no existe se omite. REEMPLAZA el contenido de su tabla
# (es una carga inicial; no usar después de editar datos desde el panel de administración).
#   db/seeds/geojson/limite_campus.geojson   Polygon       props: nombre
#   db/seeds/geojson/puntos_interes.geojson  Point         props: tipo, nombre?, organo? (nombre del órgano; vacío = del campus, D7)
#   db/seeds/geojson/senderos.geojson        LineString    props: nombre?, tipo_via?
#   db/seeds/geojson/entradas_osm.geojson    Point         entradas de OSM por confirmar (T-088). Solo AGREGA, no reemplaza
set -e
cd "$(dirname "$0")/../.."
[ -f .env ] && . ./.env
for f in limite_campus puntos_interes senderos modulos entradas_osm; do
  if [ -f "db/seeds/geojson/$f.geojson" ]; then
    echo "cargando $f"
    docker compose exec -T db psql -q -U "${POSTGRES_USER:-sig}" -d "${POSTGRES_DB:-sig_uagrm}" -v ON_ERROR_STOP=1 < "db/seeds/sql/$f.sql"
  else
    echo "omitido: $f.geojson no existe"
  fi
done
