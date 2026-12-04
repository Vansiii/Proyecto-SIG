import { Router } from 'express'
import { asyncHandler } from '../../lib/async-handler.js'
import { featureCollection } from '../../lib/geojson.js'

// «organos»: Órganos Especiales a ≤ 500 m del módulo (son puntos aparte, no están dentro de los edificios), del más cercano al más lejano.
const MODULOS = `
  SELECT m.id_modulo AS "idModulo", m.codigo, m.nombre, m.tipo, m.sigla_facultad AS "siglaFacultad",
    f.nombre AS facultad, f.decano, m.pisos, m.aulas, m.laboratorios, m.banos, m.estado,
    m.area_m2::float AS "areaM2", m.perimetro_m::float AS "perimetroM",
    ST_X(ST_PointOnSurface(m.geom)) AS lng, ST_Y(ST_PointOnSurface(m.geom)) AS lat,
    COALESCE((SELECT jsonb_agg(jsonb_build_object('idOrgano', o.id_organo, 'nombre', o.nombre,
                'tipoOrgano', o.tipo, 'distanciaM', round(ST_Distance(m.geom::geography, o.ubicacion::geography)::numeric))
                ORDER BY m.geom <-> o.ubicacion)
              FROM organo_especial o
              WHERE o.estado = 'activo' AND o.ubicacion IS NOT NULL
                AND ST_DWithin(m.geom::geography, o.ubicacion::geography, 500)),
             '[]'::jsonb) AS organos,
    ST_AsGeoJSON(m.geom)::json AS geom
  FROM modulo m LEFT JOIN facultad f ON f.sigla = m.sigla_facultad ORDER BY m.id_modulo`
// Unión de las parcelas con un cierre morfológico de 14 m (rellena entrantes del dibujo): contorno limpio, sin dientes.
const LIMITE = `SELECT 1 AS id, 'Predios universitarios UAGRM' AS nombre,
  ST_AsGeoJSON(ST_Multi(ST_Buffer(ST_Buffer(ST_Union(geom)::geography, 14), -14)::geometry), 7)::json AS geom FROM limite_campus HAVING count(*) > 0`

// T-085: sedes provinciales (facultades integrales); solo su ubicación.
const SEDES = `SELECT sigla, nombre, municipio, ST_AsGeoJSON(ubicacion)::json AS geom
  FROM facultad WHERE ubicacion IS NOT NULL ORDER BY nombre`

// Pública. Módulos (edificios) con su facultad y los órganos que alojan, el límite de la Ciudad Universitaria
// y las sedes provinciales.
export const crearCampusRouter = ({ pool }) =>
  Router().get(
    '/',
    asyncHandler(async (req, res) => {
      const [m, l, s] = await Promise.all([
        pool.query(MODULOS),
        pool.query(LIMITE),
        pool.query(SEDES),
      ])
      res.json({
        modulos: featureCollection(m.rows),
        limite: featureCollection(l.rows),
        sedes: featureCollection(s.rows),
      })
    }),
  )
