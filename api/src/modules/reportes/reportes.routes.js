import { Router } from 'express'
import { asyncHandler } from '../../lib/async-handler.js'
import { requireAuth } from '../../middlewares/auth.js'
import { obtenerInfraestructura } from './reportes.repository.js'

// ponytail: solo JSON; ?formato=pdf|xlsx llega con T-051.
export const crearReportesRouter = ({ pool, jwtSecret }) =>
  Router()
    .use(requireAuth(jwtSecret))
    .get(
      '/infraestructura',
      asyncHandler(async (req, res) => res.json(await obtenerInfraestructura(pool))),
    )
