import jwt from 'jsonwebtoken'
import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { crearApp } from '../../app.js'

const SECRET = 's'.repeat(32)
const token = jwt.sign({ rol: 'administrador' }, SECRET, { subject: '1' })
const FC = { type: 'FeatureCollection', features: [] }

// Pool falso con dos capas: 1 publicada y 2 sin publicar. Imita el filtro de la consulta.
const montar = () => {
  const consultas = []
  const capas = { 1: true, 2: false }
  const pool = {
    query: async (sql, params) => {
      consultas.push({ sql, params })
      const [id, otro] = params
      if (!(id in capas)) return { rows: [] }
      if (sql.startsWith('UPDATE')) return { rows: [{ id, visiblePublico: otro }] }
      return { rows: capas[id] || !otro ? [{ fc: FC }] : [] }
    },
  }
  return { app: crearApp({ pool, corsOrigin: 'http://x', jwtSecret: SECRET }), consultas }
}

describe('GET /api/capas-externas/:id/geojson (T-071 S4, mínimo de T-072)', () => {
  it('pública sin sesión → 200 FeatureCollection armada en PostGIS', async () => {
    const { app, consultas } = montar()
    const res = await request(app).get('/api/capas-externas/1/geojson')
    expect(res.status).toBe(200)
    expect(res.body).toEqual(FC)
    expect(consultas[0].sql).toMatch(/ST_AsGeoJSON/)
    expect(consultas[0].params).toEqual([1, true])
  })

  it('sin publicar: 404 sin sesión o con token falso; 200 con sesión', async () => {
    const { app } = montar()
    expect((await request(app).get('/api/capas-externas/2/geojson')).status).toBe(404)
    const falso = jwt.sign({ rol: 'administrador' }, 'x'.repeat(32))
    expect((await request(app).get('/api/capas-externas/2/geojson').set('Authorization', `Bearer ${falso}`)).status).toBe(404)
    expect((await request(app).get('/api/capas-externas/2/geojson').set('Authorization', `Bearer ${token}`)).status).toBe(200)
  })

  it('id no numérico o inexistente → 404 sin consultar', async () => {
    const { app, consultas } = montar()
    expect((await request(app).get('/api/capas-externas/abc/geojson')).status).toBe(404)
    expect(consultas).toEqual([])
    expect((await request(app).get('/api/capas-externas/9/geojson')).status).toBe(404)
  })
})

describe('PUT /api/capas-externas/:id (T-071 S4: solo visiblePublico; el resto es T-073)', () => {
  const put = (app, id, cuerpo, t = token) =>
    request(app).put(`/api/capas-externas/${id}`).set('Authorization', `Bearer ${t}`).send(cuerpo)

  it('publica la capa → 200 CapaExterna', async () => {
    const { app, consultas } = montar()
    const res = await put(app, 2, { visiblePublico: true })
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ id: 2, visiblePublico: true })
    expect(consultas[0].sql).toMatch(/SET visible_publico = \$2/)
  })

  it('401 sin sesión; 422 si no es booleano; 404 si no existe', async () => {
    const { app, consultas } = montar()
    expect((await request(app).put('/api/capas-externas/2').send({ visiblePublico: true })).status).toBe(401)
    const mal = await put(app, 2, { visiblePublico: 'sí' })
    expect(mal.status).toBe(422)
    expect(mal.body.error.campos.visiblePublico).toBeDefined()
    expect(consultas).toEqual([])
    expect((await put(app, 9, { visiblePublico: true })).status).toBe(404)
  })
})
