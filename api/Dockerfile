# GDAL >= 3.8 (D13) + Node 20 + p7zip para CU-12/CU-13
FROM ghcr.io/osgeo/gdal:ubuntu-small-3.9.3
COPY --from=node:20-bookworm-slim /usr/local /usr/local
RUN apt-get update && apt-get install -y --no-install-recommends p7zip-full \
    && rm -rf /var/lib/apt/lists/*
# T-070 (D28): 7zip-bin usa el 7za del sistema (p7zip de la distro, con parches) en vez del que trae el paquete
ENV USE_SYSTEM_7ZA=true
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY src ./src
COPY scripts ./scripts
# logo del PDF de la tabla de infraestructura (T-051)
COPY assets ./assets
# T-061: carpeta de fotos subidas; el volumen nombrado hereda este dueño en el primer montaje
RUN mkdir -p /data/uploads && chown ubuntu:ubuntu /data/uploads
ENV UPLOADS_DIR=/data/uploads
EXPOSE 3000
USER ubuntu
CMD ["node", "src/server.js"]
