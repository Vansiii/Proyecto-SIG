import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import MapaPage from '@/pages/MapaPage.jsx'

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), info: vi.fn(), warning: vi.fn(), error: vi.fn() },
  Toaster: () => null,
}))

const vacio = { type: 'FeatureCollection', features: [] }
const FICHA = {
  idOrgano: 1,
  nombre: 'Defensoría Universitaria',
  tipoOrgano: 'defensoria_universitaria',
  descripcion: 'Defiende derechos',
  horario: null,
  telefono: null,
  superficieTotalM2: 0,
}
const ENTRADAS = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [-63.195, -17.775] },
      properties: { idPunto: 5, nombre: 'Entrada norte' },
    },
  ],
}
const RUTA = {
  ruta: {
    type: 'Feature',
    geometry: {
      type: 'LineString',
      coordinates: [
        [-63.195, -17.775],
        [-63.1925, -17.775],
        [-63.1925, -17.778],
      ],
    },
    properties: {},
  },
  distanciaM: 161.4,
  tiempoMin: 2,
  seguridad: {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [-63.1925, -17.776] },
        properties: { idPunto: 9, tipo: 'extintor', nombre: 'E1', distanciaM: 3 },
      },
    ],
  },
  pasos: [
    {
      indice: 1,
      giro: 'inicio',
      texto: 'Camina por Av. central',
      distanciaM: 80,
      coordenada: [-63.195, -17.775],
    },
    {
      indice: 2,
      giro: 'derecha',
      texto: 'Gira a la derecha',
      distanciaM: 81,
      coordenada: [-63.1925, -17.775],
    },
    {
      indice: 3,
      giro: 'llegada',
      texto: 'Llegaste a Defensoría Universitaria',
      distanciaM: 0,
      coordenada: [-63.1925, -17.778],
    },
  ],
  origen: { lng: -63.195, lat: -17.775, desdeEntrada: null },
  destino: { idOrgano: 1, nombre: 'Defensoría Universitaria', lng: -63.1925, lat: -17.778 },
  avisos: [{ codigo: 'ORIGEN_FUERA_DEL_CAMPUS', texto: 'Estás fuera de la Ciudad Universitaria.' }],
}
const json = (cuerpo, status = 200) => new Response(JSON.stringify(cuerpo), { status })
let rutaRespuesta
const servidor = vi.fn(async (url) => {
  const u = new URL(url, 'http://x')
  if (u.pathname === '/api/rutas/entradas') return json(ENTRADAS)
  if (u.pathname === '/api/rutas') return rutaRespuesta()
  if (u.pathname === '/api/organos/1') return json(FICHA)
  if (u.pathname === '/api/organos/buscar') return json([])
  return json({ organos: vacio, ambientes: vacio, senderos: vacio, puntos: vacio })
})

let router
const montar = (inicial = '/organo/1') => {
  router = createMemoryRouter(
    [
      { path: '/', element: <MapaPage /> },
      { path: '/organo/:id', element: <MapaPage /> },
      { path: '/ruta', element: <MapaPage /> },
    ],
    { initialEntries: [inicial] },
  )
  return render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
}

// Hay otro «Mi ubicación» solo-ícono en los controles del mapa: el del panel lleva texto.
const miUbicacion = async () =>
  (await screen.findAllByRole('button', { name: 'Mi ubicación' })).find((b) => b.textContent)

beforeEach(() => {
  vi.clearAllMocks()
  vi.stubGlobal('fetch', servidor)
  sessionStorage.setItem('sig_portada', '1')
  rutaRespuesta = () => json(RUTA)
})
afterEach(() => vi.unstubAllGlobals())

describe('Cómo llegar (CU-09, T-041)', () => {
  it('S1: «Cómo llegar» abre el selector con las tres formas de elegir el inicio', async () => {
    montar()
    fireEvent.click((await screen.findAllByRole('button', { name: /Cómo llegar/ }))[0])
    expect(router.state.location.pathname + router.state.location.search).toBe('/ruta?hasta=1')
    expect(await miUbicacion()).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Elegir en el mapa/ })).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: /Entrada norte/ })).toBeInTheDocument()
  })

  it('S2/S4: elegir una entrada pide la ruta, anuncia el resultado y lista los pasos', async () => {
    montar('/ruta?hasta=1')
    fireEvent.click(await screen.findByRole('button', { name: /Entrada norte/ }))
    expect(await screen.findByText('Ruta lista: 161 metros, 2 minutos')).toBeInTheDocument()
    expect(router.state.location.search).toBe('?hasta=1&desde=-63.195000,-17.775000')
    const llamada = servidor.mock.calls.find(([u]) => u.startsWith('/api/rutas?'))[0]
    expect(llamada).toBe('/api/rutas?origen=-63.195,-17.775&destino=1')
    expect(screen.getByText('1 extintor')).toBeInTheDocument()
    expect(screen.getByText('Estás fuera de la Ciudad Universitaria.')).toBeInTheDocument()
    const pasos = screen.getByRole('list', { name: 'Indicaciones' })
    expect(pasos).toHaveTextContent('Gira a la derecha')
    fireEvent.click(screen.getByRole('button', { name: /Gira a la derecha/ }))
    expect(screen.getByRole('button', { name: /Gira a la derecha/ })).toHaveAttribute(
      'aria-current',
      'step',
    )
  })

  it('el enlace compartible /ruta?hasta=&desde= calcula la ruta directamente (S4)', async () => {
    montar('/ruta?hasta=1&desde=-63.195,-17.775')
    expect(await screen.findByText('Ruta lista: 161 metros, 2 minutos')).toBeInTheDocument()
  })

  it('A2: sin camino muestra el mensaje y permite elegir otro inicio (S6)', async () => {
    rutaRespuesta = () =>
      json(
        {
          error: {
            codigo: 'SIN_CAMINO',
            mensaje: 'No hay un camino por los senderos hasta ese órgano.',
          },
        },
        404,
      )
    montar('/ruta?hasta=1&desde=-63.195,-17.775')
    expect(await screen.findByRole('alert')).toHaveTextContent('No hay un camino')
    fireEvent.click(screen.getByRole('button', { name: 'Elegir otro inicio' }))
    expect(router.state.location.search).toBe('?hasta=1')
    expect(await miUbicacion()).toBeInTheDocument()
  })

  it('error de red: ofrece Reintentar', async () => {
    rutaRespuesta = () => json({}, 500)
    montar('/ruta?hasta=1&desde=-63.195,-17.775')
    expect(await screen.findByRole('button', { name: 'Reintentar' })).toBeInTheDocument()
  })

  it('A3: sin GPS avisa y pasa al modo «elegir en el mapa» (S7)', async () => {
    vi.stubGlobal('navigator', {
      ...navigator,
      geolocation: { getCurrentPosition: (_bien, mal) => mal({ code: 1 }) },
    })
    montar('/ruta?hasta=1')
    fireEvent.click(await miUbicacion())
    expect(await screen.findByText(/No tenemos permiso para tu ubicación/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Elegir en el mapa|Toca el mapa/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('sin `hasta` pide elegir el órgano de destino', async () => {
    montar('/ruta')
    expect(await screen.findByRole('heading', { name: '¿A dónde vas?' })).toBeInTheDocument()
  })
})
