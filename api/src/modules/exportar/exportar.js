import { randomUUID } from 'node:crypto'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import sieteZip from '7zip-bin'
import { HttpError } from '../../lib/http-errors.js'
import { binGdal, ejecutar } from '../interop/gdal.js'
import {
  construirKml,
  construirLeeme,
  FAMILIAS,
  hayMulti,
  mapearCampos,
  nombreSeguro,
  nombresDeCampos,
  porFamilia,
  renombrar,
} from './formatos.js'

export const RAIZ_EXPORTAR = path.join(os.tmpdir(), 'sig-exportar')
export const FORMATOS = {
  shp: { nombre: 'Shapefile', extension: 'zip', mime: 'application/zip' },
  gdb: { nombre: 'File Geodatabase', extension: 'zip', mime: 'application/zip' },
  kml: { nombre: 'KML', extension: 'kml', mime: 'application/vnd.google-earth.kml+xml' },
  geojson: { nombre: 'GeoJSON', extension: 'geojson', mime: 'application/geo+json' },
}
const GEOMETRIA = { puntos: 'Puntos', lineas: 'Líneas', poligonos: 'Polígonos' }
const fc = (features) => ({ type: 'FeatureCollection', features })

// FileGDB y shapefile: el nombre de capa empieza con letra.
const nombreCapa = (t) => (/^[a-z]/.test(t) ? t : `c_${t}`)

// Una unidad de salida por (capa, familia de geometría): un shapefile admite un solo tipo (S2).
function unidades(capas, { renombrarCampos }) {
  const lista = []
  for (const c of capas) {
    const grupos = porFamilia(c.features)
    const familias = Object.keys(grupos)
    for (const fam of familias) {
      const sufijo = familias.length > 1 ? `_${fam}` : ''
      const nombre = nombreCapa(nombreSeguro(`${c.id}${sufijo}`, 50))
      const originales = nombresDeCampos(grupos[fam])
      const campos = renombrarCampos
        ? mapearCampos(originales)
        : Object.fromEntries(originales.map((k) => [k, k]))
      lista.push({
        nombre,
        capa: c.etiqueta,
        familia: fam,
        multi: hayMulti(grupos[fam]),
        campos,
        features: renombrarCampos ? renombrar(grupos[fam], campos) : grupos[fam],
      })
    }
  }
  return lista
}

const ogr = (cfg, args) => ejecutar(binGdal(cfg.gdalDir, 'ogr2ogr'), args, { timeout: cfg.timeout })

async function comprimir(cfg, carpeta, zip) {
  // `a` con el contenido de la carpeta como cwd: el zip no lleva rutas absolutas.
  await ejecutar(sieteZip.path7za, ['a', '-tzip', '-bd', '-y', zip, '.'], {
    timeout: cfg.timeout,
    cwd: carpeta,
  })
}

/**
 * Construye el archivo de CU-13 en una carpeta temporal. Devuelve { ruta, nombre, mime, limpiar }.
 * `capas`: [{ id, etiqueta, color, features }]. Quien llama debe invocar `limpiar()` al terminar.
 */
export async function construirExportacion(capas, { formato, srid, fecha, cfg }) {
  const f = FORMATOS[formato]
  const trabajo = path.join(cfg.raiz ?? RAIZ_EXPORTAR, randomUUID())
  const limpiar = () => rm(trabajo, { recursive: true, force: true })
  try {
    await mkdir(trabajo, { recursive: true })
    const conDatos = capas.filter((c) => c.features.some((x) => FAMILIAS[x.geometry?.type]))
    if (!conDatos.length)
      throw new HttpError(422, 'SIN_DATOS', 'Las capas elegidas no tienen elementos para exportar.')
    const base = `sig-uagrm-${formato}-${fecha}`

    if (formato === 'kml') {
      const ruta = path.join(trabajo, `${base}.kml`)
      await writeFile(ruta, construirKml(conDatos), 'utf8')
      return { ruta, nombre: `${base}.kml`, mime: f.mime, limpiar }
    }
    if (formato === 'geojson' && conDatos.length === 1 && srid === 4326) {
      const ruta = path.join(trabajo, `${base}.geojson`)
      await writeFile(ruta, JSON.stringify(fc(conDatos[0].features)), 'utf8')
      return { ruta, nombre: `${base}.geojson`, mime: f.mime, limpiar }
    }

    const salida = path.join(trabajo, 'salida')
    const temporales = path.join(trabajo, 'tmp')
    await mkdir(salida, { recursive: true })
    await mkdir(temporales)
    const lista = unidades(conDatos, { renombrarCampos: formato === 'shp' })
    const gdb = path.join(salida, 'sig_uagrm.gdb')
    let primera = true
    for (const u of lista) {
      const entrada = path.join(temporales, `${u.nombre}.geojson`)
      await writeFile(entrada, JSON.stringify(fc(u.features)), 'utf8')
      const comun = [
        entrada,
        '-nln',
        u.nombre,
        '-t_srs',
        `EPSG:${srid}`,
        ...(u.multi ? ['-nlt', 'PROMOTE_TO_MULTI'] : []),
      ]
      if (formato === 'shp')
        await ogr(cfg, [
          '-f',
          'ESRI Shapefile',
          path.join(salida, `${u.nombre}.shp`),
          ...comun,
          '-lco',
          'ENCODING=UTF-8',
        ])
      else if (formato === 'gdb') {
        await ogr(cfg, ['-f', 'OpenFileGDB', gdb, ...comun, ...(primera ? [] : ['-update'])])
        primera = false
      } else await ogr(cfg, ['-f', 'GeoJSON', path.join(salida, `${u.nombre}.geojson`), ...comun])
    }
    await writeFile(
      path.join(salida, 'LEEME.txt'),
      construirLeeme({
        formato: f.nombre,
        srid,
        fecha,
        archivos: lista.map((u) => ({
          archivo:
            formato === 'gdb'
              ? `sig_uagrm.gdb/${u.nombre}`
              : `${u.nombre}.${formato === 'shp' ? 'shp' : 'geojson'}`,
          capa: u.capa,
          geometria: GEOMETRIA[u.familia],
          campos: u.campos,
          total: u.features.length,
        })),
      }),
      'utf8',
    )
    const zip = path.join(trabajo, `${base}.zip`)
    await comprimir(cfg, salida, zip)
    return {
      ruta: zip,
      nombre: `${base}.zip`,
      mime: 'application/zip',
      limpiar,
    }
  } catch (e) {
    await limpiar()
    throw e
  }
}
