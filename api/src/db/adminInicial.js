import bcrypt from 'bcrypt'

/**
 * Primer administrador desde variables de entorno (ADMIN_CORREO, ADMIN_NOMBRE, ADMIN_CLAVE), para
 * despliegues sin consola (Railway). Solo actúa si la tabla `usuario` está vacía: después no toca nada,
 * aunque las variables sigan puestas. La clave se guarda con bcrypt, igual que `npm run crear-admin`.
 * @returns {Promise<'creado'|'omitido'|'existe'>}
 */
export async function crearAdminInicial(pool, { correo, nombre, clave } = {}) {
  if (!correo || !nombre || !clave) return 'omitido'
  if (clave.length < 10) throw new Error('ADMIN_CLAVE debe tener al menos 10 caracteres')
  const { rows } = await pool.query('SELECT 1 FROM usuario LIMIT 1')
  if (rows.length) return 'existe'
  const hash = await bcrypt.hash(clave, 10)
  await pool.query(
    'INSERT INTO usuario (nombre, correo, contrasena_hash) VALUES ($1, lower($2), $3)',
    [nombre, correo, hash],
  )
  return 'creado'
}
