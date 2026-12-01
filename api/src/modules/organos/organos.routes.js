import { Router } from 'express'
import { asyncHandler } from '../../lib/async-handler.js'
import { HttpError } from '../../lib/http-errors.js'
import { buscar, obtenerFicha } from './organos.repository.js'

const TIPOS = [
  'corte_electoral',
  'defensoria_universitaria',
  'guarderia',
  'canal_tv',
  'tribunal_justicia',
  'contraloria',
]

export const crearOrganosRouter = ({ pool }) =>
  Router()
    .get(
      '/',
      asyncHandler(async (req, res) => res.json(await buscar(pool, {}))),
    )
    .get(
      '/buscar',
      asyncHandler(async (req, res) => {
        const { q = '', tipo = null } = req.query
        if (typeof q !== 'string' || (tipo !== null && !TIPOS.includes(tipo)))
          throw new HttpError(422, 'DATOS_INVALIDOS', 'Búsqueda no válida')
        res.json(await buscar(pool, { q, tipo }))
      }),
    )
    .get(
      '/:id',
      asyncHandler(async (req, res) => {
        const ficha = /^\d{1,9}$/.test(req.params.id)
          ? await obtenerFicha(pool, Number(req.params.id))
          : undefined
        if (!ficha) throw new HttpError(404, 'NO_ENCONTRADO', 'Ese órgano no existe')
        res.json(ficha)
      }),
    )
