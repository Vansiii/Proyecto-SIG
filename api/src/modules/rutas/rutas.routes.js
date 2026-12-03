import { Router } from 'express'
import { asyncHandler } from '../../lib/async-handler.js'
import { featureCollection } from '../../lib/geojson.js'
import { HttpError } from '../../lib/http-errors.js'
import { generarPasos } from './pasos.js'
import * as repo from './rutas.repository.js'

// D9: velocidad a pie. El radio de seguridad (30 m, STEERING) vive en fn_ruta_corta.
export const VELOCIDAD_MS = 1.2
const ACCESO_LEJANO_M = 50

const decimal = (s) => (typeof s === 'string' && /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : null)
function leerOrigen(valor) {
  const [lng, lat, resto] = typeof valor === 'string' ? valor.split(',') : []
  const x = decimal(lng)
  const y = decimal(lat)
  if (resto !== undefined || x == null || y == null || Math.abs(x) > 180 || Math.abs(y) > 90)
    throw new HttpError(422, 'DATOS_INVALIDOS', 'Revisa los datos marcados', {
      origen: 'Usa «lng,lat», por ejemplo -63.19,-17.77',
    })
  return { lng: x, lat: y }
}

const sinCamino = () =>
  new HttpError(
    404,
    'SIN_CAMINO',
    'No hay un camino por los senderos hasta ese órgano. Prueba con otro punto de inicio.',
  )

// CU-09. Pública: no escribe nada.
export const crearRutasRouter = ({ pool }) =>
  Router()
    // Entradas del campus para el selector de origen (S1).
    .get(
      '/entradas',
      asyncHandler(async (req, res) => {
        const e = await repo.entradasCampus(pool)
        res.json(
          featureCollection(
            e.map(({ lng, lat, ...p }) => ({
              ...p,
              geom: { type: 'Point', coordinates: [lng, lat] },
            })),
          ),
        )
      }),
    )
    .get(
      '/',
      asyncHandler(async (req, res) => {
        const origenPedido = leerOrigen(req.query.origen)
        if (!/^\d{1,9}$/.test(String(req.query.destino ?? '')))
          throw new HttpError(422, 'DATOS_INVALIDOS', 'Revisa los datos marcados', {
            destino: 'Indica el id del órgano',
          })
        const avisos = []
        let origen = origenPedido
        let desdeEntrada = null
        // A1: fuera de la Ciudad Universitaria se parte de la entrada más cercana.
        if (!(await repo.estaEnCampus(pool, origen.lng, origen.lat))) {
          desdeEntrada = await repo.entradaCampusMasCercana(pool, origen.lng, origen.lat)
          if (!desdeEntrada)
            throw new HttpError(
              422,
              'SIN_ENTRADAS',
              'Estás fuera del campus y aún no hay entradas registradas. Elige el inicio dentro del campus.',
            )
          origen = { lng: desdeEntrada.lng, lat: desdeEntrada.lat }
          avisos.push({
            codigo: 'ORIGEN_FUERA_DEL_CAMPUS',
            texto: `Estás fuera de la Ciudad Universitaria: la ruta parte de ${desdeEntrada.nombre ?? 'la entrada más cercana'}.`,
          })
        }
        const destino = await repo.destinoDelOrgano(
          pool,
          Number(req.query.destino),
          origen.lng,
          origen.lat,
        )
        if (!destino) throw new HttpError(404, 'NO_ENCONTRADO', 'Ese órgano no existe')
        if (destino.sinUbicacion)
          throw new HttpError(404, 'SIN_UBICACION', 'Ese órgano aún no tiene ubicación en el mapa')
        const r = await repo.rutaCorta(pool, origen, destino)
        if (!r) throw sinCamino()
        if (r.accesoOrigenM > ACCESO_LEJANO_M)
          avisos.push({
            codigo: 'ORIGEN_LEJOS_DE_LA_RED',
            texto: `Tu punto está a ${Math.round(r.accesoOrigenM)} m del sendero más cercano: el primer tramo va en línea recta.`,
          })
        res.json({
          ruta: { type: 'Feature', geometry: r.geom, properties: {} },
          distanciaM: Math.round(r.distanciaM * 10) / 10,
          tiempoMin: Math.max(1, Math.round(r.distanciaM / VELOCIDAD_MS / 60)),
          seguridad: r.seguridad,
          pasos: generarPasos(r.tramos, {
            accesoOrigenM: r.accesoOrigenM,
            accesoDestinoM: r.accesoDestinoM,
            destino: destino.nombre,
          }),
          origen: { ...origen, desdeEntrada: desdeEntrada?.nombre ?? null },
          destino: {
            idOrgano: destino.idOrgano,
            nombre: destino.nombre,
            lng: destino.lng,
            lat: destino.lat,
          },
          avisos,
        })
      }),
    )
