-- T-085: las 18 facultades de la UAGRM (lista del docente) y la ubicación de las sedes provinciales.
-- Idempotente. Requiere 006. Aplicar sobre una BD existente:
--   docker compose exec -T db psql -U sig -d sig_uagrm -v ON_ERROR_STOP=1 < db/migrations/007_sedes.sql
-- Solo la ubicación (punto) de cada facultad integral: su infraestructura queda fuera de alcance.
-- Coordenadas de OpenStreetMap (amenity=university, consulta 2026-12-04). Sin dato en OSM → NULL: no se dibuja.
ALTER TABLE facultad ADD COLUMN IF NOT EXISTS municipio VARCHAR(60);
ALTER TABLE facultad ADD COLUMN IF NOT EXISTS ubicacion GEOMETRY(Point, 4326);
CREATE INDEX IF NOT EXISTS facultad_ubicacion_gix ON facultad USING GIST (ubicacion);

-- Las siglas FCSH, FCJ, FCEE, FCP y FCV ya las usa modulo.sigla_facultad: se conservan y se corrige el nombre.
INSERT INTO facultad (sigla, nombre, municipio, ubicacion) VALUES
  ('FICH',  'Facultad Integral del Chaco', 'Camiri', ST_SetSRID(ST_MakePoint(-63.52779, -20.03283), 4326)),
  ('FINOR', 'Facultad Integral del Norte', 'Montero', ST_SetSRID(ST_MakePoint(-63.26879, -17.33848), 4326)),
  ('FCP',   'Facultad de Ciencias Contables, Auditoría, Sistemas de Control de Gestión y Finanzas', 'Santa Cruz de la Sierra', NULL),
  ('FCHDA', 'Facultad de Ciencias del Hábitat, Diseño y Arte', 'Santa Cruz de la Sierra', NULL),
  ('FHUM',  'Facultad de Humanidades', 'Santa Cruz de la Sierra', NULL),
  ('FCSH',  'Facultad de Ciencias de la Salud Humana', 'Santa Cruz de la Sierra', NULL),
  ('FCJ',   'Facultad de Ciencias Jurídicas, Políticas, Sociales y Relaciones Internacionales', 'Santa Cruz de la Sierra', NULL),
  ('FCEE',  'Facultad de Ciencias Económicas y Empresariales', 'Santa Cruz de la Sierra', NULL),
  ('FCV',   'Facultad de Ciencias Veterinarias', 'Santa Cruz de la Sierra', NULL),
  ('FCA',   'Facultad de Ciencias Agrícolas', 'Santa Cruz de la Sierra', NULL),
  ('FCET',  'Facultad de Ciencias Exactas y Tecnología', 'Santa Cruz de la Sierra', NULL),
  ('FPOL',  'Facultad Politécnica', 'Santa Cruz de la Sierra', NULL),
  ('FINI',  'Facultad Integral de Ichilo', 'Yapacaní', ST_SetSRID(ST_MakePoint(-63.87865, -17.39683), 4326)),
  ('FICHI', 'Facultad Integral Chiquitana', 'San Ignacio de Velasco', NULL),
  ('FCFB',  'Facultad de Ciencias Farmacéuticas y Bioquímicas', 'Santa Cruz de la Sierra', NULL),
  ('FICCT', 'Facultad de Ingeniería en Ciencias de la Computación y Telecomunicaciones', 'Santa Cruz de la Sierra', NULL),
  ('FIVC',  'Facultad Integral de los Valles Cruceños', 'Vallegrande', ST_SetSRID(ST_MakePoint(-64.10054, -18.48704), 4326)),
  ('FINE',  'Facultad Integral del Nor-Este', 'San Julián', NULL)
ON CONFLICT (sigla) DO UPDATE SET nombre = EXCLUDED.nombre, municipio = EXCLUDED.municipio,
  ubicacion = COALESCE(facultad.ubicacion, EXCLUDED.ubicacion);
