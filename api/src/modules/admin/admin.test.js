import jwt from 'jsonwebtoken'
import request from 'supertest'
import { crearApp } from '../../app.js'

const SECRET = 's'.repeat(32)
const RESUMEN = {
  organosActivos: 6,
  superficieTotalM2: 0,
  senderosKm: 0,
  puntosSeguridad: 0,
  capasExternas: 0,
}
const consultas = []
const pool = { query: async (sql) => (consultas.push(sql), { rows: [RESUMEN] }) }
const app = () => crearApp({ pool, corsOrigin: 'http://x', jwtSecret: SECRET })

describe('GET /api/admin/resumen', () => {
  it('401 sin token', async () => {
    const res = await request(app()).get('/api/admin/resumen')
    expect(res.status).toBe(401)
    expect(consultas).toHaveLength(0)
  })

  it('200 con los 5 indicadores, en una sola consulta', async () => {
    const token = jwt.sign({ rol: 'administrador' }, SECRET, { subject: '1' })
    const res = await request(app())
      .get('/api/admin/resumen')
      .set('Authorization', `Bearer ${token}`)
    expect(res.status).toBe(200)
    expect(Object.keys(res.body).sort()).toEqual(Object.keys(RESUMEN).sort())
    expect(consultas).toHaveLength(1)
  })
})
