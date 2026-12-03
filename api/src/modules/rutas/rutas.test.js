import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { crearApp } from '../../app.js'

const linea = {
  type: 'LineString',
  coordinates: [
    [-63.193, -17.778],
    [-63.192, -17.778],
  ],
}
const tramos = [{ nombre: 'Av. central', longitudM: 106, coordenadas: linea.coordinates }]
const seg = [
  {
    idPunto: 1,
    tipo: 'extintor',
    nombre: 'E1',
    distanciaM: 8,
    geom: { type: 'Point', coordinates: [-63.1925, -17.7779] },
  },
]

// PostGIS falso: x >= 0 = fuera del campus; opciones controlan entradas, órgano y camino.
function montar({
  entradas = true,
  organo = 'ok',
  camino = true,
  acceso = 3,
  entradaOrgano = false,
} = {}) {
  const llamadas = []
  const pool = {
    query: async (sql, p = []) => {
      const s = sql.replace(/\s+/g, ' ')
      llamadas.push(s)
      if (/AS dentro/.test(s)) return { rows: [{ dentro: JSON.parse(p[0]).coordinates[0] < 0 }] }
      if (/id_organo IS NULL ORDER BY geom <->/.test(s))
        return {
          rows: entradas
            ? [{ idPunto: 5, nombre: 'Entrada norte', lng: -63.195, lat: -17.775 }]
            : [],
        }
      if (/id_organo IS NULL ORDER BY nombre/.test(s))
        return { rows: [{ idPunto: 5, nombre: 'Entrada norte', lng: -63.195, lat: -17.775 }] }
      if (/FROM organo_especial/.test(s))
        return {
          rows:
            organo === 'no'
              ? []
              : [
                  {
                    idOrgano: 2,
                    nombre: 'Guardería',
                    lng: organo === 'sin-ubicacion' ? null : -63.192,
                    lat: -17.778,
                  },
                ],
        }
      if (/AND id_organo = \$2/.test(s))
        return {
          rows: entradaOrgano
            ? [{ idPunto: 8, nombre: 'Puerta', lng: -63.1921, lat: -17.7781 }]
            : [],
        }
      if (/fn_ruta_corta/.test(s))
        return {
          rows: camino
            ? [
                {
                  geom: linea,
                  distanciaM: 120,
                  tramos,
                  seguridad: seg,
                  accesoOrigenM: acceso,
                  accesoDestinoM: 0,
                },
              ]
            : [],
        }
      return { rows: [] }
    },
  }
  return { llamadas, api: request(crearApp({ pool, corsOrigin: 'x', jwtSecret: 's'.repeat(32) })) }
}
const ruta = (api, q = 'origen=-63.193,-17.778&destino=2') => api.get(`/api/rutas?${q}`)

describe('GET /api/rutas (CU-09)', () => {
  it('devuelve ruta, distancia, tiempo a 1,2 m/s, seguridad y pasos (S2, S4)', async () => {
    const r = await ruta(montar().api)
    expect(r.status).toBe(200)
    expect(r.body.ruta).toMatchObject({ type: 'Feature', geometry: { type: 'LineString' } })
    expect(r.body.distanciaM).toBe(120)
    expect(r.body.tiempoMin).toBe(2) // 120 m / 1,2 m/s = 100 s
    expect(r.body.seguridad.features[0].properties).toMatchObject({
      tipo: 'extintor',
      distanciaM: 8,
    })
    expect(r.body.pasos.at(-1)).toMatchObject({ giro: 'llegada', texto: 'Llegaste a Guardería' })
    expect(r.body.avisos).toEqual([])
    expect(r.body.destino).toMatchObject({ idOrgano: 2, lng: -63.192 })
  })

  it('usa la entrada del órgano si la tiene (D8)', async () => {
    const r = await ruta(montar({ entradaOrgano: true }).api)
    expect(r.body.destino).toMatchObject({ lng: -63.1921, lat: -17.7781 })
  })

  it('A1: origen fuera del campus parte de la entrada más cercana, con aviso (S5)', async () => {
    const r = await ruta(montar().api, 'origen=10,-17.7&destino=2')
    expect(r.status).toBe(200)
    expect(r.body.origen).toMatchObject({ lng: -63.195, desdeEntrada: 'Entrada norte' })
    expect(r.body.avisos[0].codigo).toBe('ORIGEN_FUERA_DEL_CAMPUS')
  })

  it('A1 sin entradas registradas → 422 SIN_ENTRADAS', async () => {
    const r = await ruta(montar({ entradas: false }).api, 'origen=10,-17.7&destino=2')
    expect(r.status).toBe(422)
    expect(r.body.error.codigo).toBe('SIN_ENTRADAS')
  })

  it('A2: sin camino en la red → 404 SIN_CAMINO (S6)', async () => {
    const r = await ruta(montar({ camino: false }).api)
    expect(r.status).toBe(404)
    expect(r.body.error.codigo).toBe('SIN_CAMINO')
  })

  it('avisa si el origen queda lejos de los senderos', async () => {
    const r = await ruta(montar({ acceso: 120 }).api)
    expect(r.body.avisos[0].codigo).toBe('ORIGEN_LEJOS_DE_LA_RED')
  })

  it.each([
    ['sin origen', 'destino=2'],
    ['origen con letras', 'origen=a,b&destino=2'],
    ['origen fuera de rango', 'origen=-63,-95&destino=2'],
    ['origen con tres valores', 'origen=1,2,3&destino=2'],
    ['sin destino', 'origen=-63.19,-17.77'],
    ['destino no numérico', 'origen=-63.19,-17.77&destino=x'],
  ])('422 si %s y no consulta la BD', async (_, q) => {
    const { api, llamadas } = montar()
    const r = await ruta(api, q)
    expect(r.status).toBe(422)
    expect(r.body.error.codigo).toBe('DATOS_INVALIDOS')
    expect(llamadas).toEqual([])
  })

  it('órgano inexistente → 404 y sin ubicación → 404 SIN_UBICACION', async () => {
    expect((await ruta(montar({ organo: 'no' }).api)).body.error.codigo).toBe('NO_ENCONTRADO')
    expect((await ruta(montar({ organo: 'sin-ubicacion' }).api)).body.error.codigo).toBe(
      'SIN_UBICACION',
    )
  })

  it('GET /rutas/entradas lista las entradas del campus como FeatureCollection (S1)', async () => {
    const r = await montar().api.get('/api/rutas/entradas')
    expect(r.body.features[0]).toMatchObject({
      geometry: { type: 'Point', coordinates: [-63.195, -17.775] },
      properties: { nombre: 'Entrada norte' },
    })
  })
})
