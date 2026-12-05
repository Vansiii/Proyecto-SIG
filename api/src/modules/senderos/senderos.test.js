import jwt from 'jsonwebtoken'
import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { crearApp } from '../../app.js'

const SECRET = 's'.repeat(32)
const token = jwt.sign({ rol: 'administrador' }, SECRET, { subject: '7' })
const linea = (x = -63.19) => ({
  type: 'LineString',
  coordinates: [
    [x, -17.77],
    [x + 0.0005, -17.77],
  ],
})
const punto = (x = -63.19) => ({ type: 'Point', coordinates: [x, -17.77] })

// "PostGIS" falso: x >= 0 = fuera del campus; nombre 'lazo' = inválida; aislado si opciones.aislado.
function crearBD({ aislado = false, existe = true } = {}) {
  const sentencias = []
  const consulta = async (sql, p = []) => {
    const s = sql.trim().replace(/\s+/g, ' ')
    sentencias.push(s.split(' ').slice(0, 3).join(' '))
    if (/ST_IsValid\(g\)/.test(s)) {
      const geo = JSON.parse(p[0])
      return { rows: [{ valido: geo.coordinates.length !== 3, dentro: geo.coordinates[0][0] < 0 }] }
    }
    if (/AS dentro$/.test(s)) return { rows: [{ dentro: JSON.parse(p[0]).coordinates[0] < 0 }] }
    if (/^INSERT INTO sendero/.test(s)) return { rows: [{ id: 9 }] }
    if (/^(UPDATE sendero|DELETE FROM)/.test(s)) return { rowCount: existe ? 1 : 0, rows: [] }
    if (/WHERE s\.id_sendero = \$1/.test(s))
      return {
        rows: existe ? [{ idSendero: p[0], tipoVia: 'peatonal', aislado, geom: linea() }] : [],
      }
    if (/^(INSERT INTO punto_interes|UPDATE punto_interes)/.test(s))
      return existe
        ? { rows: [{ idPunto: 3, tipo: 'extintor', nombre: 'E1', geom: punto() }] }
        : { rows: [] }
    return { rows: [], rowCount: 0 }
  }
  return { sentencias, query: consulta, connect: async () => ({ query: consulta, release() {} }) }
}
const montar = (opciones) => {
  const bd = crearBD(opciones)
  const api = request(crearApp({ pool: bd, corsOrigin: 'x', jwtSecret: SECRET }))
  const con = (r) => r.set('Authorization', `Bearer ${token}`)
  return { bd, api, con }
}
const sendero = (extra = {}) => ({
  nombre: 'Av. central',
  tipoVia: 'peatonal',
  geometry: linea(),
  ...extra,
})

describe('/api/senderos (CU-11)', () => {
  it('sin token responde 401 y no toca la BD', async () => {
    const { bd, api } = montar()
    const r = await api.post('/api/senderos').send(sendero())
    expect(r.status).toBe(401)
    expect(bd.sentencias).toEqual([])
  })

  it('crea: bloquea, inserta, conecta y reconstruye en la misma transacción (S3, S4)', async () => {
    const { bd, api, con } = montar()
    const r = await con(api.post('/api/senderos')).send(sendero())
    expect(r.status).toBe(201)
    expect(r.body).toMatchObject({
      type: 'Feature',
      properties: { idSendero: 9 },
      advertencias: [],
    })
    const orden = [
      'BEGIN',
      'LOCK TABLE',
      'INSERT INTO',
      'SELECT fn_conectar_sendero($1)',
      'SELECT fn_reconstruir_red()',
      'COMMIT',
    ]
    const pos = orden.map((o) =>
      bd.sentencias.findIndex((s) => s.startsWith(o.split(' ').slice(0, 3).join(' '))),
    )
    expect(pos.every((x) => x >= 0)).toBe(true)
    expect([...pos].sort((a, b) => a - b)).toEqual(pos)
  })

  it('A1: sendero aislado se guarda con advertencia SENDERO_AISLADO', async () => {
    const { api, con } = montar({ aislado: true })
    const r = await con(api.put('/api/senderos/4')).send(sendero())
    expect(r.status).toBe(200)
    expect(r.body.advertencias).toEqual([{ codigo: 'SENDERO_AISLADO', idSendero: 4 }])
  })

  it('A3: fuera del campus responde 422 FUERA_DEL_CAMPUS y revierte', async () => {
    const { bd, api, con } = montar()
    const r = await con(api.post('/api/senderos')).send(sendero({ geometry: linea(1) }))
    expect(r.status).toBe(422)
    expect(r.body.error.codigo).toBe('FUERA_DEL_CAMPUS')
    expect(bd.sentencias).toContain('ROLLBACK')
    expect(bd.sentencias.some((s) => s.startsWith('INSERT'))).toBe(false)
  })

  it('valida tipo de vía y forma de la línea antes de abrir la transacción', async () => {
    const { bd, api, con } = montar()
    const r = await con(api.post('/api/senderos')).send({
      tipoVia: 'tren',
      geometry: { type: 'LineString', coordinates: [[1, 2]] },
    })
    expect(r.status).toBe(422)
    expect(Object.keys(r.body.error.campos).sort()).toEqual(['geometry', 'tipoVia'])
    expect(bd.sentencias).toEqual([])
  })

  it('línea inválida responde 422 GEOMETRIA_INVALIDA', async () => {
    const { api, con } = montar()
    const g = {
      type: 'LineString',
      coordinates: [
        [-63.19, -17.77],
        [-63.18, -17.77],
        [-63.19, -17.77],
      ],
    }
    const r = await con(api.post('/api/senderos')).send(sendero({ geometry: g }))
    expect(r.status).toBe(422)
    expect(r.body.error.codigo).toBe('GEOMETRIA_INVALIDA')
  })

  it('PUT y DELETE de un sendero que no existe responden 404', async () => {
    const { api, con } = montar({ existe: false })
    expect((await con(api.put('/api/senderos/4')).send(sendero())).status).toBe(404)
    expect((await con(api.delete('/api/senderos/4'))).status).toBe(404)
    expect((await con(api.delete('/api/senderos/abc'))).status).toBe(404)
  })

  it('A2: eliminar responde 204 y reconstruye la red', async () => {
    const { bd, api, con } = montar()
    const r = await con(api.delete('/api/senderos/4'))
    expect(r.status).toBe(204)
    expect(bd.sentencias).toContain('SELECT fn_reconstruir_red()')
    expect(bd.sentencias).toContain('COMMIT')
  })
})

describe('/api/puntos (CU-11 paso 4)', () => {
  it('crea un extintor con nombre', async () => {
    const { api, con } = montar()
    const r = await con(api.post('/api/puntos')).send({
      tipo: 'extintor',
      nombre: 'E1',
      geometry: punto(),
    })
    expect(r.status).toBe(201)
    expect(r.body.properties).toMatchObject({ idPunto: 3, tipo: 'extintor' })
  })

  it('exige tipo de seguridad y nombre', async () => {
    const { api, con } = montar()
    const r = await con(api.post('/api/puntos')).send({
      tipo: 'servicio',
      nombre: ' ',
      geometry: punto(),
    })
    expect(r.status).toBe(422)
    expect(Object.keys(r.body.error.campos).sort()).toEqual(['nombre', 'tipo'])
  })

  it('T-088: acepta entradas del campus y las lista junto a extintores y centros médicos', async () => {
    const { api, con, bd } = montar()
    const r = await con(api.post('/api/puntos')).send({
      tipo: 'entrada',
      nombre: 'Puerta 1',
      geometry: punto(),
    })
    expect(r.status).toBe(201)
    const sqls = []
    const espia = { ...bd, query: async (s, p) => (sqls.push(s), bd.query(s, p)) }
    await con(
      request(crearApp({ pool: espia, corsOrigin: 'x', jwtSecret: SECRET })).get('/api/puntos'),
    )
    expect(sqls.find((s) => /FROM punto_interes/.test(s))).toMatch(/'entrada'/)
  })

  it('fuera del campus responde 422 y un punto ajeno o inexistente 404', async () => {
    const { api, con } = montar({ existe: false })
    const fueraR = await con(api.post('/api/puntos')).send({
      tipo: 'extintor',
      nombre: 'E',
      geometry: punto(1),
    })
    expect(fueraR.body.error.codigo).toBe('FUERA_DEL_CAMPUS')
    expect(
      (
        await con(api.put('/api/puntos/3')).send({
          tipo: 'extintor',
          nombre: 'E',
          geometry: punto(),
        })
      ).status,
    ).toBe(404)
    expect((await con(api.delete('/api/puntos/3'))).status).toBe(404)
  })
})
