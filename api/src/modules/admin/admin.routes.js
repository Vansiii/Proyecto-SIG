import { Router } from 'express'
import { asyncHandler } from '../../lib/async-handler.js'
import { requireAuth } from '../../middlewares/auth.js'
import { obtenerResumen } from './admin.repository.js'

export const crearAdminRouter = ({ pool, jwtSecret }) =>
  Router()
    .use(requireAuth(jwtSecret))
    .get(
      '/resumen',
      asyncHandler(async (req, res) => res.json(await obtenerResumen(pool))),
    )
