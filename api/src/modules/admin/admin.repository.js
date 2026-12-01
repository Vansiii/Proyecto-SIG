// Los 5 indicadores del tablero en una sola consulta.
// ponytail: capasExternas fijo en 0 hasta que exista la tabla capa_externa (D15, T-071) — contarla ahí.
const SQL = `SELECT
  (SELECT count(*) FROM organo_especial WHERE estado = 'activo')::int AS "organosActivos",
  (SELECT COALESCE(sum(a.superficie_m2), 0) FROM ambiente a
     JOIN organo_especial o USING (id_organo) WHERE o.estado = 'activo')::float AS "superficieTotalM2",
  (SELECT COALESCE(sum(longitud_m), 0) / 1000 FROM sendero)::float AS "senderosKm",
  (SELECT count(*) FROM punto_interes WHERE tipo IN ('extintor', 'centro_medico'))::int AS "puntosSeguridad",
  0 AS "capasExternas"`

export const obtenerResumen = async (pool) => (await pool.query(SQL)).rows[0]
