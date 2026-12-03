import jwt from 'jsonwebtoken'
import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { crearApp } from '../../app.js'

const SECRET = 's'.repeat(32)
const token = jwt.sign({ rol: 'administrador' }, SECRET, { subject: '1' })
const FC = { type: 'FeatureCollection', features: [] }
const falso = jwt.sign({ rol: 'administrador' }, 'x'.repeat(32))

// Pool falso con dos capas: 1 publicada y 2 sin publicar. Imita los filtros de las consultas.
const montar = () => {
  const consultas = []
  const capas = { 1: true, 2: false }
  const pool = {
    query: async (sql, params) => {
      consultas.push({ sql: sql.replace(/\s+/g, ' '), params })
      if (/^SELECT campos/.test(sql)) {
        return params[0] in capas
          ? { rows: [{ campos: [{ nombre: 'NOMBRE' }, { nombre: 'USO' }] }] }
          : { rows: [] }
      }
      if (
        /FROM capa_externa c WHERE \(c\.visible_publico OR NOT \$1\)/.test(sql.replace(/\s+/g, ' '))
      )
        return { rows: [{ id: 1 }, ...(params[0] ? [] : [{ id: 2 }])] }
      const [id, otro] = params
      if (!(id in capas)) return { rows: [] }
      if (sql.startsWith('UPDATE')) return { rows: [{ id, params }] }
      if (sql.startsWith('DELETE')) return { rows: [{ total: 38 }] }
      return { rows: capas[id] || !otro ? [{ fc: FC }] : [] }
    },
  }
  return { app: crearApp({ pool, corsOrigin: 'http://x', jwtSecret: SECRET }), consultas }
}
const auth = (r, t = token) => r.set('Authorization', `Bearer ${t}`)

describe('GET /api/capas-externas (T-072 S1)', () => {
  it('sin sesión solo lista las publicadas; con sesión, todas', async () => {
    const { app } = montar()
    expect((await request(app).get('/api/capas-externas')).body).toEqual([{ id: 1 }])
    expect((await auth(request(app).get('/api/capas-externas'))).body).toEqual([
      { id: 1 },
      { id: 2 },
    ])
    expect((await auth(request(app).get('/api/capas-externas'), falso)).body).toEqual([{ id: 1 }])
  })
})

describe('GET /api/capas-externas/:id/geojson', () => {
  it('pública sin sesión → 200 FeatureCollection armada en PostGIS', async () => {
    const { app, consultas } = montar()
    const res = await request(app).get('/api/capas-externas/1/geojson')
    expect(res.status).toBe(200)
    expect(res.body).toEqual(FC)
    expect(consultas[0].sql).toMatch(/ST_AsGeoJSON/)
    expect(consultas[0].params).toEqual([1, true, null])
  })

  it('bbox filtra con && sobre el índice y se valida (T-072 S1/S5)', async () => {
    const { app, consultas } = montar()
    const ok = await request(app).get(
      '/api/capas-externas/1/geojson?bbox=-63.2,-17.78,-63.19,-17.77',
    )
    expect(ok.status).toBe(200)
    expect(consultas[0].sql).toMatch(/e\.geom && ST_MakeEnvelope/)
    expect(consultas[0].params[2]).toEqual([-63.2, -17.78, -63.19, -17.77])
    for (const mal of ['1,2,3', 'a,b,c,d', '-63.1,-17.78,-63.2,-17.77', '0,0,200,0'])
      expect((await request(app).get(`/api/capas-externas/1/geojson?bbox=${mal}`)).status).toBe(422)
  })

  it('sin publicar: 404 sin sesión o con token falso; 200 con sesión', async () => {
    const { app } = montar()
    expect((await request(app).get('/api/capas-externas/2/geojson')).status).toBe(404)
    expect((await auth(request(app).get('/api/capas-externas/2/geojson'), falso)).status).toBe(404)
    expect((await auth(request(app).get('/api/capas-externas/2/geojson'))).status).toBe(200)
  })

  it('id no numérico o inexistente → 404 sin consultar', async () => {
    const { app, consultas } = montar()
    expect((await request(app).get('/api/capas-externas/abc/geojson')).status).toBe(404)
    expect(consultas).toEqual([])
    expect((await request(app).get('/api/capas-externas/9/geojson')).status).toBe(404)
  })
})

describe('PUT /api/capas-externas/:id (T-073 S2)', () => {
  const put = (app, id, cuerpo, t = token) =>
    auth(request(app).put(`/api/capas-externas/${id}`), t).send(cuerpo)

  it('publica la capa', async () => {
    const { app, consultas } = montar()
    const res = await put(app, 2, { visiblePublico: true })
    expect(res.status).toBe(200)
    expect(consultas[0].sql).toMatch(/SET visible_publico = \$2 WHERE/)
    expect(consultas[0].params).toEqual([2, true])
  })

  it('edita nombre, grupo, etiqueta y estilo (fusionado con el actual)', async () => {
    const { app, consultas } = montar()
    const res = await put(app, 1, {
      nombre: ' Módulos ',
      grupoOrigen: '',
      campoEtiqueta: 'NOMBRE',
      estilo: { color: '#1D327B', opacidad: 0.5, grosor: 3 },
    })
    expect(res.status).toBe(200)
    const u = consultas.find((c) => c.sql.startsWith('UPDATE'))
    expect(u.sql).toMatch(
      /nombre = \$2, grupo_origen = \$3, campo_etiqueta = \$4, estilo = estilo \|\| \$5::jsonb/,
    )
    expect(u.params).toEqual([
      1,
      'Módulos',
      null,
      'NOMBRE',
      '{"color":"#1D327B","opacidad":0.5,"grosor":3}',
    ])
  })

  it.each([
    ['nombre vacío', { nombre: '  ' }, 'nombre'],
    ['visiblePublico no booleano', { visiblePublico: 'sí' }, 'visiblePublico'],
    ['color inválido', { estilo: { color: 'rojo' } }, 'estilo.color'],
    ['opacidad fuera de rango', { estilo: { opacidad: 2 } }, 'estilo.opacidad'],
    ['grosor fuera de rango', { estilo: { grosor: 20 } }, 'estilo.grosor'],
    ['clave de estilo ajena', { estilo: { colr: 'x' } }, 'estilo'],
    ['campo de etiqueta que no existe', { campoEtiqueta: 'INVENTADO' }, 'campoEtiqueta'],
  ])('422: %s', async (_, cuerpo, campo) => {
    const { app, consultas } = montar()
    const res = await put(app, 1, cuerpo)
    expect(res.status).toBe(422)
    expect(res.body.error.campos[campo]).toBeDefined()
    expect(consultas.some((c) => c.sql.startsWith('UPDATE'))).toBe(false)
  })

  it('422 sin nada que cambiar; 401 sin sesión; 404 si no existe', async () => {
    const { app } = montar()
    expect((await put(app, 1, {})).status).toBe(422)
    expect(
      (await request(app).put('/api/capas-externas/2').send({ visiblePublico: true })).status,
    ).toBe(401)
    expect((await put(app, 9, { visiblePublico: true })).status).toBe(404)
  })
})

describe('DELETE /api/capas-externas/:id (T-073 S3)', () => {
  it('204 con sesión y borra en cascada por FK', async () => {
    const { app, consultas } = montar()
    const res = await auth(request(app).delete('/api/capas-externas/1'))
    expect(res.status).toBe(204)
    expect(consultas[0].sql).toMatch(/^DELETE FROM capa_externa WHERE id_capa = \$1/)
  })

  it('401 sin sesión y no toca la BD; 404 si no existe', async () => {
    const { app, consultas } = montar()
    expect((await request(app).delete('/api/capas-externas/1')).status).toBe(401)
    expect(consultas).toEqual([])
    expect((await auth(request(app).delete('/api/capas-externas/9'))).status).toBe(404)
  })
})
