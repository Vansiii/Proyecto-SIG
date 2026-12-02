import { randomUUID } from 'node:crypto'
import { mkdir, readdir, rm, stat } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import sieteZip from '7zip-bin'
import multer from 'multer'
import { HttpError } from '../../lib/http-errors.js'
import { ejecutar } from './gdal.js'

export const RAIZ = path.join(os.tmpdir(), 'sig-interop')
export const LIMITES = { bytes: 100 * 1024 * 1024, descomprimido: 500 * 1024 * 1024, archivos: 10_000 }
const COMPRIMIDOS = ['.zip', '.7z', '.mpk', '.lpk']
const DIRECTOS = ['.kml', '.kmz', '.geojson', '.json', '.csv']
const DATASETS = ['.shp', ...DIRECTOS]
const PEDIR_ZIP = 'Comprime en un .zip el .shp junto con sus .shx, .dbf, .prj y .cpg, y súbelo.'

// A1 / S3: qué pedirle al otro grupo según lo que mandó.
const NO_ADMITIDOS = {
  '.mxd':
    'Un .mxd solo guarda referencias a los datos, no los datos. Pide al grupo: File → Share As → Map Package (.mpk).',
  '.lyr':
    'Un .lyr solo guarda la simbología y una ruta. Pide al grupo el Layer Package (.lpk) o la carpeta .gdb comprimida en .zip.',
  '.mdb':
    'Es una Personal Geodatabase. Pide al grupo: clic derecho → Export → To Geodatabase (File Geodatabase) y la carpeta .gdb comprimida en .zip.',
  '.shp': PEDIR_ZIP,
  '.dbf': PEDIR_ZIP,
  '.shx': PEDIR_ZIP,
  '.prj': PEDIR_ZIP,
}

export function validarExtension(nombre) {
  const ext = path.extname(nombre ?? '').toLowerCase()
  if (COMPRIMIDOS.includes(ext) || DIRECTOS.includes(ext)) return ext
  throw new HttpError(
    415,
    'FORMATO_NO_ADMITIDO',
    NO_ADMITIDOS[ext] ??
      'Formato no admitido. Sube una .gdb o un shapefile comprimidos en .zip, o un .7z, .mpk, .lpk, .kml, .kmz, .geojson o .csv.',
  )
}

export const borrarCarga = (raiz, idCarga) =>
  rm(path.join(raiz, idCarga), { recursive: true, force: true })

// Pasos 2–3: un archivo por petición en <raiz>/<idCarga>/original.<ext>. El nombre del usuario nunca forma la ruta.
export function subida({ raiz, limiteBytes }) {
  const recibir = multer({
    storage: multer.diskStorage({
      destination: (req, file, cb) => {
        req.idCarga = randomUUID()
        const dir = path.join(raiz, req.idCarga)
        mkdir(dir, { recursive: true }).then(() => cb(null, dir), cb)
      },
      filename: (req, file, cb) => cb(null, `original${path.extname(file.originalname).toLowerCase()}`),
    }),
    limits: { fileSize: limiteBytes, files: 1, fields: 5 },
    defParamCharset: 'utf8',
    fileFilter: (req, file, cb) => {
      try {
        validarExtension(file.originalname)
        cb(null, true)
      } catch (e) {
        cb(e)
      }
    },
  }).single('archivo')

  return (req, res, next) =>
    recibir(req, res, async (err) => {
      if (!err) return next()
      if (req.idCarga) await borrarCarga(raiz, req.idCarga)
      if (err.code === 'LIMIT_FILE_SIZE')
        return next(new HttpError(413, 'ARCHIVO_GRANDE', `El archivo supera ${limiteBytes / 1024 / 1024} MB`))
      if (err instanceof multer.MulterError)
        return next(new HttpError(400, 'SUBIDA_INVALIDA', 'Envía un solo archivo en el campo «archivo»'))
      next(err)
    })
}

// `7za l -slt`: bloques «Clave = valor» separados por línea vacía; el primero (antes de ----------) es el archivo.
export function entradasDe(listado) {
  const cuerpo = listado.split(/\r?\n-{10}\r?\n/)[1] ?? ''
  return cuerpo
    .split(/\r?\n\r?\n/)
    .map((bloque) =>
      Object.fromEntries(
        bloque
          .split(/\r?\n/)
          .filter((l) => l.includes(' = '))
          .map((l) => [l.slice(0, l.indexOf(' = ')), l.slice(l.indexOf(' = ') + 3)]),
      ),
    )
    .filter((e) => e.Path !== undefined)
}

const esInsegura = (ruta) =>
  /^([\\/]|[a-zA-Z]:)/.test(ruta) || ruta.split(/[\\/]/).includes('..')

// S5: zip slip, enlaces simbólicos y zip bomb se rechazan antes de extraer nada.
// ponytail: confía en los tamaños declarados en el índice; el tope de tiempo de la extracción acota el resto.
export function revisarEntradas(entradas, limites = LIMITES) {
  if (entradas.length > limites.archivos)
    throw new HttpError(413, 'ARCHIVO_GRANDE', `El comprimido tiene más de ${limites.archivos} archivos`)
  let total = 0
  for (const e of entradas) {
    if (esInsegura(e.Path) || /(^|\s)l[r-][w-][x-]/.test(e.Attributes ?? ''))
      throw new HttpError(400, 'ARCHIVO_INSEGURO', 'El comprimido tiene rutas no permitidas y no se abrió')
    total += Number(e.Size) || 0
  }
  if (total > limites.descomprimido)
    throw new HttpError(
      413,
      'ARCHIVO_GRANDE',
      `Descomprimido supera ${limites.descomprimido / 1024 / 1024} MB`,
    )
}

const danado = () =>
  new HttpError(422, 'ARCHIVO_DANADO', 'No se pudo abrir el comprimido: puede estar dañado o tener contraseña')

// `-pX`: una contraseña falsa hace fallar al instante los cifrados en vez de esperar una por teclado.
async function extraer(archivo, destino, timeout) {
  const sz = sieteZip.path7za
  let listado
  try {
    listado = await ejecutar(sz, ['l', '-slt', '-pX', archivo], { timeout })
  } catch (e) {
    throw e instanceof HttpError ? e : danado()
  }
  revisarEntradas(entradasDe(listado))
  try {
    await ejecutar(sz, ['x', archivo, `-o${destino}`, '-y', '-bd', '-pX'], { timeout })
  } catch (e) {
    throw e instanceof HttpError ? e : danado()
  }
}

// .gdb (carpeta, no se entra) y archivos de datos; sin seguir enlaces.
async function buscarDatasets(dir, prof = 0, hallados = []) {
  if (prof > 8) return hallados
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (e.isSymbolicLink() || e.name === '__MACOSX') continue
    const ruta = path.join(dir, e.name)
    if (e.isDirectory()) {
      if (e.name.toLowerCase().endsWith('.gdb')) hallados.push(ruta)
      else await buscarDatasets(ruta, prof + 1, hallados)
    } else if (DATASETS.includes(path.extname(e.name).toLowerCase())) hallados.push(ruta)
  }
  return hallados
}

export const formatoDe = (ruta) => FORMATOS[path.extname(ruta).toLowerCase()] ?? null
const FORMATOS = { '.gdb': 'filegdb', '.shp': 'shapefile', '.kml': 'kml', '.kmz': 'kml', '.geojson': 'geojson', '.json': 'geojson', '.csv': 'csv' }

// Devuelve los datasets a analizar y el formato de la carga (`capa_externa.formato_origen`).
export async function prepararCarga(archivo, { timeout }) {
  const ext = path.extname(archivo).toLowerCase()
  if (!COMPRIMIDOS.includes(ext)) return { formato: FORMATOS[ext], datasets: [archivo] }
  const destino = path.join(path.dirname(archivo), 'x')
  await extraer(archivo, destino, timeout)
  const datasets = await buscarDatasets(destino)
  // .zip/.7z: null; el formato sale de cada dataset con capas (interop.routes).
  const formato = { '.mpk': 'mpk', '.lpk': 'lpk' }[ext] ?? null
  return { formato, datasets }
}

// S5: cargas con más de una hora sin cambios se borran al arrancar y cada 15 min.
export async function limpiarViejas(raiz, edadMs = 60 * 60_000, ahora = Date.now()) {
  const nombres = await readdir(raiz).catch(() => [])
  await Promise.all(
    nombres.map(async (n) => {
      const info = await stat(path.join(raiz, n)).catch(() => null)
      if (info && ahora - info.mtimeMs > edadMs) await borrarCarga(raiz, n)
    }),
  )
}

export function programarLimpieza(raiz) {
  limpiarViejas(raiz)
  return setInterval(() => limpiarViejas(raiz), 15 * 60_000).unref()
}
