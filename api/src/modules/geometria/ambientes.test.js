import jwt from 'jsonwebtoken'
import request from 'supertest'
import { crearApp } from '../../app.js'

const SECRET = 's'.repeat(32)
const token = jwt.sign({ rol: 'administrador' }, SECRET, { subject: '7' })
const consultas = []
const pool = {
  query: async (sql, p) => {
    consultas.push({ sql, p })
    return p[0] === 4
      ? {
          rows: [
            {
              idAmbiente: 4,
              tipoAmbiente: p[1],
              clasificacion: p[2],
              clasificacionConfirmada: true,
            },
          ],
        }
      : { rows: [] }
  },
}
const put = (id, cuerpo, auth = true) => {
  const r = request(crearApp({ pool, corsOrigin: 'x', jwtSecret: SECRET })).put(
    `/api/ambientes/${id}`,
  )
  return (auth ? r.set('Authorization', `Bearer ${token}`) : r).send(cuerpo)
}
beforeEach(() => (consultas.length = 0))

describe('PUT /api/ambientes/:id (CU-05)', () => {
  it('401 sin token', async () => {
    expect((await put(4, {}, false)).status).toBe(401)
  })

  it('200: guarda tipo y clasificación y deja la clase confirmada', async () => {
    const res = await put(4, { tipoAmbiente: 'oficina', clasificacion: 'mediano' })
    expect(res.status).toBe(200)
    expect(res.body).toMatchObject({
      tipoAmbiente: 'oficina',
      clasificacion: 'mediano',
      clasificacionConfirmada: true,
    })
    expect(consultas[0].sql).toMatch(/clasificacion_confirmada = TRUE/)
    expect(consultas[0].p).toEqual([4, 'oficina', 'mediano'])
  })

  it.each([
    [{ tipoAmbiente: 'cocina', clasificacion: 'grande' }, 'tipoAmbiente'],
    [{ tipoAmbiente: 'oficina', clasificacion: 'enorme' }, 'clasificacion'],
    [{}, 'tipoAmbiente'],
  ])('422 marca el campo inválido %#', async (cuerpo, campo) => {
    const res = await put(4, cuerpo)
    expect(res.status).toBe(422)
    expect(res.body.error.campos[campo]).toBeTruthy()
    expect(consultas).toHaveLength(0)
  })

  it('404 si el ambiente no existe o el id es inválido', async () => {
    const cuerpo = { tipoAmbiente: 'otro', clasificacion: 'pequeno' }
    expect((await put(99, cuerpo)).status).toBe(404)
    expect((await put('abc', cuerpo)).status).toBe(404)
  })
})
