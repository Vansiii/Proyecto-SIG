BEGIN;
DELETE FROM sendero;
INSERT INTO sendero (nombre, tipo_via, geom)
SELECT f->'properties'->>'nombre', COALESCE(f->'properties'->>'tipo_via', 'peatonal'),
       ST_SetSRID(ST_GeomFromGeoJSON(f->>'geometry'), 4326)
FROM jsonb_array_elements(pg_read_file('/seeds/geojson/senderos.geojson')::jsonb->'features') f;
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM limite_campus) AND EXISTS (
    SELECT 1 FROM sendero s WHERE NOT ST_Within(s.geom, (SELECT ST_Buffer(ST_Union(geom)::geography, 40)::geometry FROM limite_campus)))
  THEN RAISE EXCEPTION 'Hay senderos a más de 40 m del límite del campus'; END IF;
END $$;
SELECT pgr_createTopology('sendero', 0.00001, 'geom', 'id_sendero', 'source', 'target', clean := true);
COMMIT;
-- Senderos aislados (deben ser 0 o justificarse en el Log de T-005):
SELECT s.id_sendero FROM sendero s
WHERE NOT EXISTS (SELECT 1 FROM sendero o WHERE o.id_sendero <> s.id_sendero
  AND ST_DWithin(o.geom::geography, ST_StartPoint(s.geom)::geography, 1))
   OR NOT EXISTS (SELECT 1 FROM sendero o WHERE o.id_sendero <> s.id_sendero
  AND ST_DWithin(o.geom::geography, ST_EndPoint(s.geom)::geography, 1));
