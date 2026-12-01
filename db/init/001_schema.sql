-- SIG de Órganos Especiales de la UAGRM
-- Fuente: PUDS §3.2.2.2 (script sig_uagrm) + D6 (limite_campus) + D11 (6 órganos). T-003.
-- Sistema de referencia: EPSG:4326 (WGS 84)

CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pgrouting;

-- Cuentas del personal que administra el SIG.
CREATE TABLE usuario (
  id_usuario SERIAL NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  correo VARCHAR(120) NOT NULL,
  contrasena_hash VARCHAR(60) NOT NULL,
  rol VARCHAR(20) NOT NULL DEFAULT 'administrador',
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT now(),
  actualizado_en TIMESTAMPTZ,
  CONSTRAINT usuario_pkey PRIMARY KEY (id_usuario),
  CONSTRAINT usuario_correo_key UNIQUE (correo),
  CONSTRAINT usuario_rol_check CHECK (rol IN ('administrador'))
);

-- Órganos Especiales de la UAGRM (D11: seis tipos).
CREATE TABLE organo_especial (
  id_organo SERIAL NOT NULL,
  nombre VARCHAR(120) NOT NULL,
  tipo VARCHAR(30) NOT NULL,
  descripcion TEXT,
  responsable VARCHAR(120),
  horario VARCHAR(120),
  telefono VARCHAR(20),
  correo VARCHAR(120),
  servicios TEXT,
  bloque VARCHAR(40),
  foto_url VARCHAR(255),
  ubicacion GEOMETRY(Point, 4326),
  estado VARCHAR(10) NOT NULL DEFAULT 'activo',
  actualizado_por INTEGER,
  fecha_actualizacion TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT organo_especial_pkey PRIMARY KEY (id_organo),
  CONSTRAINT organo_especial_nombre_key UNIQUE (nombre),
  CONSTRAINT organo_especial_tipo_check CHECK (tipo IN
    ('corte_electoral','defensoria_universitaria','guarderia','canal_tv','tribunal_justicia','contraloria')),
  CONSTRAINT organo_especial_estado_check CHECK (estado IN ('activo','inactivo')),
  CONSTRAINT organo_especial_actualizado_por_fkey FOREIGN KEY (actualizado_por)
    REFERENCES usuario(id_usuario) ON DELETE SET NULL
);

-- Polígonos de los edificios y ambientes de cada órgano, con superficie y clasificación.
CREATE TABLE ambiente (
  id_ambiente SERIAL NOT NULL,
  id_organo INTEGER NOT NULL,
  tipo_ambiente VARCHAR(30),
  geom GEOMETRY(Polygon, 4326) NOT NULL,
  superficie_m2 NUMERIC(10,2),
  clasificacion VARCHAR(10),
  clasificacion_confirmada BOOLEAN NOT NULL DEFAULT FALSE,
  CONSTRAINT ambiente_pkey PRIMARY KEY (id_ambiente),
  CONSTRAINT ambiente_id_organo_fkey FOREIGN KEY (id_organo)
    REFERENCES organo_especial(id_organo) ON DELETE CASCADE,
  CONSTRAINT ambiente_tipo_ambiente_check CHECK (tipo_ambiente IN
    ('oficina','sala_atencion','sala_cuidado_infantil','estudio_tv','otro')),
  CONSTRAINT ambiente_superficie_m2_check CHECK (superficie_m2 >= 0),
  CONSTRAINT ambiente_clasificacion_check CHECK (clasificacion IN ('pequeno','mediano','grande'))
);

-- Entradas, extintores, centros médicos y servicios del campus, asociados o no a un órgano.
CREATE TABLE punto_interes (
  id_punto SERIAL NOT NULL,
  id_organo INTEGER,
  tipo VARCHAR(20) NOT NULL,
  nombre VARCHAR(80),
  geom GEOMETRY(Point, 4326) NOT NULL,
  CONSTRAINT punto_interes_pkey PRIMARY KEY (id_punto),
  CONSTRAINT punto_interes_id_organo_fkey FOREIGN KEY (id_organo)
    REFERENCES organo_especial(id_organo) ON DELETE SET NULL,
  CONSTRAINT punto_interes_tipo_check CHECK (tipo IN ('entrada','extintor','centro_medico','servicio'))
);

-- Red de senderos y vías internas del campus (aristas del grafo de pgRouting).
CREATE TABLE sendero (
  id_sendero SERIAL NOT NULL,
  nombre VARCHAR(80),
  tipo_via VARCHAR(20) NOT NULL DEFAULT 'peatonal',
  geom GEOMETRY(LineString, 4326) NOT NULL,
  longitud_m NUMERIC(8,2) NOT NULL,
  source INTEGER,
  target INTEGER,
  costo DOUBLE PRECISION NOT NULL,
  costo_inverso DOUBLE PRECISION NOT NULL,
  CONSTRAINT sendero_pkey PRIMARY KEY (id_sendero),
  CONSTRAINT sendero_tipo_via_check CHECK (tipo_via IN ('peatonal','vehicular','escalera','rampa'))
);

-- D6: límite del campus; las geometrías se validan contra él con ST_Within.
CREATE TABLE limite_campus (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(80),
  geom GEOMETRY(Polygon, 4326) NOT NULL
);

-- Índices espaciales (GiST) y de llaves foráneas
CREATE INDEX organo_especial_ubicacion_gix ON organo_especial USING GIST (ubicacion);
CREATE INDEX organo_especial_actualizado_por_idx ON organo_especial (actualizado_por);
CREATE INDEX ambiente_id_organo_idx ON ambiente (id_organo);
CREATE INDEX ambiente_geom_gix ON ambiente USING GIST (geom);
CREATE INDEX punto_interes_id_organo_idx ON punto_interes (id_organo);
CREATE INDEX punto_interes_geom_gix ON punto_interes USING GIST (geom);
CREATE INDEX sendero_geom_gix ON sendero USING GIST (geom);
CREATE INDEX sendero_source_idx ON sendero (source);
CREATE INDEX sendero_target_idx ON sendero (target);
CREATE INDEX limite_campus_geom_gix ON limite_campus USING GIST (geom);

-- CU-05: superficie sobre el elipsoide; la clasificación se propone mientras el administrador no la confirme (T-033)
CREATE OR REPLACE FUNCTION fn_ambiente_superficie() RETURNS trigger AS $$
BEGIN
  NEW.superficie_m2 := round(ST_Area(NEW.geom::geography)::numeric, 2);
  IF NEW.clasificacion IS NULL OR NOT NEW.clasificacion_confirmada THEN
    NEW.clasificacion := CASE WHEN NEW.superficie_m2 < 100 THEN 'pequeno'
                              WHEN NEW.superficie_m2 <= 500 THEN 'mediano'
                              ELSE 'grande' END;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER trg_ambiente_superficie BEFORE INSERT OR UPDATE OF geom ON ambiente
  FOR EACH ROW EXECUTE FUNCTION fn_ambiente_superficie();

-- Red de senderos: longitud y costos en metros
CREATE OR REPLACE FUNCTION fn_sendero_longitud() RETURNS trigger AS $$
BEGIN
  NEW.longitud_m := round(ST_Length(NEW.geom::geography)::numeric, 2);
  NEW.costo := NEW.longitud_m;
  NEW.costo_inverso := NEW.longitud_m;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER trg_sendero_longitud BEFORE INSERT OR UPDATE OF geom ON sendero
  FOR EACH ROW EXECUTE FUNCTION fn_sendero_longitud();

-- CU-10: tabla de infraestructura
CREATE VIEW v_tabla_infraestructura AS
SELECT o.id_organo, o.nombre, o.tipo, o.bloque, o.responsable, o.horario,
       COALESCE(SUM(a.superficie_m2), 0) AS superficie_total_m2,
       string_agg(DISTINCT a.clasificacion, ', ') AS clasificaciones
FROM organo_especial o
LEFT JOIN ambiente a ON a.id_organo = o.id_organo
WHERE o.estado = 'activo'
GROUP BY o.id_organo;

-- Topología (tras cargar senderos): pgr_createTopology está fijada a pgRouting 3.6 (D19).
-- SELECT pgr_createTopology('sendero', 0.00001, 'geom', 'id_sendero', 'source', 'target', clean := true);
