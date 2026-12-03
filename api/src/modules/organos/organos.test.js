import request from 'supertest'
import { crearApp } from '../../app.js'

const FICHA = { idOrgano: 2, nombre: 'Corte', tipoOrgano: 'corte_electoral', superficieTotalM2: 0 }
const llamadas = []
const pool = {
  query: async (sql, params) => {
    llamadas.push({ sql, params })
    if (/GROUP BY/.test(sql)) return { rows: params[0] === 2 ? [FICHA] : [] }
    if (/fn_organo_en_direccion/.test(sql))
      return { rows: params[0] === -63.19 ? [{ idOrgano: 2, distanciaM: 42.4 }] : [] }
    return { rows: [{ idOrgano: 2, nombre: 'Corte' }] }
  },
}
const app = () => request(crearApp({ pool, corsOrigin: 'x', jwtSecret: 's'.repeat(32) }))
beforeEach(() => (llamadas.length = 0))

describe('GET /api/organos', () => {
  it('lista solo activos, sin token', async () => {
    const res = await app().get('/api/organos')
    expect(res.status).toBe(200)
    expect(llamadas[0].sql).toMatch(/estado = 'activo'/)
  })
})

describe('GET /api/organos/buscar', () => {
  it('pasa q y tipo como parámetros (sin concatenar SQL)', async () => {
    await app().get('/api/organos/buscar').query({ q: 'Defensoría', tipo: 'guarderia' })
    expect(llamadas[0].params).toEqual(['Defensoría', 'guarderia'])
    expect(llamadas[0].sql).not.toContain('Defensoría')
  })

  it('escapa comodines LIKE', async () => {
    await app().get('/api/organos/buscar').query({ q: '100%_' })
    expect(llamadas[0].params[0]).toBe('100\\%\\_')
  })

  it('422 con tipo desconocido', async () => {
    const res = await app().get('/api/organos/buscar').query({ tipo: 'x' })
    expect(res.status).toBe(422)
  })
})

describe('GET /api/organos/:id', () => {
  it('200 con la ficha', async () => {
    const res = await app().get('/api/organos/2')
    expect(res.status).toBe(200)
    expect(res.body).toEqual(FICHA)
  })

  it.each(['99', 'abc', '1e3'])('404 uniforme para %s', async (id) => {
    const res = await app().get(`/api/organos/${id}`)
    expect(res.status).toBe(404)
    expect(res.body.error.codigo).toBe('NO_ENCONTRADO')
  })
})

describe('GET /api/organos/cercano (CU-08 A1)', () => {
  it('200 con la ficha y la distancia redondeada; pasa radio 150 m y ±30° a la BD', async () => {
    const res = await app()
      .get('/api/organos/cercano')
      .query({ lat: '-17.77', lng: '-63.19', rumbo: '0' })
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ ...FICHA, distanciaM: 42 })
    expect(llamadas[0].params).toEqual([-63.19, -17.77, 0, 150, 30])
  })

  it('sin rumbo (sin brújula, S3) manda NULL: el más cercano', async () => {
    const res = await app().get('/api/organos/cercano').query({ lat: '-17.77', lng: '-63.19' })
    expect(res.status).toBe(200)
    expect(llamadas[0].params[2]).toBeNull()
  })

  it('404 SIN_ORGANO_CERCANO si no hay nada en esa dirección', async () => {
    const res = await app()
      .get('/api/organos/cercano')
      .query({ lat: '-17.77', lng: '-63.0', rumbo: '90' })
    expect(res.status).toBe(404)
    expect(res.body.error.codigo).toBe('SIN_ORGANO_CERCANO')
  })

  it.each([
    [{ lng: '-63.19' }],
    [{ lat: '', lng: '-63.19' }],
    [{ lat: '-91', lng: '-63.19' }],
    [{ lat: '-17.77', lng: '1e3' }],
    [{ lat: '-17.77', lng: '-63.19', rumbo: '361' }],
    [{ lat: '-17.77', lng: '-63.19', rumbo: '' }],
    [{ lat: '-17.77', lng: '-63.19', rumbo: 'norte' }],
  ])('422 sin consultar la BD con %j', async (query) => {
    const res = await app().get('/api/organos/cercano').query(query)
    expect(res.status).toBe(422)
    expect(llamadas).toHaveLength(0)
  })
})
