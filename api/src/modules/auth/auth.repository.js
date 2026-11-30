export async function buscarActivoPorCorreo(pool, correo) {
  const { rows } = await pool.query(
    "SELECT id_usuario, nombre, correo, contrasena_hash, rol FROM usuario WHERE lower(correo) = lower($1) AND activo",
    [correo],
  );
  return rows[0] ?? null;
}
