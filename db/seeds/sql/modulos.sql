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
-- Los polígonos del KML (Google My Maps) son aproximados: se reemplazan por la huella del edificio de
-- OpenStreetMap, en dos pasos. 1) Por NÚMERO: si OSM rotula un edificio «Módulo N» (o «N y M», «N, M»), ese es
-- el módulo N, aunque el KML lo dibuje a 50 m (une las partes si OSM lo parte en dos). 2) Por CERCANÍA, solo para
-- los que siguen sin huella: edificio a ≤ 12 m del centro y con superficie parecida (×0,6–×1,6), que no lleve el
-- número de OTRO módulo nuestro (antes «Fac. Económicas» se quedaba con el edificio «Módulo 255»). Un edificio, un módulo.
CREATE TEMP TABLE ed ON COMMIT DROP AS
  SELECT f->'properties'->>'nombre' AS nombre, ST_MakeValid(ST_SetSRID(ST_GeomFromGeoJSON(f->>'geometry'), 4326)) AS g,
         ARRAY(SELECT x[1] FROM regexp_matches(coalesce(f->'properties'->>'nombre', ''), '\m(\d{3})\M', 'g') x) AS numeros
  FROM jsonb_array_elements(pg_read_file('/seeds/geojson/edificios_osm.geojson')::jsonb->'features') f;
CREATE TEMP TABLE num ON COMMIT DROP AS
  SELECT id_modulo, substring(codigo from '^(\d{3})') AS n FROM modulo WHERE codigo ~ '^\d{3}';
-- 1) por número (solo nombres que dicen «módulo», para no confundir con otros números). Los de sufijo (280 A/B)
--    no: OSM no los separa y los dos quedarían con el mismo contorno.
-- Si las partes de OSM no se tocan, la unión es MultiPolygon: queda la parte mayor (la columna es Polygon).
UPDATE modulo m SET geom = (SELECT d.geom FROM ST_Dump(x.g) d ORDER BY ST_Area(d.geom) DESC LIMIT 1)
FROM (SELECT num.id_modulo, ST_Union(ed.g) AS g
      FROM num JOIN ed ON num.n = ANY (ed.numeros) AND ed.nombre ~* 'm[oó]dulo'
      WHERE num.id_modulo IN (SELECT id_modulo FROM modulo WHERE codigo ~ '^\d{3}$')
      GROUP BY num.id_modulo) x
WHERE x.id_modulo = m.id_modulo;
-- 2) por cercanía, para los que el paso 1 no tocó
WITH tocados AS (
  SELECT DISTINCT num.id_modulo FROM num JOIN ed ON num.n = ANY (ed.numeros) AND ed.nombre ~* 'm[oó]dulo'
  WHERE num.id_modulo IN (SELECT id_modulo FROM modulo WHERE codigo ~ '^\d{3}$')),
libres AS (
  SELECT g FROM ed WHERE NOT (numeros && ARRAY(SELECT n FROM num))),
par AS (
  SELECT m.id_modulo, e.g, ST_Distance(ST_Centroid(m.geom)::geography, ST_Centroid(e.g)::geography) AS d
  FROM modulo m JOIN libres e ON ST_DWithin(ST_Centroid(m.geom)::geography, ST_Centroid(e.g)::geography, 12)
  WHERE m.id_modulo NOT IN (SELECT id_modulo FROM tocados)
    AND ST_Area(e.g::geography) BETWEEN 0.6 * ST_Area(m.geom::geography) AND 1.6 * ST_Area(m.geom::geography)),
uno AS (SELECT DISTINCT ON (id_modulo) * FROM par ORDER BY id_modulo, d),
unico AS (SELECT DISTINCT ON (ST_AsBinary(g)) * FROM uno ORDER BY ST_AsBinary(g), d)
UPDATE modulo m SET geom = unico.g FROM unico WHERE unico.id_modulo = m.id_modulo AND GeometryType(unico.g) = 'POLYGON';
COMMIT;
