import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen } from '@testing-library/react'
import { MapContainer } from 'react-leaflet'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import CapaCampus from './CapaCampus.jsx'
import FichaSede from './FichaSede.jsx'
import PanelCapas from './PanelCapas.jsx'
import { MapaContext } from './useMapa.js'

const vacio = { type: 'FeatureCollection', features: [] }
const CAMPUS = {
  modulos: vacio,
  limite: vacio,
  sedes: {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [-63.26879, -17.33848] },
        properties: { sigla: 'FINOR', nombre: 'Facultad Integral del Norte', municipio: 'Montero' },
      },
    ],
  },
}

const Ruta = () => <output data-testid="ruta">{useLocation().pathname}</output>

function montar(ui, { ruta = '/', ocultos = new Set() } = {}) {
  const cliente = new QueryClient()
  cliente.setQueryData(['campus'], CAMPUS)
  cliente.setQueryData(['capas-externas', 'lista'], [])
  return render(
    <QueryClientProvider client={cliente}>
      <MemoryRouter initialEntries={[ruta]}>
        <MapaContext.Provider
          value={{ ocultos, alternar() {}, setResaltado() {}, externas: new Set() }}
        >
          <Routes>
            <Route
              path="*"
              element={
                <>
                  {ui}
                  <Ruta />
                </>
              }
            />
          </Routes>
        </MapaContext.Provider>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

const enMapa = (hijo) => (
  <MapContainer center={[-17.77, -63.19]} zoom={8}>
    {hijo}
  </MapContainer>
)

describe('T-085 sedes provinciales', () => {
  it('dibuja un marcador por sede y al tocarlo abre su ficha', () => {
    const { container } = montar(enMapa(<CapaCampus />))
    const marcador = container.querySelector(
      '.marcador[title="Facultad Integral del Norte · Montero"]',
    )
    expect(marcador).not.toBeNull()
    fireEvent.click(marcador)
    expect(screen.getByTestId('ruta')).toHaveTextContent('/sede/FINOR')
  })

  it('el interruptor de la leyenda las oculta', () => {
    const { container } = montar(enMapa(<CapaCampus />), { ocultos: new Set(['sedes']) })
    expect(container.querySelector('.marcador')).toBeNull()
  })

  it('la leyenda lista las sedes y lleva a cada una', () => {
    montar(<PanelCapas />)
    fireEvent.click(screen.getByRole('button', { name: /Facultad Integral del Norte/ }))
    expect(screen.getByTestId('ruta')).toHaveTextContent('/sede/FINOR')
  })

  it('la ficha muestra municipio y enlace externo para llegar', () => {
    montar(<FichaSede id="FINOR" onCerrar={() => {}} />)
    expect(screen.getByRole('heading', { name: 'Facultad Integral del Norte' })).toBeInTheDocument()
    expect(screen.getByText(/Montero/)).toBeInTheDocument()
    const enlace = screen.getByRole('link', { name: /Cómo llegar/ })
    expect(enlace).toHaveAttribute(
      'href',
      'https://www.google.com/maps/dir/?api=1&destination=-17.33848,-63.26879',
    )
    expect(enlace).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('sigla desconocida → estado vacío', () => {
    montar(<FichaSede id="NADA" onCerrar={() => {}} />)
    expect(screen.getByText('Esa sede no existe')).toBeInTheDocument()
  })
})
