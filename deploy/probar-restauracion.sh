#!/bin/sh
# T-062 S2: restaura el respaldo más reciente en una BD vacía y compara los conteos con la BD de origen.
# Uso (en el servidor, con el compose arriba):  docker compose --profile full run --rm --entrypoint sh backup /probar-restauracion.sh
set -eu
DESTINO=${DESTINO:-/backups}
ultimo=$(ls -1 "$DESTINO"/sig_uagrm-*.dump 2>/dev/null | sort | tail -1)
[ -n "$ultimo" ] || { echo "no hay respaldos en $DESTINO" >&2; exit 1; }
TABLAS="organo_especial ambiente punto_interes sendero limite_campus usuario capa_externa entidad_externa"
prueba="restauracion_prueba"
psql -d postgres -qc "DROP DATABASE IF EXISTS $prueba" -c "CREATE DATABASE $prueba"
pg_restore -d "$prueba" --no-owner "$ultimo" 2>&1 | grep -v "already exists" || true
fallo=0
for t in $TABLAS; do
  a=$(psql -d "$PGDATABASE" -Atc "SELECT count(*) FROM $t")
  b=$(psql -d "$prueba" -Atc "SELECT count(*) FROM $t")
  [ "$a" = "$b" ] && echo "OK    $t: $a" || { echo "DIFF  $t: origen $a, restaurada $b"; fallo=1; }
done
psql -d postgres -qc "DROP DATABASE $prueba"
[ "$fallo" = 0 ] && echo "restauración verificada: $ultimo" || { echo "la restauración NO coincide" >&2; exit 1; }
