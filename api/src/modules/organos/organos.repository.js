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
