-- T-013 (CU-08 A1): órgano especial activo más cercano en la dirección a la que apunta el celular.
-- Idempotente. Aplicar sobre una BD existente:
--   docker compose exec -T db psql -U sig -d sig_uagrm -v ON_ERROR_STOP=1 < db/migrations/003_organo_en_direccion.sql
-- p_rumbo: 0–360° desde el norte; NULL = sin brújula fiable → el más cercano sin mirar la dirección (S3).
-- A ≤ p_aqui_m el usuario está en el órgano: cuenta en cualquier dirección (el azimut no tiene sentido ahí).
-- Azimut y distancias sobre geography (esferoide): ST_Azimuth en grados planos se tuerce ~3° a 17° S.
CREATE OR REPLACE FUNCTION fn_organo_en_direccion(
  p_lng float8, p_lat float8, p_rumbo float8,
  p_radio_m float8 DEFAULT 150, p_tolerancia float8 DEFAULT 30, p_aqui_m float8 DEFAULT 10
) RETURNS TABLE (id_organo int, distancia_m float8) AS $$
  WITH u AS (SELECT ST_SetSRID(ST_MakePoint(p_lng, p_lat), 4326)::geography AS p)
  SELECT o.id_organo, ST_Distance(o.ubicacion::geography, u.p) AS distancia_m
  FROM organo_especial o, u
  WHERE o.estado = 'activo'
    AND ST_DWithin(o.ubicacion::geography, u.p, p_radio_m)
    AND (p_rumbo IS NULL
         OR ST_DWithin(o.ubicacion::geography, u.p, p_aqui_m)
         OR abs(mod((degrees(ST_Azimuth(u.p, o.ubicacion::geography)) - p_rumbo + 540)::numeric, 360) - 180)
            <= p_tolerancia)
  ORDER BY distancia_m
  LIMIT 1;
$$ LANGUAGE sql STABLE;
