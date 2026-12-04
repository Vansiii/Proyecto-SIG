import { featureCollection } from '../../lib/geojson.js'

// Solo órganos activos. Propiedades en camelCase; la geometría sale de PostGIS ya en GeoJSON.
const CONSULTAS = {
  organos: `SELECT o.id_organo AS "idOrgano", o.nombre, o.tipo AS "tipoOrgano", o.bloque,
              ST_AsGeoJSON(o.ubicacion)::json AS geom
            FROM organo_especial o WHERE o.estado = 'activo' AND o.ubicacion IS NOT NULL
            ORDER BY o.id_organo`,
  ambientes: `SELECT a.id_ambiente AS "idAmbiente", a.id_organo AS "idOrgano", o.tipo AS "tipoOrgano",
                a.tipo_ambiente AS "tipoAmbiente", a.superficie_m2::float AS "superficieM2",
                a.clasificacion, ST_AsGeoJSON(a.geom)::json AS geom
              FROM ambiente a JOIN organo_especial o USING (id_organo)
              WHERE o.estado = 'activo' ORDER BY a.id_ambiente`,
  senderos: `SELECT id_sendero AS "idSendero", nombre, tipo_via AS "tipoVia",
               longitud_m::float AS "longitudM", ST_AsGeoJSON(geom)::json AS geom
             FROM sendero ORDER BY id_sendero`,
  puntos: `SELECT p.id_punto AS "idPunto", p.id_organo AS "idOrgano", p.tipo, p.nombre,
             ST_AsGeoJSON(p.geom)::json AS geom
           FROM punto_interes p LEFT JOIN organo_especial o USING (id_organo)
           WHERE p.id_organo IS NULL OR o.estado = 'activo' ORDER BY p.id_punto`,
}

// Solo para exportar (CU-13): el mapa público ya recibe los módulos por /api/campus, no por /api/capas.
const SOLO_EXPORTAR = {
  modulos: `SELECT id_modulo AS "idModulo", codigo, nombre, tipo, sigla_facultad AS "siglaFacultad",
              pisos, aulas, laboratorios, banos, estado, area_m2::float AS "areaM2",
              perimetro_m::float AS "perimetroM", ST_AsGeoJSON(geom)::json AS geom
            FROM modulo ORDER BY id_modulo`,
}
const EXPORTABLES = { ...CONSULTAS, ...SOLO_EXPORTAR }

// CU-13: una sola capa propia (nombre de EXPORTABLES) como FeatureCollection.
export const obtenerCapa = async (pool, nombre) =>
  featureCollection((await pool.query(EXPORTABLES[nombre])).rows)

export const NOMBRES_CAPAS = Object.keys(EXPORTABLES)

export const obtenerCapas = async (pool) => {
  const resultados = await Promise.all(Object.values(CONSULTAS).map((sql) => pool.query(sql)))
  return Object.fromEntries(
    Object.keys(CONSULTAS).map((nombre, i) => [nombre, featureCollection(resultados[i].rows)]),
  )
}
