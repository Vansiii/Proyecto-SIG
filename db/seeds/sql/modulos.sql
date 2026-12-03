-- Carga idempotente de los módulos desde modulos.geojson; tipo, código y facultad se deducen del nombre
-- (mismas reglas que construir_uagrm_gdb.py). Requiere la migración 006.
BEGIN;
DELETE FROM modulo;
INSERT INTO modulo (codigo, nombre, tipo, sigla_facultad, geom)
SELECT
  upper(regexp_replace(substring(n from '^modulo (\d+\s*[a-z]?)$'), '\s', '', 'g')),
  initcap(regexp_replace(f->'properties'->>'nombre', '^Fac\. ', 'Facultad ')),
  CASE WHEN n LIKE '%servicios%' THEN 'Servicios'
       WHEN n LIKE 'modulo%' THEN 'Aulas'
       WHEN n LIKE 'fac%' OR n LIKE 'ciencias%' THEN 'Facultad'
       WHEN n LIKE '%biblioteca%' THEN 'Biblioteca'
       WHEN n LIKE '%estadio%' THEN 'Deportivo'
       WHEN n LIKE '%curichi%' THEN 'Area verde'
       ELSE 'Otro' END,
  CASE WHEN n LIKE '%salud%' THEN 'FCSH' WHEN n LIKE '%juridicas%' THEN 'FCJ'
       WHEN n LIKE '%economicas%' THEN 'FCEE' WHEN n LIKE '%contaduria%' THEN 'FCP'
       WHEN n LIKE '%veterinaria%' THEN 'FCV' END,
  ST_SetSRID(ST_MakeValid(ST_GeomFromGeoJSON(f->>'geometry')), 4326)
FROM jsonb_array_elements(pg_read_file('/seeds/geojson/modulos.geojson')::jsonb->'features') f,
     LATERAL (SELECT lower(translate(f->'properties'->>'nombre', 'áéíóúÁÉÍÓÚ', 'aeiouaeiou')) AS n) x;
-- initcap deja los artículos en mayúscula
UPDATE modulo SET nombre = replace(replace(replace(replace(nombre, ' De ', ' de '), ' La ', ' la '), ' Del ', ' del '), ' Y ', ' y ');
UPDATE modulo SET nombre = replace(replace(replace(replace(replace(nombre,
  'Modulo', 'Módulo'), 'Juridicas', 'Jurídicas'), 'Economicas', 'Económicas'), 'Contaduria', 'Contaduría'), 'Publica', 'Pública');
-- Los polígonos del KML (Google My Maps) son aproximados: cuando un edificio de OpenStreetMap queda a ≤ 12 m
-- del centro y con superficie parecida (×0,6–×1,6), el módulo toma su contorno real. Cada edificio sirve a un solo módulo.
WITH ed AS (
  SELECT ST_SetSRID(ST_GeomFromGeoJSON(f->>'geometry'), 4326) AS g
  FROM jsonb_array_elements(pg_read_file('/seeds/geojson/edificios_osm.geojson')::jsonb->'features') f),
par AS (
  SELECT m.id_modulo, e.g, ST_Distance(ST_Centroid(m.geom)::geography, ST_Centroid(e.g)::geography) AS d
  FROM modulo m JOIN ed e ON ST_DWithin(ST_Centroid(m.geom)::geography, ST_Centroid(e.g)::geography, 12)
  WHERE ST_Area(e.g::geography) BETWEEN 0.6 * ST_Area(m.geom::geography) AND 1.6 * ST_Area(m.geom::geography)),
uno AS (SELECT DISTINCT ON (id_modulo) * FROM par ORDER BY id_modulo, d),
unico AS (SELECT DISTINCT ON (ST_AsBinary(g)) * FROM uno ORDER BY ST_AsBinary(g), d)
UPDATE modulo m SET geom = ST_MakeValid(unico.g) FROM unico WHERE unico.id_modulo = m.id_modulo AND GeometryType(ST_MakeValid(unico.g)) = 'POLYGON';
COMMIT;
