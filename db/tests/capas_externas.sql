-- T-070 S1: capa_externa / entidad_externa (D15): SRID 4326, formato en lista, borrado en cascada.
-- docker compose exec -T db psql -U sig -d sig_uagrm -v ON_ERROR_STOP=1 < db/tests/capas_externas.sql
BEGIN;
DO $$
DECLARE
  c int;
BEGIN
  INSERT INTO capa_externa (nombre, grupo_origen, formato_origen, capa_origen, srid_origen, tipo_geometria)
  VALUES ('T070 Módulos', 'Grupo 4', 'filegdb', 'Modulo', 32720, 'MultiPolygon')
  RETURNING id_capa INTO c;
  INSERT INTO entidad_externa (id_capa, geom, propiedades) VALUES
    (c, ST_SetSRID(ST_MakePoint(-63.19, -17.77), 4326), '{"nombre": "Módulo 225"}'),
    (c, ST_GeomFromText('POLYGON((-63.19 -17.77,-63.18 -17.77,-63.18 -17.76,-63.19 -17.77))', 4326), '{}');
  ASSERT (SELECT count(*) FROM entidad_externa WHERE id_capa = c) = 2, 'acepta cualquier tipo de geometría';
  ASSERT (SELECT propiedades->>'nombre' FROM entidad_externa WHERE id_capa = c AND propiedades ? 'nombre')
    = 'Módulo 225', 'propiedades JSONB con tildes';
  ASSERT (SELECT visible_publico FROM capa_externa WHERE id_capa = c) = false, 'nace oculta al público';

  BEGIN
    INSERT INTO entidad_externa (id_capa, geom) VALUES (c, ST_SetSRID(ST_MakePoint(479000, 8034000), 32720));
    RAISE EXCEPTION 'aceptó una geometría en 32720';
  EXCEPTION WHEN invalid_parameter_value OR check_violation THEN NULL;
  END;
  BEGIN
    INSERT INTO capa_externa (nombre, formato_origen, tipo_geometria) VALUES ('x', 'mxd', 'Point');
    RAISE EXCEPTION 'aceptó formato mxd';
  EXCEPTION WHEN check_violation THEN NULL;
  END;

  DELETE FROM capa_externa WHERE id_capa = c;
  ASSERT NOT EXISTS (SELECT 1 FROM entidad_externa WHERE id_capa = c), 'borrar la capa borra sus entidades';
END $$;
ROLLBACK;
