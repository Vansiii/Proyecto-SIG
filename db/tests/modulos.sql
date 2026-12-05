-- Tras `sh db/seeds/cargar.sh`: cada «Módulo NNN» está sobre el edificio que OSM rotula con su número
-- (antes el ajuste por cercanía daba «Módulo 255» a Fac. Económicas y dejaba el 255 a 53 m).
-- docker compose exec -T db psql -U sig -d sig_uagrm -v ON_ERROR_STOP=1 < db/tests/modulos.sql
CREATE TEMP TABLE ed AS
  SELECT f->'properties'->>'nombre' AS nombre, ST_MakeValid(ST_SetSRID(ST_GeomFromGeoJSON(f->>'geometry'), 4326)) AS g
  FROM jsonb_array_elements(pg_read_file('/seeds/geojson/edificios_osm.geojson')::jsonb->'features') f;
DO $$
DECLARE lejos text;
BEGIN
  ASSERT (SELECT count(*) FROM modulo) = 38, 'esperaba 38 módulos';
  -- módulos de código exacto NNN con un edificio OSM «Módulo …NNN…»: alguno de esos edificios debe contenerlo
  SELECT string_agg(m.nombre, ', ') INTO lejos
  FROM modulo m
  WHERE m.codigo ~ '^\d{3}$'
    AND EXISTS (SELECT 1 FROM ed WHERE ed.nombre ~* ('m[oó]dulo.*\m' || m.codigo || '\M'))
    AND NOT EXISTS (SELECT 1 FROM ed WHERE ed.nombre ~* ('m[oó]dulo.*\m' || m.codigo || '\M')
                    AND ST_Area(ST_Intersection(ed.g, m.geom)::geography) > 0.9 * ST_Area(m.geom::geography));
  ASSERT lejos IS NULL, 'módulos fuera de su edificio OSM: ' || lejos;
  -- Ojo (equipo): «Facultad de Ciencias Económicas» del KML cae sobre el edificio OSM «Módulo 255»;
  -- puede ser el mismo edificio. No se afirma nada aquí hasta confirmarlo.
  RAISE NOTICE 'modulos OK';
END $$;
