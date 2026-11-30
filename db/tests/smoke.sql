-- Prueba de humo de la BD. Ejecutar: docker compose exec -T db psql -U sig -d sig_uagrm -v ON_ERROR_STOP=1 -f - < db/tests/smoke.sql
-- Todo ocurre en una transacción que se revierte.
BEGIN;

SELECT postgis_version(), pgr_version();

DO $$
DECLARE n int; area numeric; d float8; c int;
BEGIN
  SELECT count(*) INTO n FROM organo_especial;
  ASSERT n = 6, format('esperaba 6 órganos, hay %s', n);

  -- Cuadrado ~0.001° (~110 m) en Santa Cruz: área esperada ≈ 12 000 m² (± 1 %)
  INSERT INTO ambiente (id_organo, tipo_ambiente, geom)
  SELECT id_organo, 'oficina',
         ST_GeomFromText('POLYGON((-63.1930 -17.7780,-63.1920 -17.7780,-63.1920 -17.7770,-63.1930 -17.7770,-63.1930 -17.7780))', 4326)
  FROM organo_especial LIMIT 1
  RETURNING superficie_m2 INTO area;
  ASSERT abs(area - 12000) / 12000 < 0.05, format('área fuera de rango: %s', area);
  ASSERT (SELECT clasificacion FROM ambiente LIMIT 1) = 'grande', 'clasificación esperada: grande';

  -- Red de prueba de 3 tramos en cadena: A-B-C-D
  INSERT INTO sendero (geom) VALUES
    (ST_GeomFromText('LINESTRING(-63.1930 -17.7780,-63.1925 -17.7780)', 4326)),
    (ST_GeomFromText('LINESTRING(-63.1925 -17.7780,-63.1920 -17.7780)', 4326)),
    (ST_GeomFromText('LINESTRING(-63.1920 -17.7780,-63.1915 -17.7780)', 4326));
  PERFORM pgr_createTopology('sendero', 0.00001, 'geom', 'id_sendero', 'source', 'target', clean := true);
  SELECT count(*) INTO c FROM sendero WHERE source IS NULL OR target IS NULL;
  ASSERT c = 0, 'hay senderos sin source/target';
  SELECT count(*) INTO c FROM sendero_vertices_pgr;
  ASSERT c = 4, format('esperaba 4 nodos, hay %s', c);

  SELECT max(agg_cost) INTO d FROM pgr_dijkstra(
    'SELECT id_sendero AS id, source, target, costo AS cost, costo_inverso AS reverse_cost FROM sendero',
    (SELECT id FROM sendero_vertices_pgr ORDER BY id LIMIT 1),
    (SELECT id FROM sendero_vertices_pgr ORDER BY id DESC LIMIT 1), directed := false);
  ASSERT d IS NOT NULL AND d > 150, format('dijkstra sin camino o corto: %s', d);
  RAISE NOTICE 'OK: área=% m², ruta=% m', area, d;
END $$;

ROLLBACK;
