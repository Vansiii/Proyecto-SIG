-- T-070 (CU-12, D15): capas de otros grupos importadas desde ArcMap, separadas de las tablas propias.
-- Idempotente. Aplicar sobre una BD existente:
--   docker compose exec -T db psql -U sig -d sig_uagrm -v ON_ERROR_STOP=1 < db/migrations/004_capas_externas.sql
CREATE TABLE IF NOT EXISTS capa_externa (
  id_capa SERIAL PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  grupo_origen VARCHAR(120),
  descripcion TEXT,
  formato_origen VARCHAR(20) NOT NULL
    CHECK (formato_origen IN ('filegdb', 'shapefile', 'mpk', 'lpk', 'kml', 'geojson', 'csv')),
  archivo_origen VARCHAR(255),
  capa_origen VARCHAR(120),
  srid_origen INTEGER,
  tipo_geometria VARCHAR(20) NOT NULL,
  campos JSONB NOT NULL DEFAULT '[]',
  campo_etiqueta VARCHAR(60),
  estilo JSONB NOT NULL DEFAULT '{}',
  visible_publico BOOLEAN NOT NULL DEFAULT FALSE,
  total_entidades INTEGER NOT NULL DEFAULT 0 CHECK (total_entidades >= 0),
  importado_por INTEGER REFERENCES usuario(id_usuario) ON DELETE SET NULL,
  importado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS entidad_externa (
  id_entidad BIGSERIAL PRIMARY KEY,
  id_capa INTEGER NOT NULL REFERENCES capa_externa(id_capa) ON DELETE CASCADE,
  geom GEOMETRY(Geometry, 4326) NOT NULL,
  propiedades JSONB NOT NULL DEFAULT '{}'
);

CREATE INDEX IF NOT EXISTS entidad_externa_geom_gix ON entidad_externa USING GIST (geom);
CREATE INDEX IF NOT EXISTS entidad_externa_id_capa_idx ON entidad_externa (id_capa);
