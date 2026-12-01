import request from 'supertest'
import { crearApp } from '../../app.js'

const punto = { type: 'Point', coordinates: [-63.19, -17.77] }
const FILAS = {
  organo_especial: [{ idOrgano: 1, nombre: 'CEU', tipoOrgano: 'corte_electoral', geom: punto }],
  ambiente: [],
  sendero: [],
  punto_interes: [{ idPunto: 1, idOrgano: null, tipo: 'entrada', nombre: 'Puerta', geom: punto }],
}
const pool = {
  query: async (sql) => ({
    rows: FILAS[Object.keys(FILAS).find((t) => new RegExp(`FROM ${t}`).test(sql))],
  }),
}
const app = () => crearApp({ pool, corsOrigin: 'http://x', jwtSecret: 's'.repeat(32) })

describe('GET /api/capas', () => {
  it('200 sin token con 4 FeatureCollection RFC 7946', async () => {
    const res = await request(app()).get('/api/capas')
    expect(res.status).toBe(200)
    expect(Object.keys(res.body)).toEqual(['organos', 'ambientes', 'senderos', 'puntos'])
    for (const fc of Object.values(res.body)) expect(fc.type).toBe('FeatureCollection')
    expect(res.body.organos.features[0]).toEqual({
      type: 'Feature',
      geometry: punto,
      properties: { idOrgano: 1, nombre: 'CEU', tipoOrgano: 'corte_electoral' },
    })
    expect(res.body.puntos.features[0].properties.tipo).toBe('entrada')
  })

  it('solo consulta órganos activos', async () => {
    const sqls = []
    const p = { query: async (s) => (sqls.push(s), { rows: [] }) }
    await request(crearApp({ pool: p, corsOrigin: 'x', jwtSecret: 's'.repeat(32) })).get(
      '/api/capas',
    )
    expect(sqls.filter((s) => /estado = 'activo'/.test(s))).toHaveLength(3)
  })

  it('500 uniforme si la BD falla', async () => {
    const p = { query: async () => Promise.reject(new Error('caída')) }
    const res = await request(
      crearApp({ pool: p, corsOrigin: 'x', jwtSecret: 's'.repeat(32) }),
    ).get('/api/capas')
    expect(res.status).toBe(500)
  })
})
