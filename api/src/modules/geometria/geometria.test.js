import jwt from 'jsonwebtoken'
import request from 'supertest'
import { crearApp } from '../../app.js'

const SECRET = 's'.repeat(32)
const token = jwt.sign({ rol: 'administrador' }, SECRET, { subject: '7' })

const cuadrado = (x = -63.19, y = -17.77, l = 0.0004) => ({
  type: 'Polygon',
  coordinates: [
    [
      [x, y],
      [x + l, y],
      [x + l, y + l],
      [x, y + l],
      [x, y],
    ],
  ],
})
const lazo = {
  type: 'Polygon',
  coordinates: [
    [
      [0, 0],
      [1, 1],
      [1, 0],
      [0, 1],
      [0, 0],
    ],
  ],
}
const fc = (...partes) => ({
  type: 'FeatureCollection',
  features: partes.map(([geometry, properties = {}]) => ({
    type: 'Feature',
    geometry,
    properties,
  })),
})
const punto = { type: 'Point', coordinates: [-63.1898, -17.7698] }

// "PostGIS" falso: lazo = autointersección; longitud >= 0 = fuera del campus.
function crearBD({ organo = true } = {}) {
  const sentencias = []
  const consulta = async (sql, p = []) => {
    sentencias.push(sql.trim().split(/\s+/).slice(0, 3).join(' '))
    if (/^SELECT 1 FROM organo_especial/.test(sql)) return { rowCount: organo ? 1 : 0, rows: [] }
    if (/ST_IsValid\(g\)/.test(sql)) {
      const anillo = JSON.parse(p[0]).coordinates[0]
      const cruzado = anillo[1][0] === 1
      return {
        rows: [
          {
            valido: !cruzado,
            motivo: cruzado ? 'Self-intersection[0.5 0.5]' : 'Valid Geometry',
            dentro: anillo[0][0] < 0,
          },
        ],
      }
    }
    if (/^SELECT \(NOT EXISTS/.test(sql))
      return { rows: [{ dentro: JSON.parse(p[0]).coordinates[0] < 0 }] }
    if (/^UPDATE (ambiente|punto_interes)/.test(sql)) return { rowCount: 1, rows: [] }
    if (/FROM ambiente WHERE id_organo/.test(sql))
      return { rows: [{ idAmbiente: 1, superficieM2: 120.5, geom: cuadrado() }] }
    if (/FROM punto_interes WHERE id_organo/.test(sql))
      return { rows: [{ idPunto: 1, tipo: 'entrada', geom: punto }] }
    return { rows: [], rowCount: 0 }
  }
  return { sentencias, query: consulta, connect: async () => ({ query: consulta, release() {} }) }
}
const montar = (opciones) => {
  const bd = crearBD(opciones)
  const api = request(crearApp({ pool: bd, corsOrigin: 'x', jwtSecret: SECRET }))
  const put = (cuerpo) =>
    api.put('/api/organos/1/geometria').set('Authorization', `Bearer ${token}`).send(cuerpo)
  return { bd, api, put }
}
const escribio = (bd) =>
  bd.sentencias.some((s) => /^(INSERT|DELETE|UPDATE organo_especial)/.test(s))

describe('PUT /api/organos/:id/geometria (CU-03)', () => {
  it('401 sin token', async () => {
    const { api } = montar()
    expect((await api.put('/api/organos/1/geometria').send({})).status).toBe(401)
  })

  it('guarda en una transacción, actualiza la ubicación y devuelve la superficie', async () => {
    const { bd, put } = montar()
    const res = await put({
      ambientes: fc([cuadrado(), { idAmbiente: 1 }], [cuadrado(-63.188)]),
      puntos: fc([punto, { tipo: 'entrada' }]),
    })
    expect(res.status).toBe(200)
    expect(res.body.superficieTotalM2).toBe(120.5)
    expect(bd.sentencias[0]).toBe('BEGIN')
    expect(bd.sentencias.at(-1)).toBe('COMMIT')
    expect(bd.sentencias.filter((s) => s === 'INSERT INTO ambiente')).toHaveLength(1)
    expect(bd.sentencias.filter((s) => s === 'UPDATE ambiente SET')).toHaveLength(1)
    expect(bd.sentencias).toContain('UPDATE organo_especial SET')
  })

  it('A1: autointersección → 422 GEOMETRIA_INVALIDA con motivo, sin escribir y con ROLLBACK', async () => {
    const { bd, put } = montar()
    const res = await put({ ambientes: fc([cuadrado()], [lazo]) })
    expect(res.status).toBe(422)
    expect(res.body.error).toMatchObject({
      codigo: 'GEOMETRIA_INVALIDA',
      campos: {
        capa: 'ambientes',
        indice: '1',
        motivo: expect.stringContaining('Self-intersection'),
      },
    })
    expect(escribio(bd)).toBe(false)
    expect(bd.sentencias.at(-1)).toBe('ROLLBACK')
  })

  it('A1: fuera del campus → 422 FUERA_DEL_CAMPUS', async () => {
    const { bd, put } = montar()
    const res = await put({ ambientes: fc([cuadrado(10, 10)]) })
    expect(res.status).toBe(422)
    expect(res.body.error.codigo).toBe('FUERA_DEL_CAMPUS')
    expect(escribio(bd)).toBe(false)
  })

  it('punto fuera del campus → 422 con la capa «puntos»', async () => {
    const { put } = montar()
    const res = await put({
      puntos: fc([{ type: 'Point', coordinates: [10, 10] }, { tipo: 'extintor' }]),
    })
    expect(res.body.error).toMatchObject({ codigo: 'FUERA_DEL_CAMPUS', campos: { capa: 'puntos' } })
  })

  it.each([
    ['sin tipo de punto', { puntos: fc([punto]) }],
    ['tipo de punto desconocido', { puntos: fc([punto, { tipo: 'cafe' }]) }],
    [
      'polígono sin cerrar',
      {
        ambientes: fc([
          {
            type: 'Polygon',
            coordinates: [
              [
                [0, 0],
                [1, 1],
              ],
            ],
          },
        ]),
      },
    ],
    [
      'coordenadas no numéricas',
      { puntos: fc([{ type: 'Point', coordinates: ['a', 'b'] }, { tipo: 'entrada' }]) },
    ],
    ['tipo de geometría equivocado', { ambientes: fc([punto]) }],
  ])('422 por forma inválida: %s', async (_, cuerpo) => {
    const { bd, put } = montar()
    const res = await put(cuerpo)
    expect(res.status).toBe(422)
    expect(escribio(bd)).toBe(false)
  })

  it('422 si no es una FeatureCollection', async () => {
    const { put } = montar()
    expect((await put({ ambientes: { type: 'Polygon' } })).body.error.codigo).toBe(
      'DATOS_INVALIDOS',
    )
  })

  it('404 si el órgano no existe (con ROLLBACK)', async () => {
    const { bd, put } = montar({ organo: false })
    expect((await put({ ambientes: fc() })).status).toBe(404)
    expect(bd.sentencias.at(-1)).toBe('ROLLBACK')
  })

  it('un fallo de PostGIS al leer el GeoJSON es un 422, no un 500', async () => {
    const { bd, put } = montar()
    const original = bd.query
    bd.connect = async () => ({
      query: async (sql, p) =>
        /ST_IsValid\(g\)/.test(sql)
          ? Promise.reject(Object.assign(new Error('invalid GeoJSON'), { code: 'XX000' }))
          : original(sql, p),
      release() {},
    })
    expect((await put({ ambientes: fc([cuadrado()]) })).status).toBe(422)
  })
})

describe('GET /api/organos/:id/geometria', () => {
  it('401 sin token y 200 con ambientes, puntos y límite', async () => {
    const { api } = montar()
    expect((await api.get('/api/organos/1/geometria')).status).toBe(401)
    const res = await api.get('/api/organos/1/geometria').set('Authorization', `Bearer ${token}`)
    expect(res.status).toBe(200)
    expect(Object.keys(res.body).sort()).toEqual(['ambientes', 'limite', 'puntos'])
    expect(res.body.ambientes.features[0].properties.idAmbiente).toBe(1)
  })
})
