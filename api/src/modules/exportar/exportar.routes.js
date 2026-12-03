import { readFile } from 'node:fs/promises'
import { Router } from 'express'
import jwt from 'jsonwebtoken'
import { asyncHandler } from '../../lib/async-handler.js'
import { HttpError } from '../../lib/http-errors.js'
import { geojsonCapa, listarCapas } from '../capas-externas/capas-externas.repository.js'
import { NOMBRES_CAPAS, obtenerCapa } from '../capas/capas.repository.js'
import { construirExportacion, FORMATOS } from './exportar.js'
import { CAPAS_PROPIAS } from './formatos.js'

const SRIDS = [4326, 32720]
const invalido = (campos) =>
  new HttpError(422, 'DATOS_INVALIDOS', 'Revisa los datos marcados', campos)
const conSesion = (req, secret) => {
  const [esquema, token] = (req.headers.authorization ?? '').split(' ')
  if (esquema !== 'Bearer' || !token) return false
  try {
    return Boolean(jwt.verify(token, secret, { algorithms: ['HS256'] }))
  } catch {
    return false
  }
}

// ?capas=organos,senderos,ext:7 → { propias: [...], externas: [7] } sin repetidos.
function leerCapas(valor) {
  const pedidas = typeof valor === 'string' && valor ? [...new Set(valor.split(','))] : []
  if (!pedidas.length) throw invalido({ capas: 'Elige al menos una capa' })
  const propias = []
  const externas = []
  for (const c of pedidas) {
    if (NOMBRES_CAPAS.includes(c)) propias.push(c)
    else if (/^ext:\d{1,9}$/.test(c)) externas.push(Number(c.slice(4)))
    else throw invalido({ capas: `Capa desconocida: ${c.slice(0, 30)}` })
  }
  return { propias, externas }
}

// CU-13: sin sesión solo capas públicas (las externas publicadas); con sesión, todas.
export const crearExportarRouter = ({ pool, jwtSecret, interop = {} }) => {
  const cfg = { gdalDir: '', timeout: 120_000, ...interop, raiz: interop.exportarRaiz }
  return Router().get(
    '/',
    asyncHandler(async (req, res) => {
      const { propias, externas } = leerCapas(req.query.capas)
      const formato = req.query.formato
      if (!Object.hasOwn(FORMATOS, formato))
        throw invalido({ formato: 'Usa shp, gdb, kml o geojson' })
      const srid = req.query.srid === undefined ? 4326 : Number(req.query.srid)
      if (!SRIDS.includes(srid)) throw invalido({ srid: 'Usa 4326 o 32720' })

      const soloPublica = !conSesion(req, jwtSecret)
      const disponibles = externas.length ? await listarCapas(pool, soloPublica) : []
      const capas = []
      for (const id of propias)
        capas.push({ id, ...CAPAS_PROPIAS[id], features: (await obtenerCapa(pool, id)).features })
      for (const id of externas) {
        const meta = disponibles.find((c) => c.id === id)
        if (!meta) throw new HttpError(404, 'NO_ENCONTRADO', `La capa ext:${id} no existe`)
        const datos = await geojsonCapa(pool, id, soloPublica)
        capas.push({
          id: `ext_${id}_${meta.nombre}`,
          etiqueta: meta.grupoOrigen ? `${meta.nombre} (${meta.grupoOrigen})` : meta.nombre,
          color: meta.estilo?.color ?? '#64748B',
          features: datos.features,
        })
      }

      const fecha = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/La_Paz' }) // AAAA-MM-DD
      const archivo = await construirExportacion(capas, { formato, srid, fecha, cfg })
      try {
        res.attachment(archivo.nombre) // Content-Disposition (CORS lo expone en app.js)
        res.type(archivo.mime)
        res.send(await readFile(archivo.ruta))
      } finally {
        await archivo.limpiar()
      }
    }),
  )
}
