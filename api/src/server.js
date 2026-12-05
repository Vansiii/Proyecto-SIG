import { crearApp } from './app.js'
import { leerEnv } from './config/env.js'
import { crearAdminInicial } from './db/adminInicial.js'
import { crearPool } from './db/pool.js'
import { programarLimpieza, RAIZ } from './modules/interop/archivos.js'

const env = leerEnv()
const pool = crearPool(env.databaseUrl)
// Despliegue sin consola: primer admin desde ADMIN_CORREO / ADMIN_NOMBRE / ADMIN_CLAVE (solo si no hay usuarios).
crearAdminInicial(pool, {
  correo: process.env.ADMIN_CORREO,
  nombre: process.env.ADMIN_NOMBRE,
  clave: process.env.ADMIN_CLAVE,
})
  .then((r) => r === 'creado' && console.log('Administrador inicial creado'))
  .catch((e) => console.error(`Administrador inicial: ${e.message}`))
const app = crearApp({
  pool,
  corsOrigin: env.corsOrigin,
  jwtSecret: env.jwtSecret,
  jwtExpiresIn: env.jwtExpiresIn,
  uploadsDir: env.uploadsDir,
  interop: env.interop,
  trustProxy: env.trustProxy,
})
programarLimpieza(env.interop.raiz ?? RAIZ)
app.listen(env.port, () => console.log(`API en http://localhost:${env.port}`))
