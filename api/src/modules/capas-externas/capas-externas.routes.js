import { Router } from 'express'
import jwt from 'jsonwebtoken'
import { asyncHandler } from '../../lib/async-handler.js'
import { HttpError } from '../../lib/http-errors.js'
import { requireAuth } from '../../middlewares/auth.js'
import { cambiarVisibilidad, geojsonCapa } from './capas-externas.repository.js'

const noExiste = () => new HttpError(404, 'NO_ENCONTRADO', 'La capa no existe')
const leerId = (req) => {
  const id = Number(req.params.id)
  if (!Number.isInteger(id) || id < 1) throw noExiste()
  return id
}
// Sesión opcional: con un token válido se ven también las capas no publicadas.
const conSesion = (req, secret) => {
  const [esquema, token] = (req.headers.authorization ?? '').split(' ')
  if (esquema !== 'Bearer' || !token) return false
  try {
    return Boolean(jwt.verify(token, secret, { algorithms: ['HS256'] }))
  } catch {
    return false
  }
}

// Mínimo de T-072/T-073 que pide el resumen de T-071 (S4). Esas tareas amplían este módulo.
export const crearCapasExternasRouter = ({ pool, jwtSecret }) =>
  Router()
    .get(
      '/:id/geojson',
      asyncHandler(async (req, res) => {
        const fc = await geojsonCapa(pool, leerId(req), !conSesion(req, jwtSecret))
        if (!fc) throw noExiste()
        res.json(fc)
      }),
    )
    .put(
      '/:id',
      requireAuth(jwtSecret),
      asyncHandler(async (req, res) => {
        const id = leerId(req)
        const { visiblePublico } = req.body ?? {}
        if (typeof visiblePublico !== 'boolean')
          throw new HttpError(422, 'DATOS_INVALIDOS', 'Revisa los datos', { visiblePublico: 'Debe ser verdadero o falso' })
        const capa = await cambiarVisibilidad(pool, id, visiblePublico)
        if (!capa) throw noExiste()
        res.json(capa)
      }),
    )
