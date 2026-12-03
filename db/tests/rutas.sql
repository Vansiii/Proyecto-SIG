-- T-041 (CU-09): fn_ruta_corta. Transacción revertida.
BEGIN;
DELETE FROM punto_interes; DELETE FROM sendero;

DO $$
DECLARE r record; esperado float8; pa geometry; pc geometry;
BEGIN
  -- Red: A-B-C recto sobre -17.7780 (≈ 106 m) y un desvío A-D-E-C por el norte (más largo); F-G aislado.
  INSERT INTO sendero (nombre, geom) VALUES
    ('Av. central', ST_GeomFromText('LINESTRING(-63.1930 -17.7780,-63.1925 -17.7780)', 4326)),
    ('Av. central', ST_GeomFromText('LINESTRING(-63.1925 -17.7780,-63.1920 -17.7780)', 4326)),
    ('Desvío', ST_GeomFromText('LINESTRING(-63.1930 -17.7780,-63.1930 -17.7770,-63.1920 -17.7770,-63.1920 -17.7780)', 4326)),
    ('Suelto', ST_GeomFromText('LINESTRING(-63.1900 -17.7780,-63.1895 -17.7780)', 4326));
  PERFORM fn_reconstruir_red();
  INSERT INTO punto_interes (tipo, nombre, geom) VALUES
    ('extintor', 'cerca', ST_SetSRID(ST_MakePoint(-63.1925, -17.77791), 4326)),     -- ~10 m de la ruta
    ('extintor', 'lejos', ST_SetSRID(ST_MakePoint(-63.1925, -17.7770), 4326)),      -- ~110 m
    ('centro_medico', 'posta', ST_SetSRID(ST_MakePoint(-63.1920, -17.77795), 4326)); -- ~5 m
  pa := ST_SetSRID(ST_MakePoint(-63.1930, -17.7780), 4326);
  pc := ST_SetSRID(ST_MakePoint(-63.1920, -17.7780), 4326);
  esperado := ST_Distance(pa::geography, pc::geography);

  -- S2: toma el camino corto (2 tramos) y su longitud coincide ± 1 m.
  SELECT * INTO r FROM fn_ruta_corta(pa, pc);
  ASSERT r.linea IS NOT NULL, 'sin ruta';
  ASSERT abs(r.distancia_m - esperado) < 1, format('distancia %s vs %s', r.distancia_m, esperado);
  ASSERT jsonb_array_length(r.tramos) = 2, format('esperaba 2 tramos, hay %s', jsonb_array_length(r.tramos));
  ASSERT ST_Equals(ST_StartPoint(r.linea), pa) AND ST_Equals(ST_EndPoint(r.linea), pc), 'extremos de la línea';

  -- La ruta inversa mide lo mismo (grafo no dirigido) y sale orientada de C a A.
  SELECT * INTO r FROM fn_ruta_corta(pc, pa);
  ASSERT abs(r.distancia_m - esperado) < 1, 'inversa distinta';
  ASSERT ST_Equals(ST_StartPoint(r.linea), pc), 'la inversa debe empezar en C';

  -- S3: solo los puntos a ≤ 30 m, ordenados a lo largo de la ruta.
  SELECT * INTO r FROM fn_ruta_corta(pa, pc);
  ASSERT jsonb_array_length(r.seguridad) = 2, format('esperaba 2 de seguridad: %s', r.seguridad);
  ASSERT r.seguridad -> 0 ->> 'nombre' = 'cerca' AND r.seguridad -> 1 ->> 'nombre' = 'posta', 'orden a lo largo';

  -- Acceso: un origen a ~11 m de la red suma ese tramo y lo informa.
  SELECT * INTO r FROM fn_ruta_corta(ST_SetSRID(ST_MakePoint(-63.1930, -17.77810), 4326), pc);
  ASSERT r.acceso_origen_m BETWEEN 10 AND 12, format('acceso %s', r.acceso_origen_m);

  -- Subred aislada: el destino se pega a la red principal (nunca «sin camino»); el resto va en línea recta.
  SELECT * INTO r FROM fn_ruta_corta(pa, ST_SetSRID(ST_MakePoint(-63.1895, -17.7780), 4326));
  ASSERT r.linea IS NOT NULL AND r.acceso_destino_m > 100, format('aislado: acceso %s', r.acceso_destino_m);
  -- Origen y destino en el mismo punto: ruta de 0 m, sin tramos.
  SELECT * INTO r FROM fn_ruta_corta(pa, pa);
  ASSERT r.distancia_m = 0 AND r.tramos = '[]'::jsonb, 'mismo punto';
  -- Red vacía → sin filas, sin error.
  DELETE FROM sendero;
  ASSERT NOT EXISTS (SELECT 1 FROM fn_ruta_corta(pa, pc)), 'red vacía';
  -- BD recién creada: sin tabla de vértices tampoco falla.
  DROP TABLE sendero_vertices_pgr;
  ASSERT NOT EXISTS (SELECT 1 FROM fn_ruta_corta(pa, pc)), 'sin topología';
  RAISE NOTICE 'OK rutas: % m', round(esperado::numeric, 1);
END $$;
ROLLBACK;
