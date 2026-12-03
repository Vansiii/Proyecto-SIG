import { execFileSync } from 'node:child_process'
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import sieteZip from '7zip-bin'
import jwt from 'jsonwebtoken'
import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { crearApp } from '../../app.js'
import { binGdal, leerDataset, normalizar } from '../interop/gdal.js'

const SECRET = 's'.repeat(32)
const token = jwt.sign({ rol: 'administrador' }, SECRET, { subject: '1' })
const GDAL = process.env.GDAL_BIN_DIR || ''
const hayGdal = (() => {
  try {
    execFileSync(binGdal(GDAL, 'ogr2ogr'), ['--version'], { stdio: 'ignore' })
    return true
  } catch {
    return false
  }
})()

const cuadro = (x, y) => ({
  type: 'Polygon',
  coordinates: [
    [
      [x, y],
      [x + 0.0002, y],
      [x + 0.0002, y + 0.0002],
      [x, y + 0.0002],
      [x, y],
    ],
  ],
})
const FILAS = {
  'SELECT o.id_organo': [
    {
      idOrgano: 1,
      nombre: 'Contraloría Universitaria',
      tipoOrgano: 'contraloria',
      bloque: null,
      geom: { type: 'Point', coordinates: [-63.1925, -17.7788] },
    },
    {
      idOrgano: 2,
      nombre: 'Guardería Gabrielito',
      tipoOrgano: 'guarderia',
      bloque: 'B',
      geom: { type: 'Point', coordinates: [-63.192, -17.776] },
    },
  ],
  'SELECT a.id_ambiente': [
    {
      idAmbiente: 1,
      idOrgano: 1,
      tipoOrgano: 'contraloria',
      tipoAmbiente: 'oficina',
      superficieM2: 42.5,
      clasificacion: 'pequeno',
      geom: cuadro(-63.1925, -17.7788),
    },
  ],
  'SELECT id_sendero': [],
  'SELECT p.id_punto': [],
}
const EXTERNA = {
  id: 7,
  nombre: 'Módulos',
  grupoOrigen: 'Grupo 4',
  visiblePublico: false,
  estilo: { color: '#0369A1' },
}

// Pool falso: devuelve las filas de cada consulta propia y una capa externa sin publicar.
const montar = (opciones = {}) => {
  const pool = {
    query: async (sql, params) => {
      const s = sql.replace(/\s+/g, ' ')
      const clave = Object.keys(FILAS).find((k) => s.startsWith(k))
      if (clave) return { rows: FILAS[clave] }
      if (s.includes('FROM capa_externa c WHERE (c.visible_publico OR NOT $1)'))
        return { rows: params[0] && !EXTERNA.visiblePublico ? [] : [EXTERNA] }
      if (s.includes('json_build_object'))
        return {
          rows: [
            {
              fc: {
                type: 'FeatureCollection',
                features: [
                  {
                    type: 'Feature',
                    geometry: cuadro(-63.19, -17.77),
                    properties: { NOMBRE: 'Aula Ñandú', PISOS: 3 },
                  },
                ],
              },
            },
          ],
        }
      return { rows: [] }
    },
  }
  return request(
    crearApp({ pool, corsOrigin: 'x', jwtSecret: SECRET, interop: { gdalDir: GDAL, ...opciones } }),
  )
}
const con = (r) => r.set('Authorization', `Bearer ${token}`)
const binario = (res, cb) => {
  const trozos = []
  res.on('data', (t) => trozos.push(t))
  res.on('end', () => cb(null, Buffer.concat(trozos)))
}

describe('GET /api/exportar (CU-13, S1)', () => {
  it.each([
    ['sin capas', 'formato=kml', 'capas'],
    ['capa desconocida', 'capas=usuarios&formato=kml', 'capas'],
    ['formato inválido', 'capas=organos&formato=dwg', 'formato'],
    ['srid inválido', 'capas=organos&formato=kml&srid=3857', 'srid'],
  ])('422 %s', async (_, q, campo) => {
    const r = await montar().get(`/api/exportar?${q}`)
    expect(r.status).toBe(422)
    expect(r.body.error.campos[campo]).toBeDefined()
  })

  it('KML público: archivo con estilo por capa y nombre con la fecha', async () => {
    const r = await montar()
      .get('/api/exportar?capas=organos,ambientes&formato=kml')
      .buffer()
      .parse(binario)
    expect(r.status).toBe(200)
    expect(r.headers['content-type']).toMatch(/vnd.google-earth.kml\+xml/)
    expect(r.headers['content-disposition']).toMatch(
      /filename="sig-uagrm-kml-\d{4}-\d{2}-\d{2}\.kml"/,
    )
    const kml = r.body.toString('utf8')
    expect(kml).toContain('<Style id="organos">')
    expect(kml).toContain('Contraloría Universitaria')
    expect((kml.match(/<Placemark>/g) ?? []).length).toBe(3)
  })

  it('GeoJSON de una sola capa en 4326 va directo, sin zip', async () => {
    const r = await montar()
      .get('/api/exportar?capas=organos&formato=geojson')
      .buffer()
      .parse(binario)
    expect(r.headers['content-type']).toMatch(/geo\+json/)
    expect(JSON.parse(r.body.toString()).features).toHaveLength(2)
  })

  it('capa externa sin publicar: 404 en público, 200 con sesión', async () => {
    expect((await montar().get('/api/exportar?capas=ext:7&formato=kml')).status).toBe(404)
    const r = await con(montar().get('/api/exportar?capas=ext:7&formato=kml'))
      .buffer()
      .parse(binario)
    expect(r.status).toBe(200)
    expect(r.body.toString()).toContain('Módulos (Grupo 4)')
  })

  it('capas sin elementos → 422 SIN_DATOS', async () => {
    const r = await montar().get('/api/exportar?capas=senderos&formato=kml')
    expect(r.status).toBe(422)
    expect(r.body.error.codigo).toBe('SIN_DATOS')
  })

  it('si GDAL falta responde 500 HERRAMIENTA_NO_DISPONIBLE y no deja archivos', async () => {
    const raiz = await mkdtemp(path.join(os.tmpdir(), 't074-vacia-'))
    const r = await montar({ gdalDir: path.join(raiz, 'no-existe'), exportarRaiz: raiz }).get(
      '/api/exportar?capas=organos&formato=shp',
    )
    expect(r.status).toBe(500)
    expect(r.body.error.codigo).toBe('HERRAMIENTA_NO_DISPONIBLE')
    expect(await readdir(raiz)).toEqual([]) // la carpeta de trabajo se borró
    await rm(raiz, { recursive: true })
  })
})

// S5: ida y vuelta con GDAL real (en el contenedor `api` y donde GDAL_BIN_DIR apunte a QGIS).
describe.skipIf(!hayGdal)('exportar → reimportar (S2, S3, S5)', () => {
  let tmp
  beforeAll(async () => (tmp = await mkdtemp(path.join(os.tmpdir(), 't074-'))))
  afterAll(() => rm(tmp, { recursive: true, force: true }))

  async function descargar(q, nombre) {
    const r = await con(montar().get(`/api/exportar?${q}`))
      .buffer()
      .parse(binario)
    expect(r.status).toBe(200)
    const dir = path.join(tmp, nombre)
    const zip = `${dir}.zip`
    await import('node:fs/promises').then((fs) => fs.writeFile(zip, r.body))
    execFileSync(sieteZip.path7za, ['x', zip, `-o${dir}`, '-y', '-bd'])
    return dir
  }

  it('Shapefile: .prj, .cpg UTF-8, campos ≤ 10, LEEME y mismos conteos y tildes al volver', async () => {
    const dir = await descargar('capas=organos,ambientes,ext:7&formato=shp&srid=4326', 'shp')
    const archivos = await readdir(dir)
    for (const f of ['organos.shp', 'organos.prj', 'organos.cpg', 'ambientes.shp', 'LEEME.txt'])
      expect(archivos).toContain(f)
    expect((await readFile(path.join(dir, 'organos.cpg'), 'utf8')).trim()).toBe('UTF-8')
    const { capas } = normalizar(
      await leerDataset(path.join(dir, 'organos.shp'), { gdalDir: GDAL }),
    )
    expect(capas[0].total).toBe(2)
    expect(capas[0].muestra.map((m) => m.nombre)).toContain('Contraloría Universitaria')
    const amb = normalizar(await leerDataset(path.join(dir, 'ambientes.shp'), { gdalDir: GDAL }))
      .capas[0]
    expect(amb.campos.map((c) => c.nombre)).toContain('sup_m2')
    for (const c of amb.campos) expect(c.nombre.length).toBeLessThanOrEqual(10)
    expect(amb.muestra[0].sup_m2).toBe(42.5)
    expect(await readFile(path.join(dir, 'LEEME.txt'), 'utf8')).toContain('sup_m2  ←  superficieM2')
    const ext = archivos.find((f) => f.startsWith('ext_7') && f.endsWith('.shp'))
    expect(
      normalizar(await leerDataset(path.join(dir, ext), { gdalDir: GDAL })).capas[0].muestra[0]
        .nombre,
    ).toBe('Aula Ñandú')
  })

  it('srid=32720: el .prj es UTM 20S y las coordenadas quedan en metros', async () => {
    const dir = await descargar('capas=organos&formato=shp&srid=32720', 'shp32720')
    expect(await readFile(path.join(dir, 'organos.prj'), 'utf8')).toMatch(
      /UTM_Zone_20S|UTM zone 20S/i,
    )
    const { capas } = normalizar(
      await leerDataset(path.join(dir, 'organos.shp'), { gdalDir: GDAL }),
    )
    expect(capas[0].srid).toBe(32720)
    expect(capas[0].extension[0]).toBeGreaterThan(100_000) // metros, no grados
  })

  it('File Geodatabase: una .gdb con todas las capas y nombres de campo largos', async () => {
    const dir = await descargar('capas=organos,ambientes&formato=gdb&srid=4326', 'gdb')
    expect(await readdir(dir)).toEqual(expect.arrayContaining(['sig_uagrm.gdb', 'LEEME.txt']))
    const { capas } = normalizar(
      await leerDataset(path.join(dir, 'sig_uagrm.gdb'), { gdalDir: GDAL }),
    )
    expect(capas.map((c) => [c.nombre, c.total]).sort()).toEqual([
      ['ambientes', 1],
      ['organos', 2],
    ])
    expect(capas.find((c) => c.nombre === 'ambientes').campos.map((c) => c.nombre)).toContain(
      'superficieM2',
    )
    expect(capas.find((c) => c.nombre === 'organos').muestra.map((m) => m.nombre)).toContain(
      'Guardería Gabrielito',
    )
  })
})
