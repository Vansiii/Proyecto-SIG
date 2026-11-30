import pg from "pg";

export function crearPool(databaseUrl) {
  const pool = new pg.Pool({ connectionString: databaseUrl });
  // Sin este handler, un corte de la BD con clientes inactivos tumba el proceso.
  pool.on("error", (err) =>
    console.error("pool: cliente inactivo falló:", err.message),
  );
  return pool;
}
