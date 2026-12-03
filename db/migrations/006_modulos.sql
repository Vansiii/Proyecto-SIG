-- Módulos (edificios) de la Ciudad Universitaria y facultades. Fuente: UAGRM.gdb (Campus/Modulo, Facultad) y KML.
-- Idempotente. Aplicar sobre una BD existente:
--   docker compose exec -T db psql -U sig -d sig_uagrm -v ON_ERROR_STOP=1 < db/migrations/006_modulos.sql
-- Los campos que la gdb deja «Sin dato» (pisos, aulas, laboratorios, baños, estado, decano) quedan NULL: no se inventan.
CREATE TABLE IF NOT EXISTS facultad (
  sigla VARCHAR(10) PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  decano VARCHAR(100),
  telefono VARCHAR(30)
);
INSERT INTO facultad (sigla, nombre) VALUES
  ('FCSH', 'Facultad de Ciencias de la Salud Humana'),
  ('FCJ',  'Facultad de Ciencias Jurídicas, Políticas y Sociales'),
  ('FCEE', 'Facultad de Ciencias Económicas y Empresariales'),
  ('FCP',  'Facultad de Contaduría Pública y Ciencias Financieras'),
  ('FCV',  'Facultad de Ciencias Veterinarias')
ON CONFLICT (sigla) DO NOTHING;

CREATE TABLE IF NOT EXISTS modulo (
  id_modulo SERIAL PRIMARY KEY,
  codigo VARCHAR(10),
  nombre VARCHAR(100) NOT NULL UNIQUE,
  tipo VARCHAR(20) NOT NULL DEFAULT 'Otro',
  sigla_facultad VARCHAR(10) REFERENCES facultad(sigla) ON DELETE SET NULL,
  pisos SMALLINT, aulas SMALLINT, laboratorios SMALLINT, banos SMALLINT,
  estado VARCHAR(20),
  geom GEOMETRY(Polygon, 4326) NOT NULL,
  area_m2 NUMERIC(10,2), perimetro_m NUMERIC(10,2),
  CONSTRAINT modulo_tipo_check CHECK (tipo IN ('Aulas','Facultad','Biblioteca','Servicios','Deportivo','Area verde','Otro'))
);
CREATE INDEX IF NOT EXISTS modulo_geom_gix ON modulo USING GIST (geom);

CREATE OR REPLACE FUNCTION fn_modulo_medidas() RETURNS trigger AS $$
BEGIN
  NEW.area_m2 := round(ST_Area(NEW.geom::geography)::numeric, 2);
  NEW.perimetro_m := round(ST_Perimeter(NEW.geom::geography)::numeric, 2);
  RETURN NEW;
END $$ LANGUAGE plpgsql;
DROP TRIGGER IF EXISTS trg_modulo_medidas ON modulo;
CREATE TRIGGER trg_modulo_medidas BEFORE INSERT OR UPDATE OF geom ON modulo
  FOR EACH ROW EXECUTE FUNCTION fn_modulo_medidas();
