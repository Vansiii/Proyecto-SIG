import { Router } from 'express'
import { asyncHandler } from '../../lib/async-handler.js'
import { HttpError } from '../../lib/http-errors.js'
import { requireAuth } from '../../middlewares/auth.js'
import * as repo from './senderos.repository.js'

const TIPOS_VIA = ['peatonal', 'vehicular', 'escalera', 'rampa']
// T-088: también las entradas del campus (D7: sin órgano), para revisar las que vinieron de OSM.
const TIPOS_PUNTO = ['extintor', 'centro_medico', 'entrada']
const esId = (id) => /^\d{1,9}$/.test(id)
const numero = (n) => typeof n === 'number' && Number.isFinite(n)
const esPosicion = (c) => Array.isArray(c) && c.length >= 2 && numero(c[0]) && numero(c[1])
const texto = (t) => (typeof t === 'string' && t.trim() ? t.trim() : null)

const noExiste = (que) => new HttpError(404, 'NO_ENCONTRADO', `Ese ${que} no existe`)
const fuera = () =>
  new HttpError(
    422,
    'FUERA_DEL_CAMPUS',
    'La geometría queda fuera del campus. Corrígela dentro del contorno punteado.',
  )
const invalida = (motivo) =>
  new HttpError(422, 'GEOMETRIA_INVALIDA', 'La geometría no es válida. Revisa sus vértices.', {
    geometry: motivo,
  })

function leer(cuerpo, tipoGeom) {
  const { nombre, geometry: g } = cuerpo ?? {}
  const campos = {}
  if (nombre != null && (typeof nombre !== 'string' || nombre.trim().length > 80))
    campos.nombre = 'Hasta 80 caracteres'
  const linea = tipoGeom === 'LineString'
  if (
    g?.type !== tipoGeom ||
    !(linea
      ? Array.isArray(g.coordinates) && g.coordinates.length >= 2 && g.coordinates.every(esPosicion)
      : esPosicion(g.coordinates))
  )
    campos.geometry = linea
      ? 'Dibuja una línea de al menos dos vértices'
      : 'Marca el punto en el mapa'
  if (linea && !TIPOS_VIA.includes(cuerpo?.tipoVia)) campos.tipoVia = 'Elige el tipo de vía'
  if (!linea && !TIPOS_PUNTO.includes(cuerpo?.tipo))
    campos.tipo = 'Elige extintor, centro médico o entrada'
  if (!linea && !texto(nombre)) campos.nombre = 'Escribe el nombre o una referencia'
  if (Object.keys(campos).length)
    throw new HttpError(422, 'DATOS_INVALIDOS', 'Revisa los datos marcados', campos)
  return { nombre: texto(nombre), tipoVia: cuerpo.tipoVia, tipo: cuerpo.tipo, geometry: g }
}

// BEGIN … COMMIT; un GeoJSON que PostGIS no logra leer (clase XX o 22) es una geometría inválida.
async function enTransaccion(pool, fn) {
  const db = await pool.connect()
  try {
    await db.query('BEGIN')
    const r = await fn(db)
    await db.query('COMMIT')
    return r
  } catch (e) {
    await db.query('ROLLBACK').catch(() => {})
    if (!(e instanceof HttpError) && typeof e.code === 'string' && /^(XX|22)/.test(e.code))
      throw invalida(e.message)
    throw e
  } finally {
    db.release()
  }
}

// CU-11. Cada escritura de sendero reconstruye la topología en su misma transacción (S4).
export const crearSenderosRouter = ({ pool, jwtSecret }) => {
  const escribir = (id) =>
    asyncHandler(async (req, res) => {
      const idParam = id(req)
      if (idParam === false) throw noExiste('sendero')
      const datos = leer(req.body, 'LineString')
      const feature = await enTransaccion(pool, async (db) => {
        await repo.bloquearRed(db)
        const v = await repo.validarGeometria(db, datos.geometry)
        if (!v.valido) throw invalida('Línea vacía o que se cruza consigo misma')
        if (!v.dentro) throw fuera()
        const idS = idParam ?? (await repo.insertarSendero(db, datos))
        if (idParam && !(await repo.actualizarSendero(db, idParam, datos)))
          throw noExiste('sendero')
        await repo.rehacerRed(db, idS)
        return repo.leerSendero(db, idS)
      })
      // A1: se guarda igual, con aviso.
      const advertencias = feature.properties.aislado
        ? [{ codigo: 'SENDERO_AISLADO', idSendero: feature.properties.idSendero }]
        : []
      res.status(idParam ? 200 : 201).json({ ...feature, advertencias })
    })

  return Router()
    .use(requireAuth(jwtSecret))
    .get(
      '/',
      asyncHandler(async (req, res) => res.json(await repo.listarSenderos(pool))),
    )
    .get(
      '/salud',
      asyncHandler(async (req, res) => res.json(await repo.saludRed(pool))),
    )
    .get(
      '/:id',
      asyncHandler(async (req, res) => {
        const f = esId(req.params.id) && (await repo.leerSendero(pool, Number(req.params.id)))
        if (!f) throw noExiste('sendero')
        res.json(f)
      }),
    )
    .post(
      '/',
      escribir(() => null),
    )
    .put(
      '/:id',
      escribir((req) => esId(req.params.id) && Number(req.params.id)),
    )
    .delete(
      '/:id',
      asyncHandler(async (req, res) => {
        if (!esId(req.params.id)) throw noExiste('sendero')
        await enTransaccion(pool, async (db) => {
          await repo.bloquearRed(db)
          if (!(await repo.borrarSendero(db, Number(req.params.id)))) throw noExiste('sendero')
          await repo.rehacerRed(db, null)
        })
        res.status(204).end()
      }),
    )
}

// CU-11 paso 4 y A2: extintores, centros médicos y entradas generales del campus (T-088).
export const crearPuntosRouter = ({ pool, jwtSecret }) => {
  const escribir = (id) =>
    asyncHandler(async (req, res) => {
      const idParam = id(req)
      if (idParam === false) throw noExiste('punto')
      const datos = leer(req.body, 'Point')
      const feature = await enTransaccion(pool, async (db) => {
        if (!(await repo.puntoDentro(db, datos.geometry))) throw fuera()
        return repo.guardarPunto(db, idParam, datos)
      })
      if (!feature) throw noExiste('punto')
      res.status(idParam ? 200 : 201).json(feature)
    })

  return Router()
    .use(requireAuth(jwtSecret))
    .get(
      '/',
      asyncHandler(async (req, res) => res.json(await repo.listarPuntos(pool))),
    )
    .post(
      '/',
      escribir(() => null),
    )
    .put(
      '/:id',
      escribir((req) => esId(req.params.id) && Number(req.params.id)),
    )
    .delete(
      '/:id',
      asyncHandler(async (req, res) => {
        if (!esId(req.params.id) || !(await repo.borrarPunto(pool, Number(req.params.id))))
          throw noExiste('punto')
        res.status(204).end()
      }),
    )
}
