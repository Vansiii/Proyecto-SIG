-- T-040 (CU-11): conexión de extremos, reconstrucción de la topología y componentes de la red.
-- Idempotente. Aplicar sobre una BD existente:
--   docker compose exec -T db psql -U sig -d sig_uagrm -v ON_ERROR_STOP=1 < db/migrations/002_red_senderos.sql
-- Tolerancia de conexión: 1 m (STEERING). pgr_createTopology usa 0.00001° (≈ 1,06–1,1 m en Santa Cruz).

-- Si un extremo del sendero cae a ≤ 1 m del interior de otro tramo (unión en T), ese tramo se parte en el
-- punto de contacto y el extremo se pega al corte: pgr_createTopology solo une extremos con extremos.
-- ponytail: solo mira los extremos del sendero escrito; un extremo ajeno que caiga en su interior no lo parte.
CREATE OR REPLACE FUNCTION fn_conectar_sendero(p_id int) RETURNS void AS $$
DECLARE
  ext geometry; y record; f float8; corte geometry;
BEGIN
  FOR ext IN SELECT ST_StartPoint(geom) FROM sendero WHERE id_sendero = p_id
             UNION ALL SELECT ST_EndPoint(geom) FROM sendero WHERE id_sendero = p_id LOOP
    -- Ya toca un nodo: la topología lo une sola.
    CONTINUE WHEN EXISTS (SELECT 1 FROM sendero o WHERE o.id_sendero <> p_id
      AND (ST_DWithin(ST_StartPoint(o.geom)::geography, ext::geography, 1)
           OR ST_DWithin(ST_EndPoint(o.geom)::geography, ext::geography, 1)));
    SELECT o.id_sendero, o.nombre, o.tipo_via, o.geom INTO y FROM sendero o
      WHERE o.id_sendero <> p_id AND ST_DWithin(o.geom::geography, ext::geography, 1)
      ORDER BY o.geom <-> ext LIMIT 1;
    CONTINUE WHEN NOT FOUND;
    f := ST_LineLocatePoint(y.geom, ext);
    CONTINUE WHEN f <= 0 OR f >= 1;
    corte := ST_LineInterpolatePoint(y.geom, f);
    UPDATE sendero SET geom = ST_LineSubstring(y.geom, 0, f) WHERE id_sendero = y.id_sendero;
    INSERT INTO sendero (nombre, tipo_via, geom) VALUES (y.nombre, y.tipo_via, ST_LineSubstring(y.geom, f, 1));
    UPDATE sendero SET geom = CASE WHEN ST_Equals(ST_StartPoint(geom), ext)
                                   THEN ST_SetPoint(geom, 0, corte)
                                   ELSE ST_SetPoint(geom, ST_NPoints(geom) - 1, corte) END
      WHERE id_sendero = p_id;
  END LOOP;
END $$ LANGUAGE plpgsql;

-- Reconstruye source/target de toda la red (D19: pgr_createTopology fijada a pgRouting 3.6).
-- ponytail: reconstruye la red entera en cada escritura; basta para los cientos de tramos del campus.
CREATE OR REPLACE FUNCTION fn_reconstruir_red() RETURNS void AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM sendero) AND
     pgr_createTopology('sendero', 0.00001, 'geom', 'id_sendero', 'source', 'target', clean := true) <> 'OK'
  THEN RAISE EXCEPTION 'pgr_createTopology no pudo reconstruir la red'; END IF;
END $$ LANGUAGE plpgsql;

-- Componente conexo de cada tramo; el principal es el de mayor longitud. Un tramo fuera del principal está
-- aislado: las rutas (CU-09) no lo alcanzan desde el resto del campus (CU-11 A1).
CREATE OR REPLACE FUNCTION fn_componentes_red()
RETURNS TABLE (id_sendero int, componente bigint, principal boolean) AS $$
  WITH c AS (
    SELECT node, component FROM pgr_connectedComponents(
      'SELECT id_sendero AS id, source, target, costo AS cost, costo_inverso AS reverse_cost
       FROM sendero WHERE source IS NOT NULL AND target IS NOT NULL')),
  e AS (SELECT s.id_sendero, c.component, s.longitud_m FROM sendero s JOIN c ON c.node = s.source),
  p AS (SELECT component FROM e GROUP BY component ORDER BY sum(longitud_m) DESC, component LIMIT 1)
  SELECT e.id_sendero, e.component, e.component = (SELECT component FROM p) FROM e
$$ LANGUAGE sql STABLE;
