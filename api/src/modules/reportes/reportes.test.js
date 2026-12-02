import jwt from 'jsonwebtoken'
import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { crearApp } from '../../app.js'

const SECRET = 's'.repeat(32)
const REPORTE = {
  filas: [{ idOrgano: 1, nombre: 'Canal 11', tipo: 'canal_tv', superficieM2: 650, clasificaciones: ['grande'] }],
  totalM2: 650,
}
const montar = () => {
  const consultas = []
  const pool = { query: async (sql) => (consultas.push(sql), { rows: [REPORTE] }) }
  return { consultas, app: crearApp({ pool, corsOrigin: 'http://x', jwtSecret: SECRET }) }
}

describe('GET /api/reportes/infraestructura (CU-10 S1)', () => {
  it('401 sin token y no consulta la base', async () => {
    const { app, consultas } = montar()
    const res = await request(app).get('/api/reportes/infraestructura')
    expect(res.status).toBe(401)
    expect(consultas).toHaveLength(0)
  })

  it('200 con {filas, totalM2} desde la vista, ordenado por tipo, en una consulta', async () => {
    const { app, consultas } = montar()
    const token = jwt.sign({ rol: 'administrador' }, SECRET, { subject: '1' })
    const res = await request(app)
      .get('/api/reportes/infraestructura')
      .set('Authorization', `Bearer ${token}`)
    expect(res.status).toBe(200)
    expect(res.body).toEqual(REPORTE)
    expect(consultas).toHaveLength(1)
    expect(consultas[0]).toMatch(/FROM v_tabla_infraestructura/)
    expect(consultas[0]).toMatch(/ORDER BY f\.tipo/)
  })
})
