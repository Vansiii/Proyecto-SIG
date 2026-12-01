-- T-033 (CU-05 A2): si el administrador no confirmó la clasificación, cambiar el polígono la recalcula.
-- Idempotente. Aplicar sobre una BD existente:
--   docker compose exec -T db psql -U sig -d sig_uagrm -v ON_ERROR_STOP=1 < db/migrations/001_clasificacion_confirmada.sql
ALTER TABLE ambiente ADD COLUMN IF NOT EXISTS clasificacion_confirmada BOOLEAN NOT NULL DEFAULT FALSE;

CREATE OR REPLACE FUNCTION fn_ambiente_superficie() RETURNS trigger AS $$
BEGIN
  NEW.superficie_m2 := round(ST_Area(NEW.geom::geography)::numeric, 2);
  -- Sin confirmar (o sin clase) se propone por tamaño; confirmada se conserva y la UI avisa si cambió de tramo.
  IF NEW.clasificacion IS NULL OR NOT NEW.clasificacion_confirmada THEN
    NEW.clasificacion := CASE WHEN NEW.superficie_m2 < 100 THEN 'pequeno'
                              WHEN NEW.superficie_m2 <= 500 THEN 'mediano'
                              ELSE 'grande' END;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
