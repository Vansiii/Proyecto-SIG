import request from 'supertest'
import { crearApp } from '../../app.js'

const punto = { type: 'Point', coordinates: [-63.26879, -17.33848] }
const FILAS = {
  modulo: [],
  limite_campus: [],
  facultad: [
    { sigla: 'FINOR', nombre: 'Facultad Integral del Norte', municipio: 'Montero', geom: punto },
  ],
}
const pool = {
  query: async (sql) => ({
    rows: FILAS[Object.keys(FILAS).find((t) => new RegExp(`FROM ${t}\\b`).test(sql))],
  }),
}
const app = (p = pool) => crearApp({ pool: p, corsOrigin: 'x', jwtSecret: 's'.repeat(32) })

describe('GET /api/campus', () => {
  it('T-085: incluye las sedes provinciales como FeatureCollection de puntos', async () => {
    const res = await request(app()).get('/api/campus')
    expect(res.status).toBe(200)
    expect(Object.keys(res.body)).toEqual(['modulos', 'limite', 'sedes'])
    expect(res.body.sedes.features[0]).toEqual({
      type: 'Feature',
      geometry: punto,
      properties: { sigla: 'FINOR', nombre: 'Facultad Integral del Norte', municipio: 'Montero' },
    })
  })

  it('solo pide facultades con ubicación', async () => {
    const sqls = []
    await request(app({ query: async (s) => (sqls.push(s), { rows: [] }) })).get('/api/campus')
    expect(sqls.find((s) => /FROM facultad\b/.test(s))).toMatch(/ubicacion IS NOT NULL/)
  })
})
