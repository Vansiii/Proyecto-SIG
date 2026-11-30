// Uso: npm run crear-admin -- --correo x@uagrm.edu.bo --nombre "Nombre Apellido"
// La contraseña se lee por stdin (oculta en terminal; también acepta una línea por pipe).
import bcrypt from "bcrypt";
import { parseArgs } from "node:util";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import { crearPool } from "../src/db/pool.js";

const { values } = parseArgs({
  options: { correo: { type: "string" }, nombre: { type: "string" } },
});
if (!values.correo || !values.nombre) {
  console.error(
    'Uso: npm run crear-admin -- --correo <correo> --nombre "<nombre>"',
  );
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  console.error("Falta DATABASE_URL (npm run crear-admin carga api/.env)");
  process.exit(1);
}

function pedirContrasena() {
  let mudo = false;
  const salida = new Writable({
    write: (c, e, cb) => (mudo || process.stdout.write(c), cb()),
  });
  const rl = createInterface({
    input: process.stdin,
    output: salida,
    terminal: process.stdin.isTTY,
  });
  return new Promise((resolve) => {
    process.stdout.write("Contraseña (mín. 10 caracteres): ");
    mudo = true;
    rl.question("", (r) => {
      rl.close();
      process.stdout.write("\n");
      resolve(r);
    });
  });
}

const contrasena = await pedirContrasena();
if (contrasena.length < 10) {
  console.error("La contraseña debe tener al menos 10 caracteres");
  process.exit(1);
}

const pool = crearPool(process.env.DATABASE_URL);
try {
  const hash = await bcrypt.hash(contrasena, 10);
  const { rows } = await pool.query(
    "INSERT INTO usuario (nombre, correo, contrasena_hash) VALUES ($1, lower($2), $3) RETURNING id_usuario",
    [values.nombre, values.correo, hash],
  );
  console.log(
    `Administrador creado (id ${rows[0].id_usuario}): ${values.correo.toLowerCase()}`,
  );
} catch (err) {
  console.error(
    err.code === "23505" ? "Ya existe un usuario con ese correo" : err.message,
  );
  process.exitCode = 1;
} finally {
  await pool.end();
}
