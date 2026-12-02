import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { mkdtemp, readdir, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import sieteZip from '7zip-bin'
import jwt from 'jsonwebtoken'
import request from 'supertest'
import { beforeAll, describe, expect, it } from 'vitest'
import { crearApp } from '../../app.js'
import { argumentosOgr2ogr, binGdal } from './gdal.js'
import { guardarCapa, LOTE, PALETA } from './interop.repository.js'

const SECRET = 's'.repeat(32)
const token = jwt.sign({ rol: 'administrador' }, SECRET, { subject: '7' })
const GDAL = process.env.GDAL_BIN_DIR
const FIXTURE = path.resolve(import.meta.dirname, '../../../test/fixtures/UAGRM.gdb.zip')
const ORGANOS = JSON.parse(
  readFileSync(path.resolve(import.meta.dirname, '../../../../Proyecto SIG/organos_datos.json'), 'utf8'),
).filas

// Pool falso: el análisis recibe extensiones; cada capa importada va por connect() con BEGIN/COMMIT/ROLLBACK.
// `fallaEn`: nombre de capa cuyo INSERT de entidades lanza (simula un error de PostGIS a mitad de la capa).
const montar = async ({ fallaEn } = {}) => {
  const raiz = await mkdtemp(path.join(os.tmpdir(), 't071-api-'))
  const log = []
  const entidades = {}
  const capas = {}
  let siguiente = 1
  const cliente = () => {
    let actual
    return {
      release() {},
      query: async (sql, params = []) => {
        if (/^(BEGIN|COMMIT|ROLLBACK)$/.test(sql)) return log.push(`${sql}${actual ? ` ${actual.nombre}` : ''}`), {}
        if (sql.includes('INSERT INTO capa_externa')) {
          actual = { id: siguiente++, nombre: params[0], capa: params }
          entidades[actual.nombre] = []
          capas[actual.nombre] = params
          return { rows: [{ id: actual.id }] }
        }
        if (sql.includes('INSERT INTO entidad_externa')) {
          if (actual.nombre === fallaEn) throw Object.assign(new Error('parse error - invalid geometry'), { code: 'XX000' })
          entidades[actual.nombre].push(...JSON.parse(params[1]))
          return { rows: [] }
        }
        if (sql.includes('UPDATE capa_externa'))
          return { rows: [{ id: actual.id, nombre: actual.nombre, totalEntidades: entidades[actual.nombre].length }] }
        throw new Error(`consulta inesperada: ${sql}`)
      },
    }
  }
  const pool = {
    connect: async () => cliente(),
    query: async (sql, params) => ({
      rows: JSON.parse(params[0]).flatMap((c, i) => (c.srid ? [{ i, extension: [-63.2, -17.78, -63.19, -17.77] }] : [])),
    }),
  }
  const app = crearApp({ pool, corsOrigin: 'http://x', jwtSecret: SECRET, interop: { raiz, gdalDir: GDAL } })
  return { app, raiz, log, entidades, capas }
}

const analizar = (app, archivo, nombre) =>
  request(app).post('/api/interop/analizar').set('Authorization', `Bearer ${token}`).attach('archivo', archivo, nombre)
const importar = (app, cuerpo) =>
  request(app).post('/api/interop/importar').set('Authorization', `Bearer ${token}`).send(cuerpo)
const pedido = (nombreOrigen, extra = {}) => ({ nombreOrigen, nombre: `${nombreOrigen} G4`, grupoOrigen: 'Grupo 4', ...extra })

// Distancia en metros entre dos [lng, lat] cercanos (equirectangular; sobra para ± 1 m en el campus).
const metros = ([a, b], [c, d]) => {
  const k = Math.PI / 180
  return 6_371_000 * Math.hypot((c - a) * k * Math.cos(((b + d) / 2) * k), (d - b) * k)
}

describe('ogr2ogr y guardado por lotes (T-071 S3)', () => {
  it('argumentos: 4326, curvas a segmentos, sin Z/M, dominios; -s_srs solo si falta', () => {
    const a = argumentosOgr2ogr('o.geojson', 'd/x.gdb', 'Modulo')
    expect(a.slice(0, 5)).toEqual(['-f', 'GeoJSON', 'o.geojson', 'd/x.gdb', 'Modulo'])
    expect(a.join(' ')).toMatch(/-t_srs EPSG:4326 .*-nlt CONVERT_TO_LINEAR -dim XY -resolveDomains/)
    expect(a).not.toContain('-s_srs')
    expect(argumentosOgr2ogr('o', 'd/a.shp', 'a', { sridSiFalta: 32720, encoding: 'UTF-8' }).join(' ')).toMatch(
      /-s_srs EPSG:32720 -oo ENCODING=UTF-8$/,
    )
    // CSV: GDAL no le da SRS a las columnas lon/lat; son grados (4326).
    expect(argumentosOgr2ogr('o', 'd/o.csv', 'o').join(' ')).toMatch(/-s_srs EPSG:4326/)
  })

  it('una capa que empieza con «-» no llega a ogr2ogr como opción', () => {
    expect(() => argumentosOgr2ogr('o', 'd', '-sql')).toThrow(/no es válido/)
  })

  it(`inserta en lotes de ${LOTE}, con ST_MakeValid y color de la paleta`, async () => {
    const consultas = []
    const db = {
      query: async (sql, params) => (consultas.push({ sql, params }), { rows: [{ id: 9 }] }),
    }
    const features = Array.from({ length: 2500 }, (_, i) => ({ type: 'Feature', properties: { i }, geometry: null }))
    await guardarCapa(db, { nombre: 'x', tipoGeometria: 'Point', campos: [] }, features)
    const lotes = consultas.filter((c) => c.sql.includes('INSERT INTO entidad_externa'))
    expect(lotes.map((c) => JSON.parse(c.params[1]).length)).toEqual([1000, 1000, 500])
    expect(lotes[0].sql).toMatch(/ST_MakeValid\(ST_SetSRID\(ST_GeomFromGeoJSON/)
    expect(consultas[0].params).toContain(PALETA)
    expect(consultas.at(-1).sql).toMatch(/total_entidades = \(SELECT count\(\*\)/)
  })
})

describe('POST /api/interop/importar con UAGRM.gdb real (T-071 S3, S5)', () => {
  let m
  let res
  let idCarga
  beforeAll(async () => {
    if (GDAL && !existsSync(binGdal(GDAL, process.platform === 'win32' ? 'ogr2ogr.exe' : 'ogr2ogr')))
      throw new Error(`No hay ogr2ogr en GDAL_BIN_DIR=${GDAL}`)
    m = await montar()
    idCarga = (await analizar(m.app, FIXTURE, 'UAGRM.gdb.zip')).body.idCarga
    res = await importar(m.app, {
      idCarga,
      capas: [pedido('Modulo', { campoEtiqueta: 'nombre' }), pedido('OrganoEspecial'), pedido('Infraestructura')],
    })
  })

  it('201 con una CapaExterna por capa: 38 + 6 + 1 entidades', () => {
    expect(res.status).toBe(201)
    expect(res.body.map((c) => [c.nombre, c.totalEntidades])).toEqual([
      ['Modulo G4', 38],
      ['OrganoEspecial G4', 6],
      ['Infraestructura G4', 1],
    ])
  })

  it('cada capa en su transacción; guarda origen, SRID, campos y quién importó', () => {
    expect(m.log).toEqual(['BEGIN', 'COMMIT Modulo G4', 'BEGIN', 'COMMIT OrganoEspecial G4', 'BEGIN', 'COMMIT Infraestructura G4'])
    const [nombre, grupo, formato, archivo, origen, srid, tipo, campos, etiqueta, paleta, por] = m.capas['Modulo G4']
    expect([nombre, grupo, formato, archivo, origen, srid, tipo, etiqueta, paleta, por]).toEqual(
      ['Modulo G4', 'Grupo 4', 'filegdb', 'UAGRM.gdb.zip', 'Modulo', 32720, 'MultiPolygon', 'nombre', PALETA, 7],
    )
    expect(JSON.parse(campos).map((c) => c.nombre)).toContain('nombre')
  })

  it('S5: las coordenadas de OrganoEspecial coinciden ± 1 m con organos_datos.json', () => {
    const puntos = m.entidades['OrganoEspecial G4'].map((f) => f.geometry.coordinates)
    expect(puntos).toHaveLength(6)
    for (const o of ORGANOS) {
      const cerca = Math.min(...puntos.map((p) => metros(p, [o.lon, o.lat])))
      expect(cerca, o.nombre).toBeLessThan(1)
    }
  })

  it('polígonos reproyectados al campus y con atributos con tildes', () => {
    const [lng, lat] = m.entidades['Modulo G4'][0].geometry.coordinates.flat(3)
    expect(lng).toBeCloseTo(-63.19, 1)
    expect(lat).toBeCloseTo(-17.775, 1)
    expect(JSON.stringify(m.entidades['OrganoEspecial G4'].map((f) => f.properties))).toMatch(/Pabellón/)
  })

  it('sin fallas, la carga se borra; volver a importarla → 410 CARGA_VENCIDA', async () => {
    expect(await readdir(m.raiz)).toEqual([])
    const otra = await importar(m.app, { idCarga, capas: [pedido('Modulo')] })
    expect(otra.status).toBe(410)
    expect(otra.body.error.codigo).toBe('CARGA_VENCIDA')
  })
})

describe('POST /api/interop/importar: rollback y validación (T-071 S3)', () => {
  it('si una capa falla: ROLLBACK de esa capa, las demás se guardan y la carga queda para reintentar', async () => {
    const m = await montar({ fallaEn: 'OrganoEspecial G4' })
    const { idCarga } = (await analizar(m.app, FIXTURE, 'UAGRM.gdb.zip')).body
    const res = await importar(m.app, { idCarga, capas: [pedido('OrganoEspecial'), pedido('Infraestructura')] })
    expect(res.status).toBe(201)
    expect(res.body[0]).toEqual({
      nombreOrigen: 'OrganoEspecial',
      error: { codigo: 'GUARDADO_FALLIDO', mensaje: expect.stringMatching(/no quedó nada/) },
    })
    expect(res.body[1]).toMatchObject({ nombre: 'Infraestructura G4', totalEntidades: 1 })
    expect(m.log).toEqual(['BEGIN', 'ROLLBACK OrganoEspecial G4', 'BEGIN', 'COMMIT Infraestructura G4'])
    expect(await readdir(m.raiz)).toEqual([idCarga])
  })

  it('si todas fallan → 422 IMPORTACION_FALLIDA con el motivo por capa', async () => {
    const m = await montar({ fallaEn: 'OrganoEspecial G4' })
    const { idCarga } = (await analizar(m.app, FIXTURE, 'UAGRM.gdb.zip')).body
    const res = await importar(m.app, { idCarga, capas: [pedido('OrganoEspecial')] })
    expect(res.status).toBe(422)
    expect(res.body.error.codigo).toBe('IMPORTACION_FALLIDA')
    expect(res.body.error.campos.OrganoEspecial).toMatch(/no quedó nada/)
  })

  it('401 sin token; idCarga con ruta → 422; idCarga que no existe → 410', async () => {
    const m = await montar()
    expect((await request(m.app).post('/api/interop/importar').send({})).status).toBe(401)
    const ruta = await importar(m.app, { idCarga: '../../etc', capas: [] })
    expect(ruta.status).toBe(422)
    expect(ruta.body.error.campos.idCarga).toBeDefined()
    const vencida = await importar(m.app, { idCarga: '0b6f7c1e-1d2a-4c3b-9e8f-123456789abc', capas: [pedido('Modulo')] })
    expect(vencida.status).toBe(410)
  })

  it('capa fuera de la lista blanca, repetida, sin nombre o etiqueta inexistente → 422 y no se importa nada', async () => {
    const m = await montar()
    const { idCarga } = (await analizar(m.app, FIXTURE, 'UAGRM.gdb.zip')).body
    const res = await importar(m.app, {
      idCarga,
      capas: [
        pedido('Modulo', { campoEtiqueta: 'no_existe' }),
        pedido('Facultad'),
        pedido('Modulo'),
        { nombreOrigen: 'Infraestructura', nombre: '  ' },
      ],
    })
    expect(res.status).toBe(422)
    expect(Object.keys(res.body.error.campos).sort()).toEqual([
      'capas[0].campoEtiqueta',
      'capas[1].nombreOrigen',
      'capas[2].nombreOrigen',
      'capas[3].nombre',
    ])
    expect(m.log).toEqual([])
    expect(await readdir(m.raiz)).toEqual([idCarga])
  })
})

describe('Shapefile sin .prj: A2 pide el SRID (T-071 S3)', () => {
  let zip
  beforeAll(async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 't071-shp-'))
    execFileSync(sieteZip.path7za, ['x', FIXTURE, `-o${dir}`, '-y', '-bd'])
    execFileSync(binGdal(GDAL, 'ogr2ogr'), ['-f', 'ESRI Shapefile', '-lco', 'ENCODING=CP1252', path.join(dir, 'shp'), path.join(dir, 'UAGRM.gdb'), 'OrganoEspecial'], { stdio: 'ignore' })
    await rm(path.join(dir, 'shp', 'OrganoEspecial.prj'))
    await rm(path.join(dir, 'shp', 'OrganoEspecial.cpg'))
    zip = path.join(dir, 'organos.zip')
    execFileSync(sieteZip.path7za, ['a', '-tzip', '-bd', zip, path.join(dir, 'shp', '*')])
  })

  it('sin sridSiFalta → 422; con 32720 → 201 en el campus, srid de origen 32720 y tildes CP1252 bien', async () => {
    const m = await montar()
    const { idCarga } = (await analizar(m.app, zip, 'organos.zip')).body
    const sin = await importar(m.app, { idCarga, capas: [pedido('OrganoEspecial')] })
    expect(sin.status).toBe(422)
    expect(sin.body.error.campos['capas[0].sridSiFalta']).toMatch(/32720/)
    const con = await importar(m.app, { idCarga, capas: [pedido('OrganoEspecial', { sridSiFalta: 32720 })] })
    expect(con.status).toBe(201)
    const f = m.entidades['OrganoEspecial G4']
    expect(f).toHaveLength(6)
    const o = ORGANOS[0]
    expect(Math.min(...f.map((x) => metros(x.geometry.coordinates, [o.lon, o.lat])))).toBeLessThan(1)
    expect(JSON.stringify(f.map((x) => x.properties))).toMatch(/Pabellón/)
  })
})
