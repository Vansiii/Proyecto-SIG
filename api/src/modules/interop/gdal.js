import { execFile } from 'node:child_process'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { HttpError } from '../../lib/http-errors.js'

export const ENCODINGS = ['UTF-8', 'CP1252', 'ISO-8859-1']

const tiempoAgotado = () =>
  new HttpError(422, 'TIEMPO_AGOTADO', 'El archivo tardó demasiado en procesarse. Prueba con uno más pequeño.')

// S5: siempre execFile con arreglo de argumentos (sin shell), con tope de tiempo y de salida.
export function ejecutar(bin, args, { timeout = 120_000 } = {}) {
  return new Promise((resolve, reject) => {
    execFile(
      bin,
      args,
      { timeout, maxBuffer: 64 * 1024 * 1024, windowsHide: true },
      (err, stdout, stderr) => {
        if (!err) return resolve(stdout)
        if (err.code === 'ERR_CHILD_PROCESS_STDIO_MAXBUFFER')
          return reject(new HttpError(422, 'ARCHIVO_DANADO', 'El análisis del archivo es demasiado grande'))
        if (err.killed) return reject(tiempoAgotado())
        err.stderr = stderr
        reject(err)
      },
    )
  })
}

// GDAL_BIN_DIR vacío = buscar en el PATH (contenedor); en Windows apunta al bin de QGIS.
export const binGdal = (dir, nombre) => (dir ? path.join(dir, nombre) : nombre)

// ogrinfo -json de un dataset: capas, campos, SRS, conteo, extensión y 5 filas de atributos.
export function argumentosOgrinfo(ruta, encoding) {
  const args = ['-json', '-ro', '-al', '-features', '-limit', '5', '-geom=NO']
  if (/\.shp$/i.test(ruta)) {
    // Si el shapefile trae .cpg se respeta, salvo que el admin elija otra codificación (A3).
    // Sin .cpg, CP1252: ArcMap en Windows en español.
    const cpg = existsSync(ruta.replace(/\.shp$/i, '.cpg'))
    const enc = encoding ?? (cpg ? null : 'CP1252')
    if (enc) args.push('-oo', `ENCODING=${enc}`)
  }
  if (/\.csv$/i.test(ruta))
    args.push('-oo', 'X_POSSIBLE_NAMES=lon,lng,longitud,x', '-oo', 'Y_POSSIBLE_NAMES=lat,latitud,y')
  return [...args, ruta]
}

export const leerDataset = async (ruta, { encoding, gdalDir, timeout } = {}) =>
  JSON.parse(await ejecutar(binGdal(gdalDir, 'ogrinfo'), argumentosOgrinfo(ruta, encoding), { timeout }))

const sridDe = (cs) => {
  const id = cs?.projjson?.id
  if (id?.authority === 'EPSG') return Number(id.code)
  if (id?.authority === 'OGC' && id.code === 'CRS84') return 4326
  return null // A2: sin sistema de referencia reconocible → el admin elige el SRID
}

// Salida de ogrinfo → modelo del contrato (S2). Las tablas sin geometría van a `omitidas`.
export function normalizar(json) {
  const capas = []
  const omitidas = []
  for (const capa of json.layers ?? []) {
    const geom = capa.geometryFields?.[0]
    if (!geom) {
      omitidas.push({ nombre: capa.name, motivo: 'sin geometría' })
      continue
    }
    capas.push({
      nombre: capa.name,
      tipoGeometria: geom.type,
      total: capa.featureCount ?? null,
      srid: sridDe(geom.coordinateSystem),
      campos: (capa.fields ?? []).map((c) => ({
        nombre: c.name,
        tipo: c.type,
        alias: c.alternativeName ?? null,
      })),
      extension: geom.extent ?? null,
      muestra: (capa.features ?? []).map((f) => f.properties),
    })
  }
  return { capas, omitidas }
}
