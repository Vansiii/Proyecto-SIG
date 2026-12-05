import { render } from '@testing-library/react'
import { createRef } from 'react'
import { MapContainer } from 'react-leaflet'
import CapaBase from './CapaBase.jsx'

// T-087: devuelve las opciones de Leaflet de la capa base que quedó en el mapa.
function opcionesDe(ui) {
  const mapa = createRef()
  render(
    <MapContainer ref={mapa} center={[-17.775, -63.196]} zoom={18}>
      {ui}
    </MapContainer>,
  )
  let opciones
  mapa.current.eachLayer((l) => (opciones = l.options))
  return opciones
}

describe('T-087 CapaBase', () => {
  it('satélite: estira el zoom 19 en vez de pedir teselas que Esri no tiene', () => {
    const o = opcionesDe(<CapaBase clave="satelite" />)
    expect(o.maxNativeZoom).toBe(19)
    expect(o.maxZoom).toBe(20)
  })

  it('auto: sigue el tema y pide las teselas con CORS (caché de T-086)', () => {
    document.documentElement.classList.add('dark')
    const o = opcionesDe(<CapaBase />)
    expect(o.className).toBe('tiles-noche')
    expect(o.crossOrigin).toBe(true)
    expect(o.maxNativeZoom).toBe(19) // OSM responde 400 en el zoom 20
    document.documentElement.classList.remove('dark')
  })
})
