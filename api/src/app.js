import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { asyncHandler } from './lib/async-handler.js'
import { crearAdminRouter } from './modules/admin/admin.routes.js'
import { crearAuthRouter } from './modules/auth/auth.routes.js'
import { crearAmbientesRouter, crearGeometriaRouter } from './modules/geometria/geometria.routes.js'
import { crearOrganosRouter } from './modules/organos/organos.routes.js'
import { crearCampusRouter } from './modules/campus/campus.routes.js'
import { crearCapasRouter } from './modules/capas/capas.routes.js'
import { crearPuntosRouter, crearSenderosRouter } from './modules/senderos/senderos.routes.js'
import { crearReportesRouter } from './modules/reportes/reportes.routes.js'
import { crearInteropRouter } from './modules/interop/interop.routes.js'
import { crearCapasExternasRouter } from './modules/capas-externas/capas-externas.routes.js'
import { crearExportarRouter } from './modules/exportar/exportar.routes.js'
import { crearRutasRouter } from './modules/rutas/rutas.routes.js'
import { manejarErrores, noEncontrado } from './middlewares/error.js'

export function crearApp({
  pool,
  corsOrigin,
  jwtSecret,
  jwtExpiresIn = '8h',
  limiteLogin,
  uploadsDir = 'uploads',
  interop,
  trustProxy,
}) {
  const app = express()
  // Detrás de Nginx (T-061): sin esto el límite del login cuenta la IP del proxy, no la del cliente.
  if (trustProxy) app.set('trust proxy', trustProxy)
  app.use(helmet())
  app.use(cors({ origin: corsOrigin, exposedHeaders: ['Content-Disposition'] }))
  app.use(express.json({ limit: '1mb' }))

  app.get(
    '/api/health',
    asyncHandler(async (req, res) => {
      try {
        await pool.query('SELECT 1')
        res.json({ estado: 'ok', bd: 'ok' })
      } catch {
        res.status(503).json({ estado: 'degradado', bd: 'caida' })
      }
    }),
  )

  app.use('/uploads', express.static(uploadsDir, { maxAge: '1h' }))
  app.use('/api/auth', crearAuthRouter({ pool, jwtSecret, jwtExpiresIn, limiteLogin }))

  app.use('/api/admin', crearAdminRouter({ pool, jwtSecret }))
  app.use('/api/organos', crearGeometriaRouter({ pool, jwtSecret }))
  app.use('/api/ambientes', crearAmbientesRouter({ pool, jwtSecret }))
  app.use('/api/organos', crearOrganosRouter({ pool, jwtSecret, uploadsDir }))
  app.use('/api/capas', crearCapasRouter({ pool }))
  app.use('/api/campus', crearCampusRouter({ pool }))
  app.use('/api/senderos', crearSenderosRouter({ pool, jwtSecret }))
  app.use('/api/puntos', crearPuntosRouter({ pool, jwtSecret }))
  app.use('/api/rutas', crearRutasRouter({ pool }))
  app.use('/api/reportes', crearReportesRouter({ pool, jwtSecret }))
  app.use('/api/interop', crearInteropRouter({ pool, jwtSecret, interop }))
  app.use('/api/exportar', crearExportarRouter({ pool, jwtSecret, interop }))
  app.use('/api/capas-externas', crearCapasExternasRouter({ pool, jwtSecret }))

  app.use(noEncontrado)
  app.use(manejarErrores)
  return app
}
