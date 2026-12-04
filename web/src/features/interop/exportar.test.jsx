import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { toast } from 'sonner'
import ExportarDialog from './ExportarDialog.jsx'
import { urlExportar } from './exportar.js'

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), info: vi.fn(), warning: vi.fn(), error: vi.fn() },
  Toaster: () => null,
}))

const fc = (n) => ({ type: 'FeatureCollection', features: Array.from({ length: n }, () => ({})) })
const CAPAS = { organos: fc(6), ambientes: fc(3), senderos: fc(10), puntos: fc(4), modulos: fc(5) }
const EXTERNAS = [{ id: 7, nombre: 'Módulos', grupoOrigen: 'Grupo 4', totalEntidades: 38 }]
const json = (c, status = 200) => new Response(JSON.stringify(c), { status })
let pedidos
let exportar
const servidor = vi.fn(async (url) => {
  if (url === '/api/capas') return json(CAPAS)
  if (url === '/api/capas-externas') return json(EXTERNAS)
  pedidos.push(url)
  return exportar()
})
const archivo = () =>
  new Response('PK', {
    headers: { 'Content-Disposition': 'attachment; filename="sig-uagrm-shp-2026-12-02.zip"' },
  })

const montar = () => {
  const cerrar = vi.fn()
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <ExportarDialog open onOpenChange={cerrar} />
    </QueryClientProvider>,
  )
  return cerrar
}
const marca = (nombre) => screen.findByRole('checkbox', { name: nombre })

beforeEach(() => {
  vi.clearAllMocks()
  pedidos = []
  exportar = archivo
  vi.stubGlobal('fetch', servidor)
  URL.createObjectURL = vi.fn(() => 'blob:x')
  URL.revokeObjectURL = vi.fn()
})
afterEach(() => vi.unstubAllGlobals())

it('arma la URL: kml siempre en 4326', () => {
  const capas = new Set(['organos', 'ext:7'])
  expect(urlExportar({ capas, formato: 'shp', srid: 32720 })).toBe(
    '/exportar?capas=organos,ext:7&formato=shp&srid=32720',
  )
  expect(urlExportar({ capas, formato: 'kml', srid: 32720 })).toMatch(/srid=4326$/)
})

describe('Descargar datos (CU-13, S4)', () => {
  it('muestra las capas con su conteo y descarga Shapefile en 4326 por defecto', async () => {
    const cerrar = montar()
    expect(await screen.findByText('6 elementos')).toBeInTheDocument()
    expect(await marca('Módulos')).not.toBeChecked() // las externas empiezan sin marcar
    expect(screen.getByRole('radio', { name: 'Shapefile' })).toBeChecked()
    expect(screen.getByText('recomendado para ArcMap 10.8')).toBeInTheDocument()
    expect(screen.getByText('para medir en metros en ArcMap')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Descargar' }))
    await waitFor(() => expect(cerrar).toHaveBeenCalledWith(false))
    expect(pedidos).toEqual([
      '/api/exportar?capas=organos,ambientes,senderos,puntos,modulos&formato=shp&srid=4326',
    ])
    expect(toast.success).toHaveBeenCalledWith('Descargaste sig-uagrm-shp-2026-12-02.zip')
  })

  it('formato, SRID y una capa externa llegan en la URL', async () => {
    montar()
    fireEvent.click(await marca('Módulos'))
    fireEvent.click(screen.getByRole('checkbox', { name: 'Senderos' }))
    fireEvent.click(screen.getByRole('radio', { name: 'File Geodatabase' }))
    fireEvent.click(screen.getByRole('radio', { name: 'UTM 20S' }))
    fireEvent.click(screen.getByRole('button', { name: 'Descargar' }))
    await waitFor(() => expect(pedidos).toHaveLength(1))
    expect(pedidos[0]).toBe(
      '/api/exportar?capas=organos,ambientes,puntos,modulos,ext:7&formato=gdb&srid=32720',
    )
  })

  it('KML deshabilita el sistema de referencia', async () => {
    montar()
    fireEvent.click(await screen.findByRole('radio', { name: 'KML' }))
    expect(screen.getByRole('radio', { name: 'UTM 20S' })).toBeDisabled()
    expect(screen.getByRole('radio', { name: 'WGS 84' })).toBeChecked()
  })

  it('A1: sin capas elegidas el botón queda deshabilitado', async () => {
    montar()
    for (const n of [
      'Órganos especiales',
      'Ambientes de los órganos',
      'Senderos',
      'Puntos de interés y seguridad',
      'Módulos (edificios)',
    ])
      fireEvent.click(await marca(n))
    expect(screen.getByRole('button', { name: 'Descargar' })).toBeDisabled()
  })

  it('A2: error al generar → mensaje y Reintentar', async () => {
    exportar = () =>
      json({ error: { codigo: 'X', mensaje: 'No pudimos generar el archivo.' } }, 500)
    const cerrar = montar()
    fireEvent.click(await screen.findByRole('button', { name: 'Descargar' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos generar el archivo.')
    exportar = archivo
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
    await waitFor(() => expect(cerrar).toHaveBeenCalledWith(false))
    expect(pedidos).toHaveLength(2)
  })
})
