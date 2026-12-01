-- T-033: el disparador recalcula la clase si no está confirmada y la conserva si lo está.
-- docker compose exec -T db psql -U sig -d sig_uagrm -v ON_ERROR_STOP=1 < db/tests/clasificacion.sql
BEGIN;
DO $$
DECLARE org INTEGER; amb INTEGER;
  -- cuadrado de lado `s` metros cerca de la Ciudad Universitaria (1° lat ≈ 110,6 km; 1° lng ≈ 105,4 km)
  cuadrado TEXT := 'ST_SetSRID(ST_MakeEnvelope(-63.1925, -17.7775, -63.1925 + %s / 105400.0, -17.7775 + %s / 110600.0), 4326)';
BEGIN
  SELECT id_organo INTO org FROM organo_especial LIMIT 1;
  EXECUTE format('INSERT INTO ambiente (id_organo, geom) VALUES ($1, ' || cuadrado || ') RETURNING id_ambiente', 9, 9)
    INTO amb USING org;
  ASSERT (SELECT clasificacion FROM ambiente WHERE id_ambiente = amb) = 'pequeno', 'esperaba pequeno (~81 m²)';

  -- sin confirmar: crecer el polígono recalcula la clase
  EXECUTE format('UPDATE ambiente SET geom = ' || cuadrado || ' WHERE id_ambiente = $1', 14.2, 14.2) USING amb;
  ASSERT (SELECT clasificacion FROM ambiente WHERE id_ambiente = amb) = 'mediano', 'esperaba mediano (~201 m²)';

  -- confirmada: crecer más NO cambia la clase elegida por el administrador
  UPDATE ambiente SET clasificacion = 'pequeno', clasificacion_confirmada = TRUE WHERE id_ambiente = amb;
  EXECUTE format('UPDATE ambiente SET geom = ' || cuadrado || ' WHERE id_ambiente = $1', 30, 30) USING amb;
  ASSERT (SELECT clasificacion FROM ambiente WHERE id_ambiente = amb) = 'pequeno', 'la clase confirmada debe conservarse';
  ASSERT (SELECT superficie_m2 FROM ambiente WHERE id_ambiente = amb) > 800, 'la superficie sí se recalcula';
  RAISE NOTICE 'clasificacion OK';
END $$;
ROLLBACK;
