-- T-085: 18 facultades; las sedes con ubicación caen en el departamento de Santa Cruz; 007 es idempotente.
-- docker compose exec -T db psql -U sig -d sig_uagrm -v ON_ERROR_STOP=1 < db/tests/sedes.sql
BEGIN;
DO $$
BEGIN
  ASSERT (SELECT count(*) FROM facultad) = 18, 'las 18 facultades de la lista del docente';
  ASSERT (SELECT count(*) FROM facultad WHERE ubicacion IS NOT NULL) >= 4, 'sedes de OSM cargadas';
  ASSERT NOT EXISTS (SELECT 1 FROM facultad WHERE ubicacion IS NOT NULL
    AND NOT ST_Within(ubicacion, ST_MakeEnvelope(-64.9, -20.6, -57.4, -13.4, 4326))), 'fuera del departamento';
  ASSERT (SELECT ST_SRID(ubicacion) FROM facultad WHERE sigla = 'FINOR') = 4326, 'SRID 4326';
  ASSERT (SELECT nombre FROM facultad WHERE sigla = 'FCP') LIKE 'Facultad de Ciencias Contables%', 'nombre corregido';
END $$;
ROLLBACK;
