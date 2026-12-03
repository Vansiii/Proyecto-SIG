const RESUMEN = `SELECT id_organo AS "idOrgano", nombre, tipo AS "tipoOrgano", bloque, horario
  FROM organo_especial`

// Sin extensión unaccent: translate() quita tildes en ambos lados ("defensoria" encuentra "Defensoría").
const SIN_TILDES = (col) => `translate(lower(${col}), 'áéíóúü', 'aeiouu')`

export const buscar = async (pool, { q = '', tipo = null }) =>
  (
    await pool.query(
      `${RESUMEN}
       WHERE estado = 'activo'
         AND ${SIN_TILDES('nombre')} LIKE '%' || ${SIN_TILDES('$1::text')} || '%'
         AND ($2::text IS NULL OR tipo = $2)
       ORDER BY nombre`,
      [q.trim().replace(/[\\%_]/g, '\\$&'), tipo],
    )
  ).rows

export const obtenerFicha = async (pool, id) =>
  (
    await pool.query(
      `SELECT o.id_organo AS "idOrgano", o.nombre, o.tipo AS "tipoOrgano", o.descripcion,
              o.responsable, o.horario, o.telefono, o.correo, o.servicios, o.bloque,
              o.foto_url AS "fotoUrl", ST_AsGeoJSON(o.ubicacion)::json AS ubicacion,
              COALESCE(SUM(a.superficie_m2), 0)::float AS "superficieTotalM2"
       FROM organo_especial o LEFT JOIN ambiente a USING (id_organo)
       WHERE o.id_organo = $1 AND o.estado = 'activo'
       GROUP BY o.id_organo`,
      [id],
    )
  ).rows[0]

// CU-08 A1: la consulta espacial vive en fn_organo_en_direccion (db/migrations/003) y se prueba en db/tests.
export const organoEnDireccion = async (pool, { lng, lat, rumbo, radioM, toleranciaGrados }) =>
  (
    await pool.query(
      `SELECT id_organo AS "idOrgano", distancia_m AS "distanciaM"
       FROM fn_organo_en_direccion($1, $2, $3, $4, $5)`,
      [lng, lat, rumbo, radioM, toleranciaGrados],
    )
  ).rows[0]

const ADMIN = `id_organo AS "idOrgano", nombre, tipo AS "tipoOrgano", descripcion, estado,
  fecha_actualizacion AS "fechaActualizacion"`

export const listarTodos = async (pool) =>
  (await pool.query(`SELECT ${ADMIN} FROM organo_especial ORDER BY nombre`)).rows

// Mismo criterio que la búsqueda: sin mayúsculas ni tildes. `exceptoId` permite editar sin chocar consigo mismo.
export const existeNombre = async (pool, nombre, exceptoId = null) =>
  (
    await pool.query(
      `SELECT 1 FROM organo_especial
       WHERE ${SIN_TILDES('nombre')} = ${SIN_TILDES('$1::text')} AND id_organo IS DISTINCT FROM $2`,
      [nombre, exceptoId],
    )
  ).rowCount > 0

export const crear = async (pool, { nombre, tipo, descripcion }, usuarioId) =>
  (
    await pool.query(
      `INSERT INTO organo_especial (nombre, tipo, descripcion, actualizado_por)
       VALUES ($1, $2, $3, $4) RETURNING ${ADMIN}`,
      [nombre, tipo, descripcion, usuarioId],
    )
  ).rows[0]

// Columnas editables. Solo se tocan las que vienen en el cuerpo (undefined = no tocar):
// el formulario de CU-02 no envía atributos y no debe borrarlos. Las claves son una lista fija, no entrada del usuario.
const COLUMNAS = [
  'nombre',
  'tipo',
  'descripcion',
  'estado',
  'responsable',
  'horario',
  'telefono',
  'correo',
  'servicios',
  'bloque',
]

export const actualizar = async (pool, id, datos, usuarioId) => {
  const claves = COLUMNAS.filter((k) => datos[k] !== undefined)
  const asignaciones = claves.map((k, i) => `${k} = $${i + 3}`)
  return (
    await pool.query(
      `UPDATE organo_especial
       SET ${[...asignaciones, 'actualizado_por = $2', 'fecha_actualizacion = now()'].join(', ')}
       WHERE id_organo = $1 RETURNING ${ADMIN}`,
      [id, usuarioId, ...claves.map((k) => datos[k])],
    )
  ).rows[0]
}

export const guardarFoto = async (pool, id, fotoUrl, usuarioId) =>
  (
    await pool.query(
      `UPDATE organo_especial SET foto_url = $2, actualizado_por = $3, fecha_actualizacion = now()
       WHERE id_organo = $1 RETURNING foto_url AS "fotoUrl"`,
      [id, fotoUrl, usuarioId],
    )
  ).rows[0]

export const darDeBaja = async (pool, id, usuarioId) =>
  (
    await pool.query(
      `UPDATE organo_especial SET estado = 'inactivo', actualizado_por = $2, fecha_actualizacion = now()
       WHERE id_organo = $1`,
      [id, usuarioId],
    )
  ).rowCount > 0
