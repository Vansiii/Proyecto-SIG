import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { crc32 } from 'node:zlib'
import sieteZip from '7zip-bin'
import jwt from 'jsonwebtoken'
import request from 'supertest'
import { beforeAll, describe, expect, it } from 'vitest'
import { crearApp } from '../../app.js'
import { binGdal } from './gdal.js'

const SECRET = 's'.repeat(32)
const token = jwt.sign({ rol: 'administrador' }, SECRET, { subject: '1' })
const GDAL = process.env.GDAL_BIN_DIR
const FIXTURE = path.resolve(import.meta.dirname, '../../../test/fixtures/UAGRM.gdb.zip')

// Pool falso: devuelve una extensión 4326 para cada capa con SRID (el cálculo real lo hace PostGIS).
const montar = async (interop = {}) => {
  const raiz = await mkdtemp(path.join(os.tmpdir(), 't070-api-'))
  const consultas = []
  const pool = {
    query: async (sql, params) => {
      consultas.push({ sql, params })
      const capas = JSON.parse(params[0])
      return { rows: capas.flatMap((c, i) => (c.srid ? [{ i, extension: [-63.2, -17.78, -63.19, -17.77] }] : [])) }
    },
  }
  const app = crearApp({
    pool,
    corsOrigin: 'http://x',
    jwtSecret: SECRET,
    interop: { raiz, gdalDir: GDAL, ...interop },
  })
  return { app, raiz, consultas }
}
const analizar = (app, archivo, nombre, campos = {}) => {
  const r = request(app).post('/api/interop/analizar').set('Authorization', `Bearer ${token}`)
  for (const [k, v] of Object.entries(campos)) r.field(k, v)
  return r.attach('archivo', archivo, nombre)
}

// Zip sin compresión armado a mano: permite nombres que ninguna herramienta escribe (../evil.txt).
function zipCrudo(entradas) {
  const partes = []
  const central = []
  let desplazamiento = 0
  for (const [nombre, texto] of entradas) {
    const n = Buffer.from(nombre)
    const d = Buffer.from(texto)
    const local = Buffer.alloc(30)
    local.writeUInt32LE(0x04034b50, 0)
    local.writeUInt16LE(20, 4)
    local.writeUInt32LE(crc32(d), 14)
    local.writeUInt32LE(d.length, 18)
    local.writeUInt32LE(d.length, 22)
    local.writeUInt16LE(n.length, 26)
    const cd = Buffer.alloc(46)
    cd.writeUInt32LE(0x02014b50, 0)
    cd.writeUInt16LE(20, 4)
    cd.writeUInt16LE(20, 6)
    cd.writeUInt32LE(crc32(d), 16)
    cd.writeUInt32LE(d.length, 20)
    cd.writeUInt32LE(d.length, 24)
    cd.writeUInt16LE(n.length, 28)
    cd.writeUInt32LE(desplazamiento, 42)
    partes.push(local, n, d)
    central.push(cd, n)
    desplazamiento += 30 + n.length + d.length
  }
  const cd = Buffer.concat(central)
  const fin = Buffer.alloc(22)
  fin.writeUInt32LE(0x06054b50, 0)
  fin.writeUInt16LE(entradas.length, 8)
  fin.writeUInt16LE(entradas.length, 10)
  fin.writeUInt32LE(cd.length, 12)
  fin.writeUInt32LE(desplazamiento, 16)
  return Buffer.concat([...partes, cd, fin])
}

describe('POST /api/interop/analizar: seguridad (T-070 S3, S5)', () => {
  it('401 sin token y no guarda nada', async () => {
    const { app, raiz } = await montar()
    const res = await request(app).post('/api/interop/analizar').attach('archivo', Buffer.from('x'), 'a.kml')
    expect(res.status).toBe(401)
    expect(await readdir(raiz)).toEqual([])
  })

  it('.exe → 415 y .mxd → 415 con la instrucción del .mpk; no queda nada en disco', async () => {
    const { app, raiz } = await montar()
    const exe = await analizar(app, Buffer.from('MZ'), 'virus.exe')
    expect(exe.status).toBe(415)
    expect(exe.body.error.codigo).toBe('FORMATO_NO_ADMITIDO')
    const mxd = await analizar(app, Buffer.from('x'), 'UAGRM.mxd')
    expect(mxd.status).toBe(415)
    expect(mxd.body.error.mensaje).toMatch(/File → Share As → Map Package \(\.mpk\)/)
    expect(await readdir(raiz)).toEqual([])
  })

  it('zip con ../evil.txt → 400 ARCHIVO_INSEGURO, sin extraer y sin dejar la carga', async () => {
    const { app, raiz } = await montar()
    const res = await analizar(app, zipCrudo([['ok.txt', 'a'], ['../evil.txt', 'malo']]), 'otro-grupo.zip')
    expect(res.status).toBe(400)
    expect(res.body.error.codigo).toBe('ARCHIVO_INSEGURO')
    expect(await readdir(raiz)).toEqual([])
    expect(existsSync(path.join(path.dirname(raiz), 'evil.txt'))).toBe(false)
  })

  it('más grande que el tope → 413 ARCHIVO_GRANDE y se borra lo recibido', async () => {
    const { app, raiz } = await montar({ limiteBytes: 1000 })
    const res = await analizar(app, Buffer.alloc(5000, 'a'), 'grande.geojson')
    expect(res.status).toBe(413)
    expect(res.body.error.codigo).toBe('ARCHIVO_GRANDE')
    expect(await readdir(raiz)).toEqual([])
  })

  it('tiempo agotado → 422 TIEMPO_AGOTADO y se borra la carga', async () => {
    const { app, raiz } = await montar({ timeout: 1 })
    const res = await analizar(app, FIXTURE, 'UAGRM.gdb.zip')
    expect(res.status).toBe(422)
    expect(res.body.error.codigo).toBe('TIEMPO_AGOTADO')
    expect(await readdir(raiz)).toEqual([])
  })

  it('A4: comprimido dañado → 422 ARCHIVO_DANADO; sin capas → 422 SIN_CAPAS', async () => {
    const { app, raiz } = await montar()
    const danado = await analizar(app, Buffer.from('PK\x03\x04 esto no es un zip'), 'roto.zip')
    expect(danado.status).toBe(422)
    expect(danado.body.error.codigo).toBe('ARCHIVO_DANADO')
    const vacio = await analizar(app, zipCrudo([['leeme.txt', 'hola']]), 'vacio.zip')
    expect(vacio.status).toBe(422)
    expect(vacio.body.error.codigo).toBe('SIN_CAPAS')
    expect(await readdir(raiz)).toEqual([])
  })

  it('sin archivo → 400; codificación fuera de la lista → 422', async () => {
    const { app } = await montar()
    const sin = await request(app).post('/api/interop/analizar').set('Authorization', `Bearer ${token}`).field('a', 'b')
    expect(sin.status).toBe(400)
    expect(sin.body.error.codigo).toBe('FALTA_ARCHIVO')
    const enc = await analizar(app, FIXTURE, 'UAGRM.gdb.zip', { encoding: 'EBCDIC' })
    expect(enc.status).toBe(422)
    expect(enc.body.error.campos.encoding).toMatch(/CP1252/)
  })
})

describe('POST /api/interop/analizar con UAGRM.gdb real (T-070 S2, S6)', () => {
  let res
  let raiz
  let consultas
  beforeAll(async () => {
    if (!existsSync(binGdal(GDAL, process.platform === 'win32' ? 'ogrinfo.exe' : 'ogrinfo')) && GDAL)
      throw new Error(`No hay ogrinfo en GDAL_BIN_DIR=${GDAL}`)
    const m = await montar()
    raiz = m.raiz
    consultas = m.consultas
    res = await analizar(m.app, FIXTURE, 'UAGRM.gdb.zip')
  })

  it('200 con idCarga y formato filegdb', () => {
    expect(res.status).toBe(200)
    expect(res.body.idCarga).toMatch(/^[0-9a-f-]{36}$/)
    expect(res.body.formato).toBe('filegdb')
  })

  it('Modulo 38 polígonos, OrganoEspecial 6 puntos, Infraestructura 1; Facultad omitida', () => {
    const resumen = Object.fromEntries(res.body.capas.map((c) => [c.nombre, [c.tipoGeometria, c.total, c.srid]]))
    expect(resumen).toEqual({
      Modulo: ['MultiPolygon', 38, 32720],
      OrganoEspecial: ['Point', 6, 32720],
      Infraestructura: ['Point', 1, 32720],
    })
    expect(res.body.omitidas).toEqual([{ nombre: 'Facultad', motivo: 'sin geometría' }])
  })

  it('campos y 5 filas de muestra con las tildes bien', () => {
    const organos = res.body.capas.find((c) => c.nombre === 'OrganoEspecial')
    expect(organos.campos.map((c) => c.nombre)).toEqual(expect.arrayContaining(['nombre', 'responsable', 'horario']))
    expect(organos.muestra).toHaveLength(5)
    const texto = JSON.stringify(organos.muestra)
    expect(texto).toMatch(/Pabellón|órganos/)
    expect(texto).not.toMatch(/�|Ã/)
  })

  it('la extensión se pide a PostGIS con el SRID y la extensión de origen', () => {
    expect(consultas).toHaveLength(1)
    expect(consultas[0].sql).toMatch(/ST_Transform/)
    expect(JSON.parse(consultas[0].params[0])[0]).toMatchObject({ srid: 32720, e: [expect.any(Number), 8034471.527, expect.any(Number), expect.any(Number)] })
    expect(res.body.capas[0].extension).toEqual([-63.2, -17.78, -63.19, -17.77])
  })

  it('deja carga.json con la lista blanca de capas para importar (T-071)', async () => {
    const carga = JSON.parse(await readFile(path.join(raiz, res.body.idCarga, 'carga.json'), 'utf8'))
    expect(carga).toMatchObject({ archivo: 'UAGRM.gdb.zip', formato: 'filegdb' })
    expect(carga.capas).toContainEqual({
      srid: 32720,
      tipoGeometria: 'MultiPolygon',
      campos: res.body.capas.find((c) => c.nombre === 'Modulo').campos,
      nombre: 'Modulo',
      dataset: path.join('x', 'UAGRM.gdb'),
      capaOrigen: 'Modulo',
      formato: 'filegdb',
    })
  })
})

describe('Shapefile de otro grupo (T-070 S4: A2 sin .prj, A3 codificación)', () => {
  let zip
  beforeAll(async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 't070-shp-'))
    const gdb = path.join(dir, 'UAGRM.gdb')
    execFileSync(sieteZip.path7za, ['x', FIXTURE, `-o${dir}`, '-y', '-bd'])
    // Como lo exporta ArcMap en Windows: CP1252, y aquí sin .prj ni .cpg.
    execFileSync(binGdal(GDAL, 'ogr2ogr'), ['-f', 'ESRI Shapefile', '-lco', 'ENCODING=CP1252', path.join(dir, 'shp'), gdb, 'OrganoEspecial'], { stdio: 'ignore' })
    await rm(path.join(dir, 'shp', 'OrganoEspecial.prj'))
    await rm(path.join(dir, 'shp', 'OrganoEspecial.cpg'))
    zip = path.join(dir, 'organos.zip')
    execFileSync(sieteZip.path7za, ['a', '-tzip', '-bd', zip, path.join(dir, 'shp', '*')])
  })

  it('sin .prj → srid null y formato shapefile; por defecto CP1252 deja las tildes bien', async () => {
    const { app } = await montar()
    const res = await analizar(app, zip, 'organos.zip')
    expect(res.status).toBe(200)
    expect(res.body.formato).toBe('shapefile')
    expect(res.body.capas[0]).toMatchObject({ nombre: 'OrganoEspecial', srid: null, extension: null, total: 6 })
    expect(JSON.stringify(res.body.capas[0].muestra)).toMatch(/Pabellón/)
  })

  it('reanalizar con UTF-8 cambia la lectura (A3)', async () => {
    const { app } = await montar()
    const res = await analizar(app, zip, 'organos.zip', { encoding: 'UTF-8' })
    expect(res.status).toBe(200)
    expect(JSON.stringify(res.body.capas[0].muestra)).not.toMatch(/Pabellón/)
  })
})

describe('nombres, formato y SRID que dependen del contenido (revisión del lote)', () => {
  const punto = JSON.stringify({
    type: 'FeatureCollection',
    features: [{ type: 'Feature', properties: { nombre: 'A' }, geometry: { type: 'Point', coordinates: [-63.19, -17.77] } }],
  })
  const leer = async (raiz, id) => JSON.parse(await readFile(path.join(raiz, id, 'carga.json'), 'utf8'))

  it('tres datasets con la misma capa → tres nombres distintos, todos en carga.json', async () => {
    const { app, raiz } = await montar()
    const zip = zipCrudo(['a', 'b', 'c'].map((d) => [`${d}/calles.geojson`, punto]))
    const res = await analizar(app, zip, 'calles.zip')
    expect(res.status).toBe(200)
    const nombres = res.body.capas.map((c) => c.nombre)
    expect(new Set(nombres).size).toBe(3)
    expect((await leer(raiz, res.body.idCarga)).capas.map((c) => c.nombre)).toEqual(nombres)
  })

  it('el formato sale del dataset con capas, no del primero del comprimido', async () => {
    const { app, raiz } = await montar()
    const kml =
      '<?xml version="1.0"?><kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>pozos</name>' +
      '<Placemark><name>P1</name><Point><coordinates>-63.19,-17.77</coordinates></Point></Placemark></Document></kml>'
    const res = await analizar(app, zipCrudo([['a-leeme.json', 'no es geojson'], ['z-pozos.kml', kml]]), 'mixto.zip')
    expect(res.status).toBe(200)
    expect(res.body.formato).toBe('kml')
    expect((await leer(raiz, res.body.idCarga)).capas.every((c) => c.formato === 'kml')).toBe(true)
  })

  it('CSV con columnas lat/lon → srid 4326 (grados), no el 32720 por defecto', async () => {
    const { app, raiz } = await montar()
    const res = await analizar(app, Buffer.from('nombre,lat,lon\nA,-17.77,-63.19\n'), 'organos.csv')
    expect(res.status).toBe(200)
    expect(res.body.capas[0].srid).toBe(4326)
    expect((await leer(raiz, res.body.idCarga)).capas[0]).toMatchObject({ srid: 4326, formato: 'csv' })
  })
})
