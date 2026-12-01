import { Router } from 'express'
import { asyncHandler } from '../../lib/async-handler.js'
import { obtenerCapas } from './capas.repository.js'

export const crearCapasRouter = ({ pool }) =>
  Router().get(
    '/',
    asyncHandler(async (req, res) => res.json(await obtenerCapas(pool))),
  )
