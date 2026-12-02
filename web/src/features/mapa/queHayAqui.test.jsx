import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { toast } from 'sonner'
import MapaPage from '@/pages/MapaPage.jsx'
import { TEXTOS } from './BotonQueHayAqui.jsx'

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
const json = (cuerpo, status = 200) => new Response(JSON.stringify(cuerpo), { status })
let cercano
const servidor = vi.fn(async (url) => {
  const u = new URL(url, 'http://x')
  if (u.pathname === '/api/organos/cercano') return cercano(u.searchParams)
  if (u.pathname === '/api/organos/1') return json(FICHA)
  if (u.pathname === '/api/organos/buscar') return json([])
  return json({ organos: vacio, ambientes: vacio, senderos: vacio, puntos: vacio })
})

const montar = () =>
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <RouterProvider
        router={createMemoryRouter(
          [
            { path: '/', element: <MapaPage /> },
            { path: '/organo/:id', element: <MapaPage /> },
          ],
          { initialEntries: ['/'] },
        )}
      />
    </QueryClientProvider>,
  )

const gps = (ok = { latitude: -17.7786, longitude: -63.1909, accuracy: 12 }, codigoError) =>
  vi.stubGlobal('navigator', {
    ...navigator,
    vibrate: vi.fn(),
    geolocation: {
      getCurrentPosition: (bien, mal) =>
        codigoError ? mal({ code: codigoError }) : bien({ coords: ok }),
    },
  })
const boton = () =>
  screen.getAllByRole('button', { name: /¿Qué hay aquí\?/ }).find((b) => !b.textContent)
const llamadaCercano = () =>
  new URL(servidor.mock.calls.find(([u]) => u.includes('/cercano'))[0], 'http://x').searchParams

beforeEach(() => {
  vi.clearAllMocks()
  vi.stubGlobal('fetch', servidor)
  vi.stubGlobal('DeviceOrientationEvent', undefined) // escritorio: sin brújula
  sessionStorage.setItem('sig_portada', '1')
  cercano = () => json({ ...FICHA, distanciaM: 40 })
})
afterEach(() => vi.unstubAllGlobals())

describe('«¿Qué hay aquí?» (CU-08 A1, T-013)', () => {
  it('S1/S3 con brújula (iOS): pide permiso en el gesto, manda el rumbo y abre la ficha', async () => {
    const requestPermission = vi.fn().mockResolvedValue('granted')
    vi.stubGlobal('DeviceOrientationEvent', { requestPermission })
    gps()
    montar()
    await userEvent.click(boton())
    expect(requestPermission).toHaveBeenCalledOnce()
    // M9/M10: aparece mi ubicación; la brújula marca el norte mientras barre el radar.
    await vi.waitFor(() => expect(document.querySelector('.aqui-buscando .aqui')).toBeTruthy())
    act(() =>
      window.dispatchEvent(
        Object.assign(new Event('deviceorientation'), { webkitCompassHeading: 359.5 }),
      ),
    )
    expect(document.querySelector('.aqui-con-rumbo')).toBeTruthy()
    expect(
      await screen.findByRole('heading', { name: FICHA.nombre }, { timeout: 3000 }),
    ).toBeInTheDocument()
    expect(Object.fromEntries(llamadaCercano())).toEqual({
      lat: '-17.7786',
      lng: '-63.1909',
      rumbo: '359.5',
    })
    expect(navigator.vibrate).toHaveBeenCalled()
    expect(toast.success).toHaveBeenCalledWith('Defensoría Universitaria · a 40 m')
    expect(toast.info).not.toHaveBeenCalled()
    // Hallado: el cono y mi ubicación siguen hasta cerrar la ficha.
    expect(document.querySelector('.leaflet-container:not(.aqui-buscando) .aqui')).toBeTruthy()
    await userEvent.click(screen.getByRole('button', { name: 'Volver' }))
    await vi.waitFor(() => expect(document.querySelector('.aqui')).toBeNull())
  })

  it('S3 sin brújula: pide el más cercano sin rumbo y lo avisa', async () => {
    gps()
    montar()
    await userEvent.click(boton())
    await screen.findByRole('heading', { name: FICHA.nombre }, { timeout: 3000 })
    expect(llamadaCercano().has('rumbo')).toBe(false)
    expect(toast.info).toHaveBeenCalledWith(TEXTOS.sinBrujula)
    expect(toast.warning).not.toHaveBeenCalled() // precisión 12 m: no es aproximada
  })

  it('S2 (A2) permiso denegado: avisa y el botón queda «sin permiso»', async () => {
    gps(undefined, 1)
    montar()
    await userEvent.click(boton())
    expect(toast.error).toHaveBeenCalledWith(TEXTOS.sinPermiso)
    expect(boton()).toHaveAccessibleName('¿Qué hay aquí? · sin permiso de ubicación')
    expect(servidor.mock.calls.some(([u]) => u.includes('/cercano'))).toBe(false)
    expect(document.querySelector('.aqui')).toBeNull()
  })

  it('la acción de la ficha (P-02) hace la misma búsqueda y queda «sin permiso» junto al control', async () => {
    gps()
    montar()
    await userEvent.click(boton())
    await screen.findByRole('heading', { name: FICHA.nombre }, { timeout: 3000 })
    const enFicha = () =>
      screen.getAllByRole('button', { name: /¿Qué hay aquí\?/ }).find((b) => b.textContent)
    gps(undefined, 1)
    await userEvent.click(enFicha())
    expect(toast.error).toHaveBeenCalledWith(TEXTOS.sinPermiso)
    expect(enFicha()).toHaveAttribute('title', '¿Qué hay aquí? · sin permiso de ubicación')
    expect(
      screen.getByRole('button', { name: '¿Qué hay aquí? · sin permiso de ubicación' }),
    ).toBeInTheDocument()
  })

  it('GPS sin señal: aviso distinto y el botón no queda «sin permiso»', async () => {
    gps(undefined, 3)
    montar()
    await userEvent.click(boton())
    expect(toast.error).toHaveBeenCalledWith(TEXTOS.sinUbicacion)
    expect(boton()).toHaveAccessibleName('¿Qué hay aquí?')
  })

  it('S4 precisión > 50 m: avisa que la ubicación es aproximada', async () => {
    gps({ latitude: -17.7786, longitude: -63.1909, accuracy: 80 })
    montar()
    await userEvent.click(boton())
    expect(toast.warning).toHaveBeenCalledWith(TEXTOS.aproximada)
    await screen.findByRole('heading', { name: FICHA.nombre }, { timeout: 3000 })
  })

  it('404: nada en esa dirección → aviso, sin ficha, y se apaga el radar', async () => {
    cercano = () =>
      json(
        {
          error: {
            codigo: 'SIN_ORGANO_CERCANO',
            mensaje: 'No hay un órgano especial a menos de 150 m en esa dirección',
          },
        },
        404,
      )
    gps()
    montar()
    await userEvent.click(boton())
    await vi.waitFor(() => expect(toast.info).toHaveBeenCalledTimes(2), { timeout: 3000 })
    expect(toast.info).toHaveBeenLastCalledWith(
      `No hay un órgano especial a menos de 150 m en esa dirección. ${TEXTOS.nada}`,
    )
    // El toast sale en el catch; el radar se apaga en el efecto del render siguiente.
    await vi.waitFor(() => expect(document.querySelector('.aqui-buscando')).toBeNull())
    expect(document.querySelector('.aqui')).toBeNull()
  })
})
