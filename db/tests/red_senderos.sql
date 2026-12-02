-- T-040 (CU-11 S4, A1): reconstrucción de la red, unión en T y aislados. Transacción revertida.
BEGIN;
DELETE FROM sendero;

DO $$
DECLARE d float8; n int; a int; b int; idt int;
BEGIN
  -- Red vacía: reconstruir y pedir componentes no falla.
  PERFORM fn_reconstruir_red();
  ASSERT (SELECT count(*) FROM fn_componentes_red()) = 0, 'red vacía con componentes';

  -- Dos subredes: A-B-C (oeste) y D-E (este), separadas ~110 m.
  INSERT INTO sendero (geom) VALUES
    (ST_GeomFromText('LINESTRING(-63.1930 -17.7780,-63.1925 -17.7780)', 4326)),
    (ST_GeomFromText('LINESTRING(-63.1925 -17.7780,-63.1920 -17.7780)', 4326)),
    (ST_GeomFromText('LINESTRING(-63.1910 -17.7780,-63.1905 -17.7780)', 4326));
  PERFORM fn_reconstruir_red();
  SELECT id INTO a FROM sendero_vertices_pgr ORDER BY ST_X(the_geom) LIMIT 1;
  SELECT id INTO b FROM sendero_vertices_pgr ORDER BY ST_X(the_geom) DESC LIMIT 1;
  SELECT max(agg_cost) INTO d FROM pgr_dijkstra(
    'SELECT id_sendero AS id, source, target, costo AS cost, costo_inverso AS reverse_cost FROM sendero',
    a, b, directed := false);
  ASSERT d IS NULL, format('no debía haber camino entre subredes: %s', d);
  ASSERT (SELECT count(DISTINCT componente) FROM fn_componentes_red()) = 2, 'esperaba 2 componentes';
  SELECT count(*) INTO n FROM fn_componentes_red() WHERE NOT principal;
  ASSERT n = 1, format('esperaba 1 tramo aislado (el este, más corto), hay %s', n);

  -- S4: un tramo que une C con D (extremo a 0,5 m de D) hace que dijkstra encuentre el camino.
  INSERT INTO sendero (geom) VALUES
    (ST_GeomFromText('LINESTRING(-63.1920 -17.7780,-63.191005 -17.7780)', 4326)) RETURNING id_sendero INTO idt;
  PERFORM fn_conectar_sendero(idt);
  PERFORM fn_reconstruir_red();
  SELECT id INTO a FROM sendero_vertices_pgr ORDER BY ST_X(the_geom) LIMIT 1;
  SELECT id INTO b FROM sendero_vertices_pgr ORDER BY ST_X(the_geom) DESC LIMIT 1;
  SELECT max(agg_cost) INTO d FROM pgr_dijkstra(
    'SELECT id_sendero AS id, source, target, costo AS cost, costo_inverso AS reverse_cost FROM sendero',
    a, b, directed := false);
  ASSERT d > 250, format('esperaba camino de ~265 m tras unir las subredes: %s', d);
  ASSERT (SELECT count(*) FROM fn_componentes_red() WHERE NOT principal) = 0, 'quedaron aislados';

  -- Unión en T: un tramo que termina a ~0,5 m del medio de A-B parte A-B y queda conectado.
  SELECT count(*) INTO n FROM sendero;
  INSERT INTO sendero (nombre, geom) VALUES
    ('ramal', ST_GeomFromText('LINESTRING(-63.19275 -17.7770,-63.19275 -17.777995)', 4326))
    RETURNING id_sendero INTO idt;
  PERFORM fn_conectar_sendero(idt);
  PERFORM fn_reconstruir_red();
  ASSERT (SELECT count(*) FROM sendero) = n + 2, 'A-B debía partirse en dos';
  ASSERT (SELECT ST_Y(ST_EndPoint(geom)) FROM sendero WHERE id_sendero = idt) = -17.7780,
    'el extremo del ramal debía pegarse al corte';
  ASSERT (SELECT count(*) FROM fn_componentes_red() WHERE NOT principal) = 0, 'el ramal quedó aislado';

  -- A1: un tramo suelto, lejos de todo, queda fuera del componente principal.
  INSERT INTO sendero (geom) VALUES
    (ST_GeomFromText('LINESTRING(-63.1930 -17.7700,-63.1929 -17.7700)', 4326)) RETURNING id_sendero INTO idt;
  PERFORM fn_conectar_sendero(idt);
  PERFORM fn_reconstruir_red();
  ASSERT (SELECT NOT principal FROM fn_componentes_red() WHERE id_sendero = idt), 'el suelto debía estar aislado';
  RAISE NOTICE 'OK red_senderos: ruta unida = % m', round(d::numeric, 1);
END $$;

ROLLBACK;
