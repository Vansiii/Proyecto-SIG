import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import CapasImportadas from '@/features/interop/CapasImportadas.jsx'
import MapaPage from '@/pages/MapaPage.jsx'
import { claveLegible, estiloCapa, nombreEntidad, valorLegible } from './estilo.js'
import FichaEntidadExterna from './FichaEntidadExterna.jsx'

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), info: vi.fn(), warning: vi.fn(), error: vi.fn() },
  Toaster: () => null,
}))

const CAPA = {
  id: 7,
  nombre: 'Módulos',
  grupoOrigen: 'Grupo 4',
  formatoOrigen: 'filegdb',
  sridOrigen: 32720,
  tipoGeometria: 'Polygon',
  campos: [{ nombre: 'NOMBRE_EDIF' }, { nombre: 'USO' }],
  campoEtiqueta: 'NOMBRE_EDIF',
  estilo: { color: '#0369A1', opacidad: 0.35, grosor: 2 },
  visiblePublico: false,
  totalEntidades: 38,
  importadoEn: '2026-12-02T14:00:00Z',
  importadoPor: 'Ana',
}
const json = (c, status = 200) => new Response(JSON.stringify(c), { status })
let capas
let llamadas
const servidor = vi.fn(async (url, op = {}) => {
  const metodo = op.method ?? 'GET'
  llamadas.push({ url, metodo, cuerpo: op.body && JSON.parse(op.body) })
  if (url === '/api/capas-externas' && metodo === 'GET') return json(capas)
  if (/^\/api\/capas-externas\/\d+$/.test(url) && metodo === 'PUT') {
    capas = capas.map((c) => ({
      ...c,
      ...JSON.parse(op.body),
      estilo: { ...c.estilo, ...JSON.parse(op.body).estilo },
    }))
    return json(capas[0])
  }
  if (/^\/api\/capas-externas\/\d+$/.test(url) && metodo === 'DELETE') {
    capas = []
    return new Response(null, { status: 204 })
  }
  if (url.startsWith('/api/capas-externas/7/geojson'))
    return json({ type: 'FeatureCollection', features: [] })
  if (url.startsWith('/api/organos/buscar')) return json([])
  const vacio = { type: 'FeatureCollection', features: [] }
  return json({ organos: vacio, ambientes: vacio, senderos: vacio, puntos: vacio })
})
const cliente = () => new QueryClient({ defaultOptions: { queries: { retry: false } } })

beforeEach(() => {
  vi.clearAllMocks()
  llamadas = []
  capas = [CAPA]
  vi.stubGlobal('fetch', servidor)
  sessionStorage.setItem('sig_portada', '1')
})
afterEach(() => vi.unstubAllGlobals())

describe('estilo y datos de una capa externa', () => {
  it('contorno discontinuo y opacidad menor con el color de la capa (§9.2)', () => {
    expect(estiloCapa({ color: '#BE123C', opacidad: 0.2, grosor: 4 })).toMatchObject({
      color: '#BE123C',
      fillColor: '#BE123C',
      fillOpacity: 0.2,
      weight: 4,
      dashArray: '6 4',
    })
    expect(estiloCapa(undefined).color).toBe('#64748B')
  })
  it('nombre, claves y valores legibles', () => {
    expect(nombreEntidad({ N: 'Aula 1' }, 'N')).toBe('Aula 1')
    expect(nombreEntidad({ N: '' }, 'N')).toBeNull()
    expect(nombreEntidad({ N: 'x' }, null)).toBeNull()
    expect(claveLegible('NOMBRE_EDIF')).toBe('Nombre edif')
    expect(valorLegible(null)).toBe('(sin dato)')
    expect(valorLegible(12)).toBe('12')
  })
})

describe('FichaEntidadExterna (T-072 S4)', () => {
  it('muestra nombre, capa, grupo y atributos con «(sin dato)» en los vacíos', () => {
    const cerrar = vi.fn()
    render(
      <FichaEntidadExterna
        entidad={{ capa: CAPA, propiedades: { NOMBRE_EDIF: 'Aula Magna', USO: null, PISOS: 3 } }}
        onCerrar={cerrar}
      />,
    )
    expect(screen.getByRole('heading', { name: 'Aula Magna' })).toBeInTheDocument()
    expect(screen.getByText('Módulos · Grupo 4')).toBeInTheDocument()
    expect(screen.getByRole('rowheader', { name: 'Nombre edif' })).toBeInTheDocument()
    expect(screen.getByText('(sin dato)')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Volver' }))
    expect(cerrar).toHaveBeenCalled()
  })
})

describe('Leyenda y mapa público (T-072 S2)', () => {
  const montarMapa = () =>
    render(
      <QueryClientProvider client={cliente()}>
        <RouterProvider
          router={createMemoryRouter([{ path: '/', element: <MapaPage /> }], {
            initialEntries: ['/'],
          })}
        />
      </QueryClientProvider>,
    )

  it('«Otros grupos (ArcMap)»: apagada por defecto; al encenderla pide su GeoJSON con bbox si es grande', async () => {
    capas = [{ ...CAPA, visiblePublico: true }]
    montarMapa()
    await userEvent.click((await screen.findAllByRole('tab', { name: 'Capas' }))[0])
    expect(await screen.findByText('Otros grupos (ArcMap)')).toBeInTheDocument()
    expect(llamadas.some((l) => l.url.includes('/geojson'))).toBe(false)
    fireEvent.click(screen.getByRole('switch', { name: 'Módulos · Grupo 4' }))
    await waitFor(() =>
      expect(llamadas.some((l) => l.url === '/api/capas-externas/7/geojson')).toBe(true),
    )
  })

  it('con más de 2000 elementos se pide por bbox', async () => {
    capas = [{ ...CAPA, visiblePublico: true, totalEntidades: 5000 }]
    montarMapa()
    await userEvent.click((await screen.findAllByRole('tab', { name: 'Capas' }))[0])
    fireEvent.click(await screen.findByRole('switch', { name: 'Módulos · Grupo 4' }))
    await waitFor(() => expect(llamadas.some((l) => /\/geojson\?bbox=-?\d/.test(l.url))).toBe(true))
  })

  it('sin capas publicadas no aparece el grupo', async () => {
    capas = []
    montarMapa()
    await userEvent.click((await screen.findAllByRole('tab', { name: 'Capas' }))[0])
    await screen.findByText('Mapa base')
    expect(screen.queryByText('Otros grupos (ArcMap)')).not.toBeInTheDocument()
  })
})

describe('Capas importadas en el admin (T-073)', () => {
  const montar = () =>
    render(
      <QueryClientProvider client={cliente()}>
        <CapasImportadas onImportar={vi.fn()} />
      </QueryClientProvider>,
    )

  it('S4: estado vacío con acción «Importar desde ArcMap»', async () => {
    capas = []
    montar()
    expect(await screen.findByText('Aún no hay capas de otros grupos')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Importar desde ArcMap' })).toBeInTheDocument()
  })

  it('S1: tarjeta con grupo, formato, SRID, total, fecha y quién importó', async () => {
    montar()
    expect(await screen.findByRole('heading', { name: 'Módulos' })).toBeInTheDocument()
    expect(screen.getByText(/Grupo 4 · File Geodatabase · EPSG:32720/)).toBeInTheDocument()
    expect(screen.getByText(/38 elementos · importada el .* por Ana/)).toBeInTheDocument()
  })

  it('el interruptor publica la capa (PUT visiblePublico)', async () => {
    montar()
    fireEvent.click(await screen.findByRole('switch', { name: 'Visible en el mapa público' }))
    await waitFor(() =>
      expect(llamadas.find((l) => l.metodo === 'PUT')?.cuerpo).toEqual({ visiblePublico: true }),
    )
    await waitFor(() =>
      expect(screen.getByRole('switch', { name: 'Visible en el mapa público' })).toBeChecked(),
    )
  })

  it('S3: eliminar pide confirmación con el total y borra', async () => {
    montar()
    fireEvent.click(await screen.findByRole('button', { name: /Eliminar Módulos/ }))
    expect(
      await screen.findByText('Se eliminarán 38 elementos. Esta acción no se puede deshacer.'),
    ).toBeInTheDocument()
    expect(llamadas.some((l) => l.metodo === 'DELETE')).toBe(false)
    fireEvent.click(screen.getByRole('button', { name: 'Eliminar' }))
    await waitFor(() =>
      expect(llamadas.some((l) => l.metodo === 'DELETE' && l.url === '/api/capas-externas/7')).toBe(
        true,
      ),
    )
    expect(await screen.findByText('Aún no hay capas de otros grupos')).toBeInTheDocument()
  })

  it('S2: editar manda nombre, grupo, etiqueta y estilo', async () => {
    montar()
    fireEvent.click(await screen.findByRole('button', { name: /Editar Módulos/ }))
    const nombre = await screen.findByLabelText('Nombre')
    fireEvent.change(nombre, { target: { value: 'Edificios' } })
    fireEvent.click(screen.getByRole('radio', { name: 'Color #BE123C' }))
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }))
    await waitFor(() => expect(llamadas.some((l) => l.metodo === 'PUT')).toBe(true))
    expect(llamadas.find((l) => l.metodo === 'PUT').cuerpo).toEqual({
      nombre: 'Edificios',
      grupoOrigen: 'Grupo 4',
      campoEtiqueta: 'NOMBRE_EDIF',
      estilo: { color: '#BE123C', opacidad: 0.35, grosor: 2 },
    })
  })
})
