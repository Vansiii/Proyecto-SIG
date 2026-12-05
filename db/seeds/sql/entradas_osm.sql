-- T-088: entradas del campus (D7: sin órgano) tomadas de OpenStreetMap como BORRADOR para que el equipo
-- las confirme, corrija o borre en /admin/senderos. Puertas a < 20 m agrupadas en un acceso; las de afuera del
-- límite, movidas 1 m hacia adentro (D6). © OpenStreetMap contributors (ODbL).
-- Solo agrega: no toca puntos existentes ni repite una entrada a ≤ 5 m de otra (se puede correr varias veces).
BEGIN;
INSERT INTO punto_interes (tipo, nombre, geom)
SELECT 'entrada', f->'properties'->>'nombre', p.geom
FROM jsonb_array_elements(pg_read_file('/seeds/geojson/entradas_osm.geojson')::jsonb->'features') f
CROSS JOIN LATERAL (SELECT ST_SetSRID(ST_GeomFromGeoJSON(f->>'geometry'), 4326) geom) p
WHERE NOT EXISTS (SELECT 1 FROM punto_interes e WHERE e.tipo = 'entrada'
  AND ST_DWithin(e.geom::geography, p.geom::geography, 5));
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM punto_interes p WHERE p.tipo = 'entrada' AND p.id_organo IS NULL
    AND NOT ST_Within(p.geom, (SELECT ST_Union(geom) FROM limite_campus)))
  THEN RAISE EXCEPTION 'Hay entradas fuera del límite del campus'; END IF;
END $$;
COMMIT;
