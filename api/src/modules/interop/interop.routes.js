import { writeFile } from 'node:fs/promises'
import path from 'node:path'
import { Router } from 'express'
import { asyncHandler } from '../../lib/async-handler.js'
import { HttpError } from '../../lib/http-errors.js'
import { requireAuth } from '../../middlewares/auth.js'
import { borrarCarga, LIMITES, prepararCarga, RAIZ, subida } from './archivos.js'
import { ENCODINGS, leerDataset, normalizar } from './gdal.js'
import { extensiones4326 } from './interop.repository.js'

// CU-12 pasos 2–3 (T-070). `interop` permite cambiar raíz, binarios y topes (tests y .env).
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
      const nombre = capas.some((c) => c.nombre === capa.nombre)
        ? `${path.basename(ds)} · ${capa.nombre}`
        : capa.nombre
      capas.push({ ...capa, nombre })
      indice.push({ nombre, dataset: relativo, capaOrigen: capa.nombre })
    }
  }
  if (!capas.length)
    throw new HttpError(422, 'SIN_CAPAS', 'El archivo no tiene capas con geometría que se puedan importar')

  const extensiones = await extensiones4326(pool, capas)
  capas.forEach((c, i) => (c.extension = extensiones[i]))
  await writeFile(
    path.join(dir, 'carga.json'),
    JSON.stringify({ archivo: req.file.originalname, formato, encoding, capas: indice }),
  )
  return { idCarga: req.idCarga, formato, capas, omitidas }
}
