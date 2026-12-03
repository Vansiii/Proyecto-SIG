import { Router } from 'express'
import jwt from 'jsonwebtoken'
import { asyncHandler } from '../../lib/async-handler.js'
import { HttpError } from '../../lib/http-errors.js'
import { requireAuth } from '../../middlewares/auth.js'
import {
  actualizarCapa,
  camposDeCapa,
  eliminarCapa,
  geojsonCapa,
  listarCapas,
} from './capas-externas.repository.js'

const noExiste = () => new HttpError(404, 'NO_ENCONTRADO', 'La capa no existe')
const invalido = (campos) =>
  new HttpError(422, 'DATOS_INVALIDOS', 'Revisa los datos marcados', campos)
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

// bbox=minLng,minLat,maxLng,maxLat (T-072 S5). Sin parámetro = toda la capa.
function leerBbox(valor) {
  if (valor === undefined) return null
  const n = typeof valor === 'string' ? valor.split(',') : []
  const v = n.length === 4 && n.every((x) => /^-?\d+(\.\d+)?$/.test(x)) ? n.map(Number) : null
  if (
    !v ||
    v[0] > v[2] ||
    v[1] > v[3] ||
    Math.abs(v[0]) > 180 ||
    Math.abs(v[2]) > 180 ||
    Math.abs(v[1]) > 90 ||
    Math.abs(v[3]) > 90
  )
    throw invalido({ bbox: 'Usa minLng,minLat,maxLng,maxLat' })
  return v
}

const HEX = /^#[0-9a-fA-F]{6}$/
const texto = (v, max) => typeof v === 'string' && v.trim().length > 0 && v.trim().length <= max

// T-073 S2: valida solo lo que llega; devuelve los cambios limpios.
async function leerCambios(pool, id, cuerpo = {}) {
  const campos = {}
  const cambios = {}
  if ('nombre' in cuerpo) {
    if (texto(cuerpo.nombre, 120)) cambios.nombre = cuerpo.nombre.trim()
    else campos.nombre = 'Escribe un nombre de hasta 120 caracteres'
  }
  if ('grupoOrigen' in cuerpo) {
    const g = cuerpo.grupoOrigen
    if (g === null || g === '') cambios.grupoOrigen = null
    else if (texto(g, 120)) cambios.grupoOrigen = g.trim()
    else campos.grupoOrigen = 'Hasta 120 caracteres'
  }
  if ('visiblePublico' in cuerpo) {
    if (typeof cuerpo.visiblePublico === 'boolean') cambios.visiblePublico = cuerpo.visiblePublico
    else campos.visiblePublico = 'Debe ser verdadero o falso'
  }
  if ('estilo' in cuerpo) {
    const { color, opacidad, grosor, ...resto } = cuerpo.estilo ?? {}
    const estilo = {}
    if (cuerpo.estilo === null || typeof cuerpo.estilo !== 'object' || Object.keys(resto).length)
      campos.estilo = 'Solo color, opacidad y grosor'
    else {
      if (color !== undefined) {
        if (typeof color === 'string' && HEX.test(color)) estilo.color = color
        else campos['estilo.color'] = 'Usa un color #RRGGBB'
      }
      if (opacidad !== undefined) {
        if (typeof opacidad === 'number' && opacidad >= 0 && opacidad <= 1)
          estilo.opacidad = opacidad
        else campos['estilo.opacidad'] = 'Entre 0 y 1'
      }
      if (grosor !== undefined) {
        if (Number.isInteger(grosor) && grosor >= 1 && grosor <= 8) estilo.grosor = grosor
        else campos['estilo.grosor'] = 'Entero entre 1 y 8'
      }
      if (Object.keys(estilo).length) cambios.estilo = estilo
    }
  }
  if ('campoEtiqueta' in cuerpo) {
    const c = cuerpo.campoEtiqueta
    if (c === null || c === '') cambios.campoEtiqueta = null
    else if (typeof c === 'string' && (await camposDeCapa(pool, id))?.includes(c))
      cambios.campoEtiqueta = c
    else campos.campoEtiqueta = 'Elige un campo de la capa'
  }
  if (Object.keys(campos).length) throw invalido(campos)
  if (!Object.keys(cambios).length) throw invalido({ cuerpo: 'No hay nada que cambiar' })
  return cambios
}

// CU-06/08 ext. (T-072: lectura pública) y CU-12 (T-073: mantenimiento, 🔒).
export const crearCapasExternasRouter = ({ pool, jwtSecret }) =>
  Router()
    .get(
      '/',
      asyncHandler(async (req, res) =>
        res.json(await listarCapas(pool, !conSesion(req, jwtSecret))),
      ),
    )
    .get(
      '/:id/geojson',
      asyncHandler(async (req, res) => {
        const id = leerId(req)
        const fc = await geojsonCapa(pool, id, !conSesion(req, jwtSecret), leerBbox(req.query.bbox))
        if (!fc) throw noExiste()
        res.json(fc)
      }),
    )
    .put(
      '/:id',
      requireAuth(jwtSecret),
      asyncHandler(async (req, res) => {
        const id = leerId(req)
        const capa = await actualizarCapa(pool, id, await leerCambios(pool, id, req.body))
        if (!capa) throw noExiste()
        res.json(capa)
      }),
    )
    .delete(
      '/:id',
      requireAuth(jwtSecret),
      asyncHandler(async (req, res) => {
        if ((await eliminarCapa(pool, leerId(req))) === null) throw noExiste()
        res.status(204).end()
      }),
    )
