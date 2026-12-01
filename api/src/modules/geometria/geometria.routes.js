import { Router } from 'express'
import { asyncHandler } from '../../lib/async-handler.js'
import { HttpError } from '../../lib/http-errors.js'
import { requireAuth } from '../../middlewares/auth.js'
import {
  actualizarUbicacion,
  clasificarAmbiente,
  leerGeometria,
  organoExiste,
  puntoDentro,
  sincronizarAmbientes,
  sincronizarPuntos,
  validarPoligono,
} from './geometria.repository.js'

const TIPOS_PUNTO = ['entrada', 'extintor', 'centro_medico', 'servicio']
const noExiste = () => new HttpError(404, 'NO_ENCONTRADO', 'Ese órgano no existe')
const esId = (id) => /^\d{1,9}$/.test(id)
const numero = (n) => typeof n === 'number' && Number.isFinite(n)
const esPosicion = (c) => Array.isArray(c) && c.length >= 2 && numero(c[0]) && numero(c[1])

const invalida = (capa, indice, motivo, codigo = 'GEOMETRIA_INVALIDA') =>
  new HttpError(
    422,
    codigo,
    codigo === 'FUERA_DEL_CAMPUS'
      ? 'La geometría queda fuera del campus. Corrígela dentro del contorno punteado.'
      : 'La geometría no es válida. Revisa que no se cruce consigo misma.',
    { capa, indice: String(indice), motivo },
  )

// Forma mínima antes de tocar la BD: FeatureCollection de Polygon / Point con coordenadas numéricas.
function leerColeccion(fc, capa, tipo) {
  if (fc == null) return []
  if (fc.type !== 'FeatureCollection' || !Array.isArray(fc.features))
    throw new HttpError(422, 'DATOS_INVALIDOS', `«${capa}» debe ser una FeatureCollection`)
  return fc.features.map((f, i) => {
    const g = f?.geometry
    const bien =
      g?.type === tipo &&
      (tipo === 'Point'
        ? esPosicion(g.coordinates)
        : Array.isArray(g.coordinates) &&
          g.coordinates.length > 0 &&
          g.coordinates.every(
            (anillo) => Array.isArray(anillo) && anillo.length >= 4 && anillo.every(esPosicion),
          ))
    if (!bien) throw invalida(capa, i, `Se esperaba un ${tipo} con coordenadas válidas`)
    const id = f.properties?.[capa === 'ambientes' ? 'idAmbiente' : 'idPunto']
    return { id: Number.isInteger(id) ? id : null, tipo: f.properties?.tipo, geometry: g }
  })
}

// CU-03. Reemplaza la geometría del órgano en una transacción: o se guarda todo o nada.
export const crearGeometriaRouter = ({ pool, jwtSecret }) => {
  const auth = requireAuth(jwtSecret)
  return Router()
    .get(
      '/:id/geometria',
      auth,
      asyncHandler(async (req, res) => {
        if (!esId(req.params.id) || !(await organoExiste(pool, Number(req.params.id))))
          throw noExiste()
        res.json(await leerGeometria(pool, Number(req.params.id)))
      }),
    )
    .put(
      '/:id/geometria',
      auth,
      asyncHandler(async (req, res) => {
        if (!esId(req.params.id)) throw noExiste()
        const id = Number(req.params.id)
        const poligonos = leerColeccion(req.body?.ambientes, 'ambientes', 'Polygon')
        const puntos = leerColeccion(req.body?.puntos, 'puntos', 'Point')
        puntos.forEach((p, i) => {
          if (!TIPOS_PUNTO.includes(p.tipo)) throw invalida('puntos', i, 'Elige el tipo del punto')
        })

        const db = await pool.connect()
        try {
          await db.query('BEGIN')
          if (!(await organoExiste(db, id))) throw noExiste()
          for (const [i, p] of poligonos.entries()) {
            const r = await validarPoligono(db, p.geometry)
            if (!r.valido) throw invalida('ambientes', i, r.motivo)
            if (!r.dentro)
              throw invalida('ambientes', i, 'Fuera del límite del campus', 'FUERA_DEL_CAMPUS')
          }
          for (const [i, p] of puntos.entries())
            if (!(await puntoDentro(db, p.geometry)))
              throw invalida('puntos', i, 'Fuera del límite del campus', 'FUERA_DEL_CAMPUS')
          await sincronizarAmbientes(db, id, poligonos)
          await sincronizarPuntos(db, id, puntos)
          await actualizarUbicacion(db, id, Number(req.usuario.sub))
          const resultado = await leerGeometria(db, id)
          await db.query('COMMIT')
          res.json({
            ambientes: resultado.ambientes,
            puntos: resultado.puntos,
            superficieTotalM2: resultado.ambientes.features.reduce(
              (s, f) => s + (f.properties.superficieM2 ?? 0),
              0,
            ),
          })
        } catch (e) {
          await db.query('ROLLBACK').catch(() => {})
          if (e instanceof HttpError) throw e
          // Un GeoJSON que PostGIS no logra leer (error de clase XX o 22) es una geometría inválida.
          throw typeof e.code === 'string' && /^(XX|22)/.test(e.code)
            ? invalida('ambientes', 0, e.message)
            : e
        } finally {
          db.release()
        }
      }),
    )
}

const TIPOS_AMBIENTE = ['oficina', 'sala_atencion', 'sala_cuidado_infantil', 'estudio_tv', 'otro']
const CLASES = ['pequeno', 'mediano', 'grande']

// CU-05: asignar o confirmar el tipo de ambiente y su clasificación.
export const crearAmbientesRouter = ({ pool, jwtSecret }) =>
  Router().put(
    '/:id',
    requireAuth(jwtSecret),
    asyncHandler(async (req, res) => {
      const { tipoAmbiente, clasificacion } = req.body ?? {}
      const campos = {
        ...(TIPOS_AMBIENTE.includes(tipoAmbiente)
          ? {}
          : { tipoAmbiente: 'Elige el tipo de ambiente' }),
        ...(CLASES.includes(clasificacion) ? {} : { clasificacion: 'Elige la clasificación' }),
      }
      if (Object.keys(campos).length)
        throw new HttpError(422, 'DATOS_INVALIDOS', 'Revisa los datos marcados', campos)
      const ambiente = esId(req.params.id)
        ? await clasificarAmbiente(pool, Number(req.params.id), { tipoAmbiente, clasificacion })
        : undefined
      if (!ambiente) throw new HttpError(404, 'NO_ENCONTRADO', 'Ese ambiente no existe')
      res.json(ambiente)
    }),
  )
