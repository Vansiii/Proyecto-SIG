import jwt from 'jsonwebtoken'
import request from 'supertest'
import { crearApp } from '../../app.js'

const SECRET = 's'.repeat(32)
const sinTildes = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

// BD en memoria: despacha por la forma del SQL (el repositorio es el único que lo escribe).
function crearPoolFalso() {
  const filas = [
    {
      id: 1,
      nombre: 'Defensoría Universitaria',
      tipo: 'defensoria_universitaria',
      estado: 'activo',
    },
  ]
  const vista = (f) => ({ idOrgano: f.id, nombre: f.nombre, tipoOrgano: f.tipo, estado: f.estado })
  const auditoria = []
  return {
    filas,
    auditoria,
    query: async (sql, p = []) => {
      if (/^SELECT 1 FROM organo_especial/.test(sql)) {
        const n = filas.filter((f) => sinTildes(f.nombre) === sinTildes(p[0]) && f.id !== p[1])
        return { rowCount: n.length, rows: n }
      }
      if (/^INSERT/.test(sql)) {
        const f = { id: filas.length + 1, nombre: p[0], tipo: p[1], estado: 'activo' }
        filas.push(f)
        auditoria.push(p[3])
        return { rows: [vista(f)] }
      }
      if (/SET estado = 'inactivo'/.test(sql)) {
        const f = filas.find((x) => x.id === p[0])
        if (f) f.estado = 'inactivo'
        auditoria.push(p[1])
        return { rowCount: f ? 1 : 0, rows: [] }
      }
      if (/^UPDATE/.test(sql)) {
        const f = filas.find((x) => x.id === p[0])
        if (f) Object.assign(f, { nombre: p[1], tipo: p[2], estado: p[4] ?? f.estado })
        auditoria.push(p[5])
        return { rows: f ? [vista(f)] : [] }
      }
      return { rows: filas.map(vista) }
    },
  }
}

const token = jwt.sign({ rol: 'administrador' }, SECRET, { subject: '7' })
const montar = () => {
  const pool = crearPoolFalso()
  const api = request(crearApp({ pool, corsOrigin: 'x', jwtSecret: SECRET }))
  const con = (r) => r.set('Authorization', `Bearer ${token}`)
  return { pool, api, con }
}
const nuevo = { nombre: 'Guardería Gabrielito', tipo: 'guarderia', descripcion: 'Cuidado infantil' }

describe('escritura de órganos (CU-02)', () => {
  it.each([
    ['POST', '/api/organos'],
    ['PUT', '/api/organos/1'],
    ['DELETE', '/api/organos/1'],
    ['GET', '/api/organos?todos=1'],
  ])('401 sin token: %s %s', async (metodo, ruta) => {
    const { api } = montar()
    expect((await api[metodo.toLowerCase()](ruta).send(nuevo)).status).toBe(401)
  })

  it('GET ?todos=1 con token incluye inactivos', async () => {
    const { api, con } = montar()
    const res = await con(api.get('/api/organos?todos=1'))
    expect(res.status).toBe(200)
    expect(res.body[0]).toMatchObject({ idOrgano: 1, estado: 'activo' })
  })

  it('201 crea y registra al usuario del token', async () => {
    const { api, con, pool } = montar()
    const res = await con(api.post('/api/organos').send(nuevo))
    expect(res.status).toBe(201)
    expect(res.body.nombre).toBe('Guardería Gabrielito')
    expect(pool.auditoria).toEqual([7])
  })

  it('409 con nombre duplicado sin distinguir mayúsculas ni tildes (A1)', async () => {
    const { api, con } = montar()
    const res = await con(
      api.post('/api/organos').send({ ...nuevo, nombre: 'DEFENSORIA universitaria' }),
    )
    expect(res.status).toBe(409)
    expect(res.body.error).toMatchObject({ codigo: 'NOMBRE_DUPLICADO' })
    expect(res.body.error.campos.nombre).toBeTruthy()
  })

  it('409 si la BD rechaza por unicidad (carrera entre dos guardados)', async () => {
    const { pool, api, con } = montar()
    const original = pool.query
    pool.query = async (sql, p) => {
      if (/^INSERT/.test(sql)) throw Object.assign(new Error('dup'), { code: '23505' })
      return original(sql, p)
    }
    expect((await con(api.post('/api/organos').send(nuevo))).status).toBe(409)
  })

  it.each([
    [{ ...nuevo, nombre: '  ' }, 'nombre'],
    [{ ...nuevo, nombre: 'x'.repeat(121) }, 'nombre'],
    [{ ...nuevo, tipo: 'otro' }, 'tipo'],
    [{ ...nuevo, estado: 'borrado' }, 'estado'],
  ])('422 con el campo inválido %#', async (cuerpo, campo) => {
    const { api, con } = montar()
    const res = await con(api.post('/api/organos').send(cuerpo))
    expect(res.status).toBe(422)
    expect(res.body.error.campos[campo]).toBeTruthy()
  })

  it('PUT 200 permite conservar el propio nombre y reactivar', async () => {
    const { api, con, pool } = montar()
    pool.filas[0].estado = 'inactivo'
    const res = await con(
      api.put('/api/organos/1').send({
        nombre: 'Defensoría Universitaria',
        tipo: 'defensoria_universitaria',
        estado: 'activo',
      }),
    )
    expect(res.status).toBe(200)
    expect(res.body.estado).toBe('activo')
  })

  it('PUT/DELETE 404 si no existe', async () => {
    const { api, con } = montar()
    expect((await con(api.put('/api/organos/99').send(nuevo))).status).toBe(404)
    expect((await con(api.delete('/api/organos/99'))).status).toBe(404)
    expect((await con(api.delete('/api/organos/abc'))).status).toBe(404)
  })

  it('DELETE 204 es baja lógica (A2): la fila sigue, inactiva', async () => {
    const { api, con, pool } = montar()
    expect((await con(api.delete('/api/organos/1'))).status).toBe(204)
    expect(pool.filas).toHaveLength(1)
    expect(pool.filas[0].estado).toBe('inactivo')
  })
})
