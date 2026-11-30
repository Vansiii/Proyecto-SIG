import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { asyncHandler } from './lib/async-handler.js'
import { manejarErrores, noEncontrado } from './middlewares/error.js'

export function crearApp({ pool, corsOrigin }) {
  const app = express()
  app.use(helmet())
  app.use(cors({ origin: corsOrigin }))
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

  app.use(noEncontrado)
  app.use(manejarErrores)
  return app
}
