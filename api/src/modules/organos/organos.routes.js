import { Router } from 'express'
import { asyncHandler } from '../../lib/async-handler.js'
import { HttpError } from '../../lib/http-errors.js'
import { requireAuth } from '../../middlewares/auth.js'
import {
  actualizar,
  buscar,
  crear,
  darDeBaja,
  existeNombre,
  listarTodos,
  obtenerFicha,
} from './organos.repository.js'

const TIPOS = [
  'corte_electoral',
  'defensoria_universitaria',
  'guarderia',
  'canal_tv',
  'tribunal_justicia',
  'contraloria',
]

const esId = (id) => /^\d{1,9}$/.test(id)
const noExiste = () => new HttpError(404, 'NO_ENCONTRADO', 'Ese órgano no existe')

// CU-02 paso 6: valida en el borde; devuelve los datos limpios o lanza 422 con el mensaje por campo.
export function validarOrgano(cuerpo = {}) {
  const { nombre, tipo, descripcion, estado } = cuerpo ?? {}
  const campos = {}
  const limpio = typeof nombre === 'string' ? nombre.trim() : ''
  if (!limpio) campos.nombre = 'Escribe el nombre del órgano'
  else if (limpio.length > 120) campos.nombre = 'Máximo 120 caracteres'
  if (!TIPOS.includes(tipo)) campos.tipo = 'Elige un tipo de órgano'
  if (descripcion != null && typeof descripcion !== 'string') campos.descripcion = 'Texto no válido'
  if (estado != null && !['activo', 'inactivo'].includes(estado)) campos.estado = 'Estado no válido'
  if (Object.keys(campos).length)
    throw new HttpError(422, 'DATOS_INVALIDOS', 'Revisa los datos marcados', campos)
  return { nombre: limpio, tipo, descripcion: descripcion?.trim() || null, estado }
}

const duplicado = () =>
  new HttpError(409, 'NOMBRE_DUPLICADO', 'Ya existe un órgano con ese nombre', {
    nombre: 'Ya existe un órgano con ese nombre',
  })

export const crearOrganosRouter = ({ pool, jwtSecret }) => {
  const auth = requireAuth(jwtSecret)
  const usuarioId = (req) => Number(req.usuario.sub)
  // La unicidad también la protege la BD (23505) por si dos guardados compiten.
  const conservarUnicidad =
    (fn) =>
    async (...args) => {
      try {
        return await fn(...args)
      } catch (e) {
        throw e.code === '23505' ? duplicado() : e
      }
    }

  return Router()
    .get(
      '/',
      (req, res, next) => (req.query.todos ? auth(req, res, next) : next()),
      asyncHandler(async (req, res) =>
        res.json(req.query.todos ? await listarTodos(pool) : await buscar(pool, {})),
      ),
    )
    .post(
      '/',
      auth,
      asyncHandler(async (req, res) => {
        const datos = validarOrgano(req.body)
        if (await existeNombre(pool, datos.nombre)) throw duplicado()
        res.status(201).json(await conservarUnicidad(crear)(pool, datos, usuarioId(req)))
      }),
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
        const ficha = esId(req.params.id)
          ? await obtenerFicha(pool, Number(req.params.id))
          : undefined
        if (!ficha) throw noExiste()
        res.json(ficha)
      }),
    )
    .put(
      '/:id',
      auth,
      asyncHandler(async (req, res) => {
        if (!esId(req.params.id)) throw noExiste()
        const id = Number(req.params.id)
        const datos = validarOrgano(req.body)
        if (await existeNombre(pool, datos.nombre, id)) throw duplicado()
        const organo = await conservarUnicidad(actualizar)(pool, id, datos, usuarioId(req))
        if (!organo) throw noExiste()
        res.json(organo)
      }),
    )
    .delete(
      '/:id',
      auth,
      asyncHandler(async (req, res) => {
        if (!esId(req.params.id) || !(await darDeBaja(pool, Number(req.params.id), usuarioId(req))))
          throw noExiste()
        res.status(204).end()
      }),
    )
}
