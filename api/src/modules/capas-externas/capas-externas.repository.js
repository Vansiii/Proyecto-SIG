import { CAPA_EXTERNA } from '../interop/interop.repository.js'

// GeoJSON de una capa externa armado en PostGIS. `soloPublica` = petición sin sesión.
export async function geojsonCapa(pool, id, soloPublica) {
  const { rows } = await pool.query(
    `SELECT json_build_object('type', 'FeatureCollection', 'features', COALESCE(
       (SELECT json_agg(json_build_object('type', 'Feature', 'id', e.id_entidad,
          'geometry', ST_AsGeoJSON(e.geom, 7)::json, 'properties', e.propiedades) ORDER BY e.id_entidad)
        FROM entidad_externa e WHERE e.id_capa = c.id_capa), '[]'::json)) AS fc
     FROM capa_externa c WHERE c.id_capa = $1 AND (c.visible_publico OR NOT $2)`,
    [id, soloPublica],
  )
  return rows[0]?.fc ?? null
}

// T-071 S4: solo `visiblePublico`; el resto del PUT (nombre, estilo, etiqueta) es de T-073.
export async function cambiarVisibilidad(pool, id, visiblePublico) {
  const { rows } = await pool.query(
    `UPDATE capa_externa SET visible_publico = $2 WHERE id_capa = $1 RETURNING ${CAPA_EXTERNA}`,
    [id, visiblePublico],
  )
  return rows[0] ?? null
}
