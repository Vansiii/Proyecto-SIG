import { execFile } from 'node:child_process'
import { existsSync } from 'node:fs'
import { readFile, rm } from 'node:fs/promises'
import path from 'node:path'
import { HttpError } from '../../lib/http-errors.js'

export const ENCODINGS = ['UTF-8', 'CP1252', 'ISO-8859-1']

const tiempoAgotado = () =>
  new HttpError(
    422,
    'TIEMPO_AGOTADO',
    'El archivo tardó demasiado en procesarse. Prueba con uno más pequeño.',
  )

// S5: siempre execFile con arreglo de argumentos (sin shell), con tope de tiempo y de salida.
export function ejecutar(bin, args, { timeout = 120_000, cwd } = {}) {
  return new Promise((resolve, reject) => {
    execFile(
      bin,
      args,
      { timeout, cwd, maxBuffer: 64 * 1024 * 1024, windowsHide: true },
      (err, stdout, stderr) => {
        if (!err) return resolve(stdout)
        // Binario ausente (GDAL_BIN_DIR mal puesto): es del servidor, no del archivo del usuario.
        if (err.code === 'ENOENT')
          return reject(
            new HttpError(
              500,
              'HERRAMIENTA_NO_DISPONIBLE',
              `El servidor no encuentra ${path.basename(bin)}: revisa GDAL_BIN_DIR`,
            ),
          )
        if (err.code === 'ERR_CHILD_PROCESS_STDIO_MAXBUFFER')
          return reject(
            new HttpError(422, 'ARCHIVO_DANADO', 'El análisis del archivo es demasiado grande'),
          )
        if (err.killed) return reject(tiempoAgotado())
        err.stderr = stderr
        reject(err)
      },
    )
  })
}

// GDAL_BIN_DIR vacío = buscar en el PATH (contenedor); en Windows apunta al bin de QGIS.
export const binGdal = (dir, nombre) => (dir ? path.join(dir, nombre) : nombre)

// El CSV se abre con columnas lon/lat (grados): GDAL no le da SRS, pero es 4326, no el 32720 por defecto de A2.
export const esCsv = (ruta) => /\.csv$/i.test(ruta)

// Opciones de apertura comunes a ogrinfo y ogr2ogr: codificación del shapefile (A3) y columnas del CSV.
export function opcionesAbrir(ruta, encoding) {
  const args = []
  if (/\.shp$/i.test(ruta)) {
    // Si el shapefile trae .cpg se respeta, salvo que el admin elija otra codificación (A3).
    // Sin .cpg, CP1252: ArcMap en Windows en español.
    // .cpg o .CPG: ArcMap también escribe CALLES.CPG y en Linux el sistema de archivos distingue mayúsculas.
    const cpg = ['.cpg', '.CPG'].some((e) => existsSync(ruta.replace(/\.shp$/i, e)))
    const enc = encoding ?? (cpg ? null : 'CP1252')
    if (enc) args.push('-oo', `ENCODING=${enc}`)
  }
  if (/\.csv$/i.test(ruta))
    args.push('-oo', 'X_POSSIBLE_NAMES=lon,lng,longitud,x', '-oo', 'Y_POSSIBLE_NAMES=lat,latitud,y')
  return args
}

// ogrinfo -json de un dataset: capas, campos, SRS, conteo, extensión y 5 filas de atributos.
export const argumentosOgrinfo = (ruta, encoding) => [
  '-json',
  '-ro',
  '-al',
  '-features',
  '-limit',
  '5',
  '-geom=NO',
  ...opcionesAbrir(ruta, encoding),
  ruta,
]

// T-071 S3: una capa → GeoJSON 4326 (curvas a segmentos, sin Z/M, dominios de ArcMap a texto).
// `capa` sale de carga.json (lista blanca de ogrinfo); `sridSiFalta` solo cuando el origen no trae SRS (A2).
export function argumentosOgr2ogr(salida, ruta, capa, { encoding, sridSiFalta } = {}) {
  if (capa.startsWith('-'))
    throw new HttpError(422, 'CAPA_INVALIDA', 'El nombre de la capa no es válido')
  return [
    '-f',
    'GeoJSON',
    salida,
    ruta,
    capa,
    '-t_srs',
    'EPSG:4326',
    '-lco',
    'RFC7946=YES',
    '-nlt',
    'CONVERT_TO_LINEAR',
    '-dim',
    'XY',
    '-resolveDomains',
    ...(sridSiFalta || esCsv(ruta) ? ['-s_srs', `EPSG:${sridSiFalta ?? 4326}`] : []),
    ...opcionesAbrir(ruta, encoding),
  ]
}

// ponytail: lee el GeoJSON entero en memoria; el tope de 100 MB de la subida lo acota.
export async function convertir(
  ruta,
  capa,
  { salida, encoding, sridSiFalta, gdalDir, timeout } = {},
) {
  try {
    await ejecutar(
      binGdal(gdalDir, 'ogr2ogr'),
      argumentosOgr2ogr(salida, ruta, capa, { encoding, sridSiFalta }),
      { timeout },
    )
    return JSON.parse(await readFile(salida, 'utf8')).features ?? []
  } finally {
    await rm(salida, { force: true })
  }
}

export const leerDataset = async (ruta, { encoding, gdalDir, timeout } = {}) =>
  JSON.parse(
    await ejecutar(binGdal(gdalDir, 'ogrinfo'), argumentosOgrinfo(ruta, encoding), { timeout }),
  )

// CRS compuesto (p. ej. «WGS 84 + EGM96 height» de un KML pasado a .gdb): no trae id arriba, el
// SRID horizontal está en su primer componente.
const sridDeProj = (pj) => {
  const id = pj?.id
  if (id?.authority === 'EPSG') return Number(id.code)
  if (id?.authority === 'OGC' && id.code === 'CRS84') return 4326
  if (pj?.type === 'CompoundCRS') return sridDeProj(pj.components?.[0])
  return null // A2: sin sistema de referencia reconocible → el admin elige el SRID
}
const sridDe = (cs) => sridDeProj(cs?.projjson)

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
