// CU-10: filas de la vista ordenadas por tipo y la superficie total, sumada en PostGIS, en una consulta.
// Sin ambientes la vista da 0 m²; se devuelve null para que la UI muestre "sin dato" (A1).
const SQL = `SELECT
  COALESCE(json_agg(f ORDER BY f.tipo, f.nombre), '[]') AS filas,
  COALESCE(sum(f."superficieM2"), 0)::float AS "totalM2"
FROM (
  SELECT id_organo AS "idOrgano", nombre, tipo, bloque, responsable, horario,
         NULLIF(superficie_total_m2, 0)::float AS "superficieM2",
         string_to_array(clasificaciones, ', ') AS clasificaciones
  FROM v_tabla_infraestructura
) f`

export const obtenerInfraestructura = async (pool) => (await pool.query(SQL)).rows[0]

export const nombreUsuario = async (pool, id) =>
  (await pool.query('SELECT nombre FROM usuario WHERE id_usuario = $1', [id])).rows[0]?.nombre
