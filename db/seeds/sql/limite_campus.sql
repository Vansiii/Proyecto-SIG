BEGIN;
DELETE FROM limite_campus;
INSERT INTO limite_campus (nombre, geom)
SELECT f->'properties'->>'nombre', ST_SetSRID(ST_GeomFromGeoJSON(f->>'geometry'), 4326)
FROM jsonb_array_elements(pg_read_file('/seeds/geojson/limite_campus.geojson')::jsonb->'features') f;
COMMIT;
