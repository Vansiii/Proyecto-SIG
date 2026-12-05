// T-086: caché para cargar rápido y abrir sin conexión. Sube VERSION para vaciar las cachés en un despliegue.
// - App (/assets con hash): caché primero.  - Página y datos públicos: red primero, caché si no hay red.
// - Teselas OSM ya vistas: caché 7 días, tope MAX_TESELAS (política de OSM: nada de descargar zonas por adelantado).
// - Nada con Authorization (admin) ni el satélite de Esri (sus términos no permiten guardarlo).
const VERSION = 'v1'
const APP = `sig-app-${VERSION}`
const DATOS = `sig-datos-${VERSION}`
const TESELAS = `sig-teselas-${VERSION}`
const SEMANA = 7 * 24 * 3600 * 1000
const MAX_TESELAS = 2000
const MAX_APP = 80
const LOGO = '/logo-uagrm.png'
const API_PUBLICA = /^\/(api\/(capas|campus|organos|capas-externas)|uploads)(\/|$)/
const OSM = /^https:\/\/tile\.openstreetmap\.org\//
// Los módulos con crossorigin traen Origin y el servidor puede responder Vary: Origin; sin esto no hay acierto.
const SIN_VARY = { ignoreVary: true }

self.addEventListener('install', (e) => {
  self.skipWaiting()
  e.waitUntil(
    caches
      .open(APP)
      .then((c) => c.addAll(['/', LOGO]))
      .catch(() => {}),
  )
})

self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((ks) =>
        Promise.all(
          ks.filter((k) => ![APP, DATOS, TESELAS].includes(k)).map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
)

// La página envía lo que cargó antes de que este SW la controlara (primera visita).
self.addEventListener('message', (e) => {
  if (!Array.isArray(e.data)) return
  const urls = e.data
    .map((u) => new URL(u, self.location.origin))
    .filter((u) => u.origin === self.location.origin)
  const guardar = (nombre, cumple) =>
    caches
      .open(nombre)
      .then((c) => Promise.all(urls.filter(cumple).map((u) => c.add(u.href).catch(() => {}))))
  e.waitUntil(
    Promise.all([
      guardar(APP, (u) => u.pathname.startsWith('/assets/')),
      guardar(DATOS, (u) => API_PUBLICA.test(u.pathname)),
    ]),
  )
})

self.addEventListener('fetch', (e) => {
  const r = e.request
  if (r.method !== 'GET' || r.headers.has('Authorization')) return
  if (OSM.test(r.url)) return e.respondWith(tesela(e))
  const url = new URL(r.url)
  if (url.origin !== self.location.origin) return
  if (r.mode === 'navigate') return e.respondWith(redPrimero(e, APP, '/'))
  if (url.pathname.startsWith('/assets/') || url.pathname === LOGO)
    return e.respondWith(cachePrimero(e, APP))
  if (API_PUBLICA.test(url.pathname)) return e.respondWith(redPrimero(e, DATOS))
})

// Borra las entradas más viejas: keys() sale en orden de inserción y put() reinserta al final.
const recortar = async (cache, max) => {
  const ks = await cache.keys()
  await Promise.all(ks.slice(0, Math.max(0, ks.length - max)).map((k) => cache.delete(k)))
}

// ponytail: sin tiempo límite de red; con señal muy mala se espera al fetch. Agregar timeout si molesta.
async function redPrimero(e, nombre, clave = e.request) {
  const cache = await caches.open(nombre)
  try {
    const res = await fetch(e.request)
    if (res.ok) e.waitUntil(cache.put(clave, res.clone()))
    return res
  } catch (err) {
    const guardada = await cache.match(clave, SIN_VARY)
    if (guardada) return guardada
    throw err
  }
}

async function cachePrimero(e, nombre) {
  const cache = await caches.open(nombre)
  const guardada = await cache.match(e.request, SIN_VARY)
  if (guardada) return guardada
  const res = await fetch(e.request)
  if (res.ok) e.waitUntil(cache.put(e.request, res.clone()).then(() => recortar(cache, MAX_APP)))
  return res
}

// Solo respuestas CORS (TileLayer con crossOrigin): una opaca no es `ok` y no se guarda.
async function tesela(e) {
  const cache = await caches.open(TESELAS)
  const guardada = await cache.match(e.request, SIN_VARY)
  if (guardada && Date.now() - Number(guardada.headers.get('sw-fecha')) < SEMANA) return guardada
  try {
    const res = await fetch(e.request)
    if (!res.ok) return guardada ?? res
    const headers = new Headers(res.headers)
    headers.set('sw-fecha', String(Date.now()))
    const copia = new Response(await res.clone().blob(), { headers })
    e.waitUntil(cache.put(e.request, copia).then(() => recortar(cache, MAX_TESELAS)))
    return res
  } catch (err) {
    if (guardada) return guardada
    throw err
  }
}
