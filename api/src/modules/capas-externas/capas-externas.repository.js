import { CAPA_EXTERNA } from '../interop/interop.repository.js'

const LISTA = `SELECT ${CAPA_EXTERNA},
    (SELECT u.nombre FROM usuario u WHERE u.id_usuario = c.importado_por) AS "importadoPor"
  FROM capa_externa c`

// T-072 S1: `soloPublica` = petición sin sesión (solo capas publicadas).
export async function listarCapas(pool, soloPublica) {
  const { rows } = await pool.query(
    `${LISTA} WHERE (c.visible_publico OR NOT $1) ORDER BY c.importado_en DESC, c.id_capa DESC`,
    [soloPublica],
  )
  return rows
}

// GeoJSON de una capa externa armado en PostGIS. `bbox` = [minLng, minLat, maxLng, maxLat] o null;
// se filtra con && sobre el índice GiST (T-072 S1/S5).
export async function geojsonCapa(pool, id, soloPublica, bbox = null) {
  const { rows } = await pool.query(
    `SELECT json_build_object('type', 'FeatureCollection', 'features', COALESCE(
       (SELECT json_agg(json_build_object('type', 'Feature', 'id', e.id_entidad,
          'geometry', ST_AsGeoJSON(e.geom, 7)::json, 'properties', e.propiedades) ORDER BY e.id_entidad)
        FROM entidad_externa e WHERE e.id_capa = c.id_capa
          AND ($3::float8[] IS NULL OR e.geom && ST_MakeEnvelope($3[1], $3[2], $3[3], $3[4], 4326))),
       '[]'::json)) AS fc
     FROM capa_externa c WHERE c.id_capa = $1 AND (c.visible_publico OR NOT $2)`,
    [id, soloPublica, bbox],
  )
  return rows[0]?.fc ?? null
}

// Campos permitidos del PUT (T-073 S2) → columna. Los nombres de columna nunca vienen del cliente.
const COLUMNAS = {
  nombre: 'nombre',
  grupoOrigen: 'grupo_origen',
  campoEtiqueta: 'campo_etiqueta',
  visiblePublico: 'visible_publico',
}

// `estilo` se fusiona con el actual (`||`): editar el color no borra la opacidad.
export async function actualizarCapa(pool, id, cambios) {
  const sets = []
  const params = [id]
  for (const [clave, columna] of Object.entries(COLUMNAS))
    if (clave in cambios) sets.push(`${columna} = $${params.push(cambios[clave])}`)
  if (cambios.estilo)
    sets.push(`estilo = estilo || $${params.push(JSON.stringify(cambios.estilo))}::jsonb`)
  const { rows } = await pool.query(
    `UPDATE capa_externa SET ${sets.join(', ')} WHERE id_capa = $1 RETURNING ${CAPA_EXTERNA}`,
    params,
  )
  return rows[0] ?? null
}

// Nombres de campo de la capa (para validar `campoEtiqueta`); null si la capa no existe.
export async function camposDeCapa(pool, id) {
  const { rows } = await pool.query('SELECT campos FROM capa_externa WHERE id_capa = $1', [id])
  return rows[0] ? rows[0].campos.map((f) => f.nombre) : null
}

// Las entidades se borran en cascada (FK ON DELETE CASCADE). Devuelve cuántas tenía, o null si no existe.
export async function eliminarCapa(pool, id) {
  const { rows } = await pool.query(
    'DELETE FROM capa_externa WHERE id_capa = $1 RETURNING total_entidades AS total',
    [id],
  )
  return rows[0]?.total ?? null
}
