import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render } from '@testing-library/react'
import { MapContainer } from 'react-leaflet'
import { MemoryRouter } from 'react-router'
import CapasMapa from './CapasMapa.jsx'
import { iconoMarcador } from './iconos.jsx'
import { MapaContext } from './useMapa.js'
import { TIPOS_ORGANO } from '@/shared/config/tiposOrgano.js'

const vacio = { type: 'FeatureCollection', features: [] }
const CAPAS = {
  organos: {
    type: 'FeatureCollection',
    features: [
      ['Corte Electoral Universitaria', 'corte_electoral'],
      ['Guardería Universitaria', 'guarderia'],
    ].map(([nombre, tipoOrgano], i) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [-63.19 - i / 1000, -17.77] },
      properties: { idOrgano: i + 1, nombre, tipoOrgano },
    })),
  },
  ambientes: vacio,
  senderos: vacio,
  puntos: vacio,
}

function montar({ zoom, resaltado = null }) {
  const cliente = new QueryClient()
  cliente.setQueryData(['capas'], CAPAS)
  const mapaRef = { current: null }
  const arbol = (r) => (
    <QueryClientProvider client={cliente}>
      <MemoryRouter>
        <MapaContext.Provider value={{ ocultos: new Set(), resaltado: r }}>
          <MapContainer ref={mapaRef} center={[-17.77, -63.19]} zoom={zoom}>
            <CapasMapa />
          </MapContainer>
        </MapaContext.Provider>
      </MemoryRouter>
    </QueryClientProvider>
  )
  const vista = render(arbol(resaltado))
  return { ...vista, cliente, mapaRef, otraVez: (r) => vista.rerender(arbol(r)) }
}

const etiquetas = (c) => [...c.querySelectorAll('.etiqueta-mapa')].map((e) => e.textContent)

const pantalla = (escritorio) =>
  vi.stubGlobal('matchMedia', (q) => ({
    matches: escritorio && q.includes('min-width: 768px'),
    media: q,
    addEventListener() {},
    removeEventListener() {},
  }))

describe('T-010 etiquetas (S5, §9.2) y M2', () => {
  beforeEach(() => pantalla(true))
  afterEach(() => vi.unstubAllGlobals())

  it('en un celular las etiquetas fijas esperan al zoom 18 (no se enciman)', () => {
    pantalla(false)
    expect(etiquetas(montar({ zoom: 17 }).container)).toEqual([])
  })

  it('desde el zoom 17 los nombres de los órganos quedan fijos en pastilla', () => {
    const { container } = montar({ zoom: 17 })
    expect(etiquetas(container)).toEqual([
      'Corte Electoral Universitaria',
      'Guardería Universitaria',
    ])
  })

  it('por debajo del zoom 17 solo el marcador, y al acercarse aparecen', async () => {
    const { container, mapaRef } = montar({ zoom: 16 })
    expect(etiquetas(container)).toEqual([])
    act(() => mapaRef.current.setZoom(17, { animate: false }))
    await vi.waitFor(() => expect(etiquetas(container)).toHaveLength(2))
  })

  it('M2: cada marcador lleva su turno de caída (40 ms entre elementos)', () => {
    const { container } = montar({ zoom: 15 })
    const turnos = [...container.querySelectorAll('.marcador > span')].map((s) =>
      s.style.getPropertyValue('--i'),
    )
    expect(turnos).toEqual(['0', '1'])
  })

  it('resaltar cambia la clase sin reemplazar el marcador (la caída no se repite)', () => {
    const { container, otraVez } = montar({ zoom: 15 })
    // El span (el que cae, M2) y no el div: divIcon.createIcon reutiliza el div pero reescribe su innerHTML.
    const antes = [...container.querySelectorAll('.marcador > span')]
    otraVez('guarderia')
    const resaltados = container.querySelectorAll('.marcador-resaltado')
    expect(resaltados).toHaveLength(1)
    // Identidad: toEqual compara nodos DOM por estructura y daría igual con un span nuevo.
    const despues = [...container.querySelectorAll('.marcador > span')]
    expect(despues.map((s, i) => s === antes[i])).toEqual([true, true])
  })

  it('el resaltado sigue tras un refetch que cambia el turno del marcador (setIcon reescribe className)', async () => {
    const { container, cliente } = montar({ zoom: 15, resaltado: 'guarderia' })
    const nuevo = {
      ...CAPAS.organos.features[0],
      geometry: { type: 'Point', coordinates: [-63.2, -17.76] },
      properties: { idOrgano: 9, nombre: 'Canal 11', tipoOrgano: 'canal_tv' },
    }
    act(() =>
      cliente.setQueryData(['capas'], {
        ...CAPAS,
        organos: { ...CAPAS.organos, features: [nuevo, ...CAPAS.organos.features] },
      }),
    )
    // React Query notifica en el siguiente tick.
    await vi.waitFor(() => expect(container.querySelectorAll('.marcador')).toHaveLength(3))
    const resaltados = [...container.querySelectorAll('.marcador-resaltado > span')]
    expect(resaltados.map((s) => s.style.getPropertyValue('--i'))).toEqual(['2'])
  })

  it('M3: al pasar el cursor el ambiente sube relleno y borde, y vuelve al salir', () => {
    CAPAS.ambientes = {
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          geometry: {
            type: 'Polygon',
            coordinates: [
              [
                [-63.19, -17.77],
                [-63.189, -17.77],
                [-63.189, -17.771],
                [-63.19, -17.77],
              ],
            ],
          },
          properties: { idAmbiente: 1, tipoOrgano: 'guarderia', tipoAmbiente: 'aula' },
        },
      ],
    }
    try {
      const { mapaRef } = montar({ zoom: 18 })
      let poligono
      mapaRef.current.eachLayer((c) => c.feature?.geometry.type === 'Polygon' && (poligono = c))
      expect(poligono.getTooltip().getContent()).toBe('Guardería Universitaria · aula')
      act(() => poligono.fire('mouseover'))
      expect(poligono.options).toMatchObject({ fillOpacity: 0.55, weight: 3 })
      act(() => poligono.fire('mouseout'))
      expect(poligono.options).toMatchObject({ fillOpacity: 0.35, weight: 2 })
    } finally {
      CAPAS.ambientes = vacio
    }
  })

  it('el ícono es el mismo objeto para el mismo tipo y turno', () => {
    const tipo = TIPOS_ORGANO.canal_tv
    expect(iconoMarcador(tipo, { indice: 3 })).toBe(iconoMarcador(tipo, { indice: 3 }))
    expect(iconoMarcador(tipo, { indice: 3 })).not.toBe(iconoMarcador(tipo, { indice: 4 }))
  })
})
