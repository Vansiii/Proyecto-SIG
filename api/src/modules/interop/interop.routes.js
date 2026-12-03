import { randomUUID } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { Router } from 'express'
import { asyncHandler } from '../../lib/async-handler.js'
import { HttpError } from '../../lib/http-errors.js'
import { requireAuth } from '../../middlewares/auth.js'
import { borrarCarga, formatoDe, LIMITES, prepararCarga, RAIZ, subida } from './archivos.js'
import { convertir, ENCODINGS, esCsv, leerDataset, normalizar } from './gdal.js'
import { extensiones4326, guardarCapa } from './interop.repository.js'

// CU-12 pasos 2–3 (T-070) y 5 (T-071). `interop` permite cambiar raíz, binarios y topes (tests y .env).
export function crearInteropRouter({ pool, jwtSecret, interop = {} }) {
  const cfg = { raiz: RAIZ, gdalDir: '', limiteBytes: LIMITES.bytes, timeout: 120_000, ...interop }

  return Router()
    .use(requireAuth(jwtSecret))
    .post(
      '/analizar',
      subida(cfg),
      asyncHandler(async (req, res) => {
        if (!req.file) throw new HttpError(400, 'FALTA_ARCHIVO', 'Adjunta el archivo en el campo «archivo»')
        try {
          res.json(await analizarCarga(req, cfg, pool))
        } catch (e) {
          await borrarCarga(cfg.raiz, req.idCarga) // A4: si falla, no queda nada
          throw e
        }
      }),
    )
    .post(
      '/importar',
      asyncHandler(async (req, res) => {
        const { idCarga, carga, pedidos } = await leerPedido(req.body, cfg.raiz)
        const dir = path.join(cfg.raiz, idCarga)
        const resultados = []
        for (const p of pedidos) {
          try {
            const features = await convertir(path.join(dir, p.origen.dataset), p.origen.capaOrigen, {
              salida: path.join(dir, `importar-${randomUUID()}.geojson`),
              encoding: p.encoding,
              sridSiFalta: p.origen.srid ? null : p.sridSiFalta,
              gdalDir: cfg.gdalDir,
              timeout: cfg.timeout,
            })
            const capa = {
              nombre: p.nombre,
              grupoOrigen: p.grupoOrigen,
              formatoOrigen: p.origen.formato ?? carga.formato,
              archivoOrigen: carga.archivo,
              capaOrigen: p.origen.capaOrigen,
              sridOrigen: p.origen.srid ?? p.sridSiFalta,
              tipoGeometria: p.origen.tipoGeometria,
              campos: p.origen.campos,
              campoEtiqueta: p.campoEtiqueta,
              importadoPor: Number(req.usuario.sub) || null,
            }
            resultados.push(await enTransaccion(pool, (db) => guardarCapa(db, capa, features)))
          } catch (e) {
            resultados.push({ nombreOrigen: p.nombreOrigen, error: errorDeCapa(e) })
          }
        }
        const fallidas = resultados.filter((r) => r.error)
        if (!fallidas.length) await borrarCarga(cfg.raiz, idCarga) // si alguna falló, la carga queda para reintentarla
        if (fallidas.length === pedidos.length)
          throw new HttpError(
            422,
            'IMPORTACION_FALLIDA',
            'No se importó ninguna capa',
            Object.fromEntries(fallidas.map((f) => [f.nombreOrigen, f.error.mensaje])),
          )
        res.status(201).json(resultados)
      }),
    )
}

// S3: cada capa en su transacción; si falla, ROLLBACK y no queda nada de ella.
async function enTransaccion(pool, fn) {
  const db = await pool.connect()
  try {
    await db.query('BEGIN')
    const r = await fn(db)
    await db.query('COMMIT')
    return r
  } catch (e) {
    await db.query('ROLLBACK').catch(() => {})
    throw e
  } finally {
    db.release()
  }
}

function errorDeCapa(e) {
  if (e instanceof HttpError) return { codigo: e.codigo, mensaje: e.message }
  if (e.stderr !== undefined)
    return { codigo: 'CONVERSION_FALLIDA', mensaje: 'GDAL no pudo convertir la capa: revisa el SRID y la codificación' }
  console.error(e)
  return { codigo: 'GUARDADO_FALLIDO', mensaje: 'No se pudo guardar la capa; no quedó nada de ella' }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
const texto = (v, max) => (typeof v === 'string' && v.trim() && v.trim().length <= max ? v.trim() : null)

// Valida todo antes de tocar nada: una capa mal pedida = 422 y no se importa ninguna.
async function leerPedido(cuerpo, raiz) {
  const { idCarga, capas } = cuerpo ?? {}
  if (typeof idCarga !== 'string' || !UUID.test(idCarga))
    throw new HttpError(422, 'DATOS_INVALIDOS', 'Revisa los datos', { idCarga: 'Identificador de carga no válido' })
  let carga
  try {
    carga = JSON.parse(await readFile(path.join(raiz, idCarga, 'carga.json'), 'utf8'))
  } catch {
    throw new HttpError(410, 'CARGA_VENCIDA', 'La carga venció o ya se importó. Vuelve a subir el archivo.')
  }
  if (!Array.isArray(capas) || !capas.length)
    throw new HttpError(422, 'DATOS_INVALIDOS', 'Revisa los datos', { capas: 'Elige al menos una capa del análisis' })

  const campos = {}
  const vistos = new Set()
  const pedidos = capas.map((c, i) => {
    const err = (k, m) => (campos[`capas[${i}].${k}`] = m)
    const origen = carga.capas.find((o) => o.nombre === c?.nombreOrigen)
    if (!origen || vistos.has(origen.nombre)) err('nombreOrigen', 'Capa que no está en el análisis o repetida')
    vistos.add(c?.nombreOrigen)
    const nombre = texto(c?.nombre, 120)
    if (!nombre) err('nombre', 'Nombre obligatorio, hasta 120 caracteres')
    const grupoOrigen = c?.grupoOrigen ? texto(c.grupoOrigen, 120) : null
    if (c?.grupoOrigen && !grupoOrigen) err('grupoOrigen', 'Hasta 120 caracteres')
    const campoEtiqueta = c?.campoEtiqueta ?? null
    if (campoEtiqueta !== null && !origen?.campos?.some((f) => f.nombre === campoEtiqueta))
      err('campoEtiqueta', 'El campo no está en la capa')
    const encoding = c?.encoding ?? carga.encoding ?? undefined
    if (encoding !== undefined && !ENCODINGS.includes(encoding)) err('encoding', `Usa ${ENCODINGS.join(', ')}`)
    const sridSiFalta = c?.sridSiFalta ?? null
    if (origen && !origen.srid && !(Number.isInteger(sridSiFalta) && sridSiFalta > 0 && sridSiFalta < 1_000_000))
      err('sridSiFalta', 'La capa no trae sistema de referencia: indica el SRID (p. ej. 32720)')
    return { nombreOrigen: c?.nombreOrigen, origen, nombre, grupoOrigen, campoEtiqueta, encoding, sridSiFalta }
  })
  if (Object.keys(campos).length) throw new HttpError(422, 'DATOS_INVALIDOS', 'Revisa los datos de las capas', campos)
  return { idCarga, carga, pedidos }
}

async function analizarCarga(req, cfg, pool) {
  const { encoding } = req.body ?? {}
  if (encoding !== undefined && !ENCODINGS.includes(encoding))
    throw new HttpError(422, 'DATOS_INVALIDOS', 'Codificación no admitida', {
      encoding: `Usa ${ENCODINGS.join(', ')}`,
    })

  const dir = path.dirname(req.file.path)
  const { formato, datasets } = await prepararCarga(req.file.path, cfg)
  const capas = []
  const omitidas = []
  const indice = [] // lista blanca para importar (T-071): nombre visible → dataset y capa de origen
  for (const ds of datasets) {
    const relativo = path.relative(dir, ds)
    let leido
    try {
      leido = normalizar(await leerDataset(ds, { encoding, gdalDir: cfg.gdalDir, timeout: cfg.timeout }))
    } catch (e) {
      if (e instanceof HttpError) throw e
      omitidas.push({ nombre: path.basename(ds), motivo: 'no se pudo leer' })
      continue
    }
    omitidas.push(...leido.omitidas)
    for (const capa of leido.capas) {
      const usado = (n) => capas.some((c) => c.nombre === n)
      let nombre = usado(capa.nombre) ? `${path.basename(ds)} · ${capa.nombre}` : capa.nombre
      for (let n = 2; usado(nombre); n++) nombre = `${path.basename(ds)} · ${capa.nombre} (${n})`
      const srid = capa.srid ?? (esCsv(ds) ? 4326 : null)
      capas.push({ ...capa, nombre, srid })
      // .zip/.7z: el formato de cada capa sale de su dataset, no del primero que aparece al descomprimir.
      indice.push({ nombre, dataset: relativo, capaOrigen: capa.nombre, srid, tipoGeometria: capa.tipoGeometria, campos: capa.campos, formato: formato ?? formatoDe(ds) })
    }
  }
  if (!capas.length)
    throw new HttpError(422, 'SIN_CAPAS', 'El archivo no tiene capas con geometría que se puedan importar')

  const extensiones = await extensiones4326(pool, capas)
  capas.forEach((c, i) => (c.extension = extensiones[i]))
  const general = indice[0].formato
  await writeFile(
    path.join(dir, 'carga.json'),
    JSON.stringify({ archivo: req.file.originalname, formato: general, encoding, capas: indice }),
  )
  return { idCarga: req.idCarga, formato: general, capas, omitidas }
}
