-- T-041 (CU-09): ruta a pie más corta por la red de senderos (Dijkstra) y puntos de seguridad cercanos.
-- Idempotente. Aplicar sobre una BD existente:
--   docker compose exec -T db psql -U sig -d sig_uagrm -v ON_ERROR_STOP=1 < db/migrations/005_ruta_corta.sql
-- Sin filas = no hay camino entre los nodos más cercanos (A2). La línea resultante empieza en p_origen y
-- termina en p_destino: el primer y el último tramo son el acceso en línea recta hasta la red (acceso_*_m).
-- plpgsql y no sql: `sendero_vertices_pgr` solo existe tras la primera topología; una función sql la validaría
-- al crearla y fallaría en una BD recién creada.
-- Origen y destino se pegan al nodo más cercano de la componente PRINCIPAL de la red (fn_componentes_red): así un
-- tramo suelto o aislado (CU-11 A1) nunca deja a un órgano «sin camino». Si ambos caen en el mismo nodo, la ruta
-- es la línea recta entre ambos (sin tramos).
CREATE OR REPLACE FUNCTION fn_ruta_corta(p_origen geometry, p_destino geometry, p_seguridad_m float8 DEFAULT 30)
RETURNS TABLE (linea geometry, distancia_m float8, tramos jsonb, seguridad jsonb,
               acceso_origen_m float8, acceso_destino_m float8) AS $$
BEGIN
  -- BD recién creada y sin senderos: aún no hay topología (A2: sin camino, no un error).
  IF to_regclass('sendero_vertices_pgr') IS NULL THEN RETURN; END IF;
  RETURN QUERY
  WITH v AS (
    SELECT DISTINCT n.id, n.the_geom FROM sendero_vertices_pgr n
    JOIN sendero s ON n.id IN (s.source, s.target)
    JOIN fn_componentes_red() c ON c.id_sendero = s.id_sendero AND c.principal),
  a AS (SELECT id, the_geom FROM v ORDER BY the_geom <-> p_origen LIMIT 1),
  b AS (SELECT id, the_geom FROM v ORDER BY the_geom <-> p_destino LIMIT 1),
  r AS (
    -- `node` es el nodo de partida de cada arista en el orden del camino: si es el source se recorre tal cual.
    SELECT d.seq, s.nombre, s.tipo_via,
           CASE WHEN d.node = s.source THEN s.geom ELSE ST_Reverse(s.geom) END AS g
    FROM a, b,
         pgr_dijkstra('SELECT id_sendero AS id, source, target, costo AS cost, costo_inverso AS reverse_cost
                       FROM sendero', a.id, b.id, directed := false) d
    JOIN sendero s ON s.id_sendero = d.edge
    WHERE d.edge <> -1),
  l AS (
    SELECT ST_RemoveRepeatedPoints(ST_MakeLine(CASE WHEN count(*) > 0
      THEN ARRAY[p_origen, ST_MakeLine(r.g ORDER BY r.seq), p_destino] ELSE ARRAY[p_origen, p_destino] END)) AS g,
      COALESCE(jsonb_agg(jsonb_build_object('nombre', r.nombre, 'tipoVia', r.tipo_via,
        'longitudM', ST_Length(r.g::geography),
        'coordenadas', ST_AsGeoJSON(r.g)::jsonb -> 'coordinates') ORDER BY r.seq), '[]'::jsonb) AS tramos
    FROM r
    HAVING count(*) > 0 OR (SELECT id FROM a) = (SELECT id FROM b))
  SELECT l.g, ST_Length(l.g::geography), l.tramos,
    COALESCE((SELECT jsonb_agg(jsonb_build_object('idPunto', p.id_punto, 'tipo', p.tipo, 'nombre', p.nombre,
                'distanciaM', round(ST_Distance(p.geom::geography, l.g::geography)::numeric, 1),
                'geom', ST_AsGeoJSON(p.geom)::jsonb) ORDER BY ST_LineLocatePoint(l.g, p.geom))
              FROM punto_interes p
              WHERE p.id_organo IS NULL AND p.tipo IN ('extintor', 'centro_medico')
                AND ST_DWithin(p.geom::geography, l.g::geography, p_seguridad_m)), '[]'::jsonb),
    ST_Distance(p_origen::geography, (SELECT the_geom FROM a)::geography),
    ST_Distance(p_destino::geography, (SELECT the_geom FROM b)::geography)
  FROM l;
END $$ LANGUAGE plpgsql STABLE;
