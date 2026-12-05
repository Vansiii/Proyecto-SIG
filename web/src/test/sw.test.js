import { readFileSync } from 'node:fs'

// T-086: ejecuta public/sw.js con un `self`, `caches` y `fetch` falsos y prueba sus reglas.
const CODIGO = readFileSync('public/sw.js', 'utf8')
const ORIGEN = 'https://sig.test'
const TESELA = 'https://tile.openstreetmap.org/17/1/2.png'

function cargarSW(red) {
  const almacen = new Map()
  const caches = {
    open: async (n) => {
      if (!almacen.has(n)) almacen.set(n, new Map())
      const m = almacen.get(n)
      const clave = (r) => new URL(r.url ?? r, ORIGEN).href
      return {
        match: async (r) => m.get(clave(r))?.clone(),
        put: async (r, res) => (m.delete(clave(r)), m.set(clave(r), res)),
        keys: async () => [...m.keys()],
        delete: async (k) => m.delete(k),
      }
    },
    keys: async () => [...almacen.keys()],
    delete: async (n) => almacen.delete(n),
  }
  const oyentes = {}
  const self = { location: { origin: ORIGEN }, addEventListener: (t, f) => (oyentes[t] = f) }
  const fetch = vi.fn(red)
  new Function('self', 'caches', 'fetch', CODIGO)(self, caches, fetch)

  // Devuelve la Response del SW o null si no intercepta (pasa directo a la red).
  const pedir = async (url, { auth, mode = 'cors' } = {}) => {
    const esperas = []
    let respuesta = null
    const headers = new Headers(auth && { Authorization: 'Bearer x' })
    oyentes.fetch({
      request: { url: new URL(url, ORIGEN).href, method: 'GET', headers, mode },
      respondWith: (p) => (respuesta = p),
      waitUntil: (p) => esperas.push(p),
    })
    const res = respuesta && (await respuesta)
    await Promise.all(esperas)
    return res
  }
  return { pedir, fetch, almacen }
}

const ok = (texto) => async () => new Response(texto)
const sinRed = async () => {
  throw new TypeError('Failed to fetch')
}

describe('T-086 Service Worker', () => {
  it('no toca peticiones con Authorization (admin)', async () => {
    const { pedir } = cargarSW(ok('x'))
    expect(await pedir('/api/organos/1', { auth: true })).toBeNull()
  })

  it('datos públicos: red primero y, sin red, lo último guardado', async () => {
    let red = ok('v1')
    const { pedir } = cargarSW((...a) => red(...a))
    expect(await (await pedir('/api/campus')).text()).toBe('v1')
    red = ok('v2')
    expect(await (await pedir('/api/campus')).text()).toBe('v2')
    red = sinRed
    expect(await (await pedir('/api/campus')).text()).toBe('v2')
  })

  it('página sin red → la última copia de la app', async () => {
    let red = ok('<html>')
    const { pedir } = cargarSW((...a) => red(...a))
    await pedir('/organo/3', { mode: 'navigate' })
    red = sinRed
    expect(await (await pedir('/ruta', { mode: 'navigate' })).text()).toBe('<html>')
  })

  it('teselas OSM: se guardan 7 días y luego se piden de nuevo', async () => {
    const { pedir, fetch } = cargarSW(ok('png'))
    await pedir(TESELA)
    expect(await (await pedir(TESELA)).text()).toBe('png')
    expect(fetch).toHaveBeenCalledTimes(1)
    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 8 * 24 * 3600 * 1000)
    await pedir(TESELA)
    expect(fetch).toHaveBeenCalledTimes(2)
    vi.restoreAllMocks()
  })

  it('tesela vencida y sin red → se usa la guardada', async () => {
    let red = ok('png')
    const { pedir } = cargarSW((...a) => red(...a))
    await pedir(TESELA)
    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 8 * 24 * 3600 * 1000)
    red = sinRed
    expect(await (await pedir(TESELA)).text()).toBe('png')
    vi.restoreAllMocks()
  })

  it('no guarda respuestas opacas ni el satélite de Esri', async () => {
    const opaca = { ok: false, type: 'opaque', clone() {} }
    const { pedir, almacen } = cargarSW(async () => opaca)
    await pedir(TESELA)
    expect(almacen.get('sig-teselas-v1').size).toBe(0)
    expect(
      await pedir(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/1/2/3',
      ),
    ).toBeNull()
  })
})
