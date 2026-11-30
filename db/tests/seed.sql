-- Conteos esperados tras 002_seed_organos.sql (+ cargar.sh cuando existan los GeoJSON del equipo).
-- docker compose exec -T db psql -U sig -d sig_uagrm -v ON_ERROR_STOP=1 < db/tests/seed.sql
DO $$
BEGIN
  ASSERT (SELECT count(*) FROM organo_especial) = 6, 'esperaba 6 órganos';
  ASSERT (SELECT count(*) FROM organo_especial WHERE ubicacion IS NULL) = 0, 'órgano sin ubicación';
  ASSERT (SELECT count(*) FROM organo_especial WHERE nombre ~ '[?�]') = 0, 'tildes rotas';
  ASSERT (SELECT telefono FROM organo_especial WHERE tipo = 'canal_tv') = '75341624', 'teléfono de Canal 11';
  RAISE NOTICE 'seed OK';
END $$;
