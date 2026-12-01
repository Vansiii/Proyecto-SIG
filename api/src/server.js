import { crearApp } from './app.js'
import { leerEnv } from './config/env.js'
import { crearPool } from './db/pool.js'

const env = leerEnv()
const app = crearApp({
  pool: crearPool(env.databaseUrl),
  corsOrigin: env.corsOrigin,
  jwtSecret: env.jwtSecret,
  jwtExpiresIn: env.jwtExpiresIn,
  uploadsDir: env.uploadsDir,
})
app.listen(env.port, () => console.log(`API en http://localhost:${env.port}`))
