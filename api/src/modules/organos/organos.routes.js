import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import express, { Router } from 'express'
import sharp from 'sharp'
import { asyncHandler } from '../../lib/async-handler.js'
import { HttpError } from '../../lib/http-errors.js'
import { errorCorreo, errorTelefono, normalizarTelefono } from '../../lib/validadores.js'
import { requireAuth } from '../../middlewares/auth.js'
import {
  actualizar,
  buscar,
  crear,
  darDeBaja,
  existeNombre,
  guardarFoto,
  listarTodos,
  obtenerFicha,
  organoEnDireccion,
} from './organos.repository.js'

// CU-08 A1 (T-013): radio de búsqueda y medio ancho del cono de visión.
export const CERCANO = { radioM: 150, toleranciaGrados: 30 }

// Número decimal finito dentro de [min, max]; '' y '1e3' no pasan (Number('') sería 0).
const numeroEn = (valor, min, max) => {
  if (typeof valor !== 'string' || !/^-?\d+(\.\d+)?$/.test(valor)) return null
  const n = Number(valor)
  return n >= min && n <= max ? n : null
}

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
  const atributos = validarAtributos(cuerpo, campos)
  if (Object.keys(campos).length)
    throw new HttpError(422, 'DATOS_INVALIDOS', 'Revisa los datos marcados', campos)
  return {
    nombre: limpio,
    tipo,
    descripcion: descripcion === undefined ? undefined : descripcion?.trim() || null,
    estado,
    ...atributos,
  }
}

const LARGOS = { responsable: 120, horario: 120, servicios: 2000, bloque: 40 }

// CU-04 paso 5. Solo valida las claves presentes; vacío = borrar el dato (null). `campos` acumula errores.
function validarAtributos(cuerpo, campos) {
  const salida = {}
  for (const k of ['responsable', 'horario', 'telefono', 'correo', 'servicios', 'bloque']) {
    if (cuerpo[k] === undefined) continue
    if (cuerpo[k] !== null && typeof cuerpo[k] !== 'string') {
      campos[k] = 'Texto no válido'
      continue
    }
    const valor = cuerpo[k]?.trim() || null
    salida[k] = valor
    if (valor === null) continue
    const error =
      k === 'telefono'
        ? errorTelefono(valor)
        : k === 'correo'
          ? errorCorreo(valor)
          : valor.length > LARGOS[k]
            ? `Máximo ${LARGOS[k]} caracteres`
            : null
    if (error) campos[k] = error
    else if (k === 'telefono') salida[k] = normalizarTelefono(valor)
  }
  return salida
}

const duplicado = () =>
  new HttpError(409, 'NOMBRE_DUPLICADO', 'Ya existe un órgano con ese nombre', {
    nombre: 'Ya existe un órgano con ese nombre',
  })

const TIPOS_IMAGEN = ['image/jpeg', 'image/png', 'image/webp']

export const crearOrganosRouter = ({ pool, jwtSecret, uploadsDir }) => {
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

  return (
    Router()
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
      // CU-08 A1: ficha del órgano al que apunta el celular. Sin `rumbo` (sin brújula, S3): el más cercano.
      .get(
        '/cercano',
        asyncHandler(async (req, res) => {
          const lat = numeroEn(req.query.lat, -90, 90)
          const lng = numeroEn(req.query.lng, -180, 180)
          const sinRumbo = req.query.rumbo === undefined
          const rumbo = sinRumbo ? null : numeroEn(req.query.rumbo, 0, 360)
          if (lat === null || lng === null || (!sinRumbo && rumbo === null))
            throw new HttpError(422, 'DATOS_INVALIDOS', 'Ubicación o rumbo no válidos')
          const hallado = await organoEnDireccion(pool, { lng, lat, rumbo, ...CERCANO })
          const ficha = hallado && (await obtenerFicha(pool, hallado.idOrgano))
          if (!ficha)
            throw new HttpError(
              404,
              'SIN_ORGANO_CERCANO',
              `No hay un órgano especial a menos de ${CERCANO.radioM} m en esa dirección`,
            )
          res.json({ ...ficha, distanciaM: Math.round(hallado.distanciaM) })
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
      // CU-04 foto: ≤ 3 MB (el 413 lo da el parser), solo JPG/PNG/WebP; se guarda como WebP de ≤ 1600 px.
      .post(
        '/:id/foto',
        auth,
        express.raw({ type: TIPOS_IMAGEN, limit: '3mb' }),
        asyncHandler(async (req, res) => {
          if (!esId(req.params.id)) throw noExiste()
          if (!Buffer.isBuffer(req.body) || !req.body.length)
            throw new HttpError(415, 'FORMATO_NO_ADMITIDO', 'Sube una imagen JPG, PNG o WebP')
          const id = Number(req.params.id)
          let webp
          try {
            webp = await sharp(req.body)
              .rotate()
              .resize(1600, 1600, { fit: 'inside', withoutEnlargement: true })
              .webp({ quality: 82 })
              .toBuffer()
          } catch {
            throw new HttpError(415, 'IMAGEN_INVALIDA', 'No pudimos leer esa imagen')
          }
          // ?v= evita que el navegador muestre la foto anterior (mismo nombre de archivo).
          const ruta = `/uploads/organo-${id}.webp?v=${Date.now()}`
          const foto = await guardarFoto(pool, id, ruta, usuarioId(req))
          if (!foto) throw noExiste()
          await mkdir(uploadsDir, { recursive: true })
          await writeFile(path.join(uploadsDir, `organo-${id}.webp`), webp)
          res.json(foto)
        }),
      )
      .delete(
        '/:id',
        auth,
        asyncHandler(async (req, res) => {
          if (
            !esId(req.params.id) ||
            !(await darDeBaja(pool, Number(req.params.id), usuarioId(req)))
          )
            throw noExiste()
          res.status(204).end()
        }),
      )
  )
}
