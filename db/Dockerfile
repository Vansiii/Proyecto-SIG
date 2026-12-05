# Solo para Railway (despliegue de la defensa): Railway no monta carpetas, así que la imagen trae
# el esquema, las migraciones y los GeoJSON del campus. El compose local sigue usando la imagen base.
FROM pgrouting/pgrouting:16-3.4-3.6.1
# El volumen de Railway trae lost+found en su raíz: los datos van en una subcarpeta.
ENV PGDATA=/var/lib/postgresql/data/pgdata
COPY init/ /docker-entrypoint-initdb.d/
COPY migrations/ /migraciones/
COPY seeds/ /seeds/
COPY railway/999_migrar_y_cargar.sh /docker-entrypoint-initdb.d/
