-- T-013 S1: fn_organo_en_direccion con puntos y rumbos conocidos (radio 150 m, ±30°).
-- docker compose exec -T db psql -U sig -d sig_uagrm -v ON_ERROR_STOP=1 < db/tests/organo_en_direccion.sql
BEGIN;
DO $$
DECLARE
  -- Base lejos del campus (~30 km): los órganos reales no interfieren con los casos sintéticos.
  base geography := ST_SetSRID(ST_MakePoint(-63.0, -17.5), 4326)::geography;
  a int; b int; e int; usr geometry; defe int;
BEGIN
  -- ST_Project(base, metros, azimut): punto a esa distancia y rumbo de la base.
  INSERT INTO organo_especial (nombre, tipo, ubicacion) VALUES
    ('T013 Norte 50', 'guarderia', ST_Project(base, 50, radians(0))::geometry),
    ('T013 Norte 120', 'canal_tv', ST_Project(base, 120, radians(0))::geometry),
    ('T013 Este 100', 'contraloria', ST_Project(base, 100, radians(90))::geometry),
    ('T013 Oeste 200', 'corte_electoral', ST_Project(base, 200, radians(270))::geometry),
    ('T013 Sur inactivo', 'tribunal_justicia', ST_Project(base, 60, radians(180))::geometry);
  SELECT id_organo INTO a FROM organo_especial WHERE nombre = 'T013 Norte 50';
  SELECT id_organo INTO b FROM organo_especial WHERE nombre = 'T013 Este 100';
  SELECT id_organo INTO e FROM organo_especial WHERE nombre = 'T013 Sur inactivo';
  UPDATE organo_especial SET estado = 'inactivo' WHERE id_organo = e;
  usr := base::geometry;

  ASSERT (SELECT id_organo FROM fn_organo_en_direccion(ST_X(usr), ST_Y(usr), 0)) = a,
    'mirando al norte: el más cercano del cono (50 m, no el de 120 m)';
  ASSERT (SELECT distancia_m FROM fn_organo_en_direccion(ST_X(usr), ST_Y(usr), 0)) BETWEEN 49 AND 51,
    'distancia en metros';
  ASSERT (SELECT id_organo FROM fn_organo_en_direccion(ST_X(usr), ST_Y(usr), 345)) = a,
    'salto 359°→0°: rumbo 345 ve al de azimut 0 (15°)';
  ASSERT (SELECT id_organo FROM fn_organo_en_direccion(ST_X(usr), ST_Y(usr), 115)) = b,
    'rumbo 115 ve al del este (25° de diferencia)';
  ASSERT NOT EXISTS (SELECT 1 FROM fn_organo_en_direccion(ST_X(usr), ST_Y(usr), 125)),
    'a 35° del este y 125° del norte: nada';
  ASSERT NOT EXISTS (SELECT 1 FROM fn_organo_en_direccion(ST_X(usr), ST_Y(usr), 270)),
    'al oeste solo hay uno a 200 m (fuera del radio)';
  ASSERT NOT EXISTS (SELECT 1 FROM fn_organo_en_direccion(ST_X(usr), ST_Y(usr), 180)),
    'al sur solo hay uno inactivo';
  ASSERT (SELECT id_organo FROM fn_organo_en_direccion(ST_X(usr), ST_Y(usr), NULL)) = a,
    'sin brújula: el más cercano en cualquier dirección';

  -- Parado sobre el órgano (≤ 10 m): cuenta aunque mire al lado contrario.
  usr := ST_Project(base, 45, radians(0))::geometry;
  ASSERT (SELECT id_organo FROM fn_organo_en_direccion(ST_X(usr), ST_Y(usr), 180)) = a,
    'a 5 m del órgano cuenta en cualquier dirección';

  -- Spec S1 con los datos reales: al sur de la Defensoría mirando al norte → Defensoría.
  SELECT id_organo INTO defe FROM organo_especial WHERE tipo = 'defensoria_universitaria';
  SELECT ST_Project(ubicacion::geography, 40, radians(180))::geometry INTO usr
    FROM organo_especial WHERE id_organo = defe;
  ASSERT (SELECT id_organo FROM fn_organo_en_direccion(ST_X(usr), ST_Y(usr), 0)) = defe,
    'al sur de la Defensoría mirando al norte → Defensoría';
  RAISE NOTICE 'organo_en_direccion OK';
END $$;
ROLLBACK;
