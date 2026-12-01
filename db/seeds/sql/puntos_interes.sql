BEGIN;
DELETE FROM punto_interes;
INSERT INTO punto_interes (id_organo, tipo, nombre, geom)
SELECT o.id_organo, f->'properties'->>'tipo', f->'properties'->>'nombre',
       ST_SetSRID(ST_GeomFromGeoJSON(f->>'geometry'), 4326)
FROM jsonb_array_elements(pg_read_file('/seeds/geojson/puntos_interes.geojson')::jsonb->'features') f
LEFT JOIN organo_especial o ON o.nombre = f->'properties'->>'organo';
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM limite_campus) AND EXISTS (
    SELECT 1 FROM punto_interes p WHERE NOT ST_Within(p.geom, (SELECT ST_Union(geom) FROM limite_campus)))
  THEN RAISE EXCEPTION 'Hay puntos fuera del límite del campus'; END IF;
END $$;
COMMIT;
