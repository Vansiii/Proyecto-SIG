#!/bin/sh
# T-062 S1: respaldo de la BD (pg_dump -Fc) y de las fotos, con retención. Variables PG* del entorno.
#   respaldo.sh ahora        un respaldo ya y termina
#   respaldo.sh programado   uno al arrancar y luego cada día a las HORA (por defecto 03:00, hora del contenedor)
set -eu
DESTINO=${DESTINO:-/backups}
UPLOADS=${UPLOADS:-/data/uploads}
RETENCION_DIAS=${RETENCION_DIAS:-14}
HORA=${HORA:-03:00}

respaldar() {
  dia=$(date +%Y-%m-%d)
  mkdir -p "$DESTINO"
  # Se escribe a .tmp y se renombra: un corte a medias nunca deja un .dump que parezca bueno.
  pg_dump -Fc -f "$DESTINO/sig_uagrm-$dia.dump.tmp" && mv "$DESTINO/sig_uagrm-$dia.dump.tmp" "$DESTINO/sig_uagrm-$dia.dump"
  if [ -d "$UPLOADS" ]; then
    tar -czf "$DESTINO/uploads-$dia.tar.gz.tmp" -C "$UPLOADS" . && mv "$DESTINO/uploads-$dia.tar.gz.tmp" "$DESTINO/uploads-$dia.tar.gz"
  fi
  find "$DESTINO" -maxdepth 1 \( -name 'sig_uagrm-*.dump' -o -name 'uploads-*.tar.gz' \) -mtime +"$RETENCION_DIAS" -delete
  echo "respaldo listo: sig_uagrm-$dia.dump"
}

case "${1:-ahora}" in
  ahora) respaldar ;;
  programado)
    respaldar
    while true; do
      ahora=$(date +%s)
      proximo=$(date -d "$HORA" +%s 2>/dev/null || date -d "today $HORA" +%s)
      [ "$proximo" -le "$ahora" ] && proximo=$((proximo + 86400))
      sleep $((proximo - ahora))
      respaldar || echo "respaldo FALLÓ" >&2
    done ;;
  *) echo "uso: respaldo.sh ahora|programado" >&2; exit 2 ;;
esac
