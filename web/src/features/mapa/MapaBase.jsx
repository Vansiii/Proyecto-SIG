import { MapContainer, TileLayer, ZoomControl } from 'react-leaflet'
import { BASEMAPS } from '@/shared/config/basemaps.js'
import {
  CENTRO_CAMPUS,
  LIMITES_CAMPUS,
  ZOOM_INICIAL,
  ZOOM_MAX,
  ZOOM_MIN,
} from '@/shared/config/constants.js'
import { useTema } from '@/shared/hooks/useTema.js'
import 'leaflet/dist/leaflet.css'

// Mapa base por tema (claro/noche). El satélite llega con el control de capas (T-010).
export default function MapaBase({ children, mapaRef }) {
  const { tema } = useTema()
  const base = BASEMAPS[tema === 'oscuro' ? 'noche' : 'claro']
  return (
    <div className="mapa-vineta absolute inset-0">
      <MapContainer
        ref={mapaRef}
        center={CENTRO_CAMPUS}
        zoom={ZOOM_INICIAL}
        minZoom={ZOOM_MIN}
        maxZoom={ZOOM_MAX}
        maxBounds={LIMITES_CAMPUS}
        maxBoundsViscosity={0.8}
        zoomControl={false}
        className="size-full"
      >
        <TileLayer
          key={tema}
          url={base.url}
          attribution={base.attribution}
          className={base.className}
          maxZoom={ZOOM_MAX}
        />
        <ZoomControl position="bottomright" />
        {children}
      </MapContainer>
    </div>
  )
}
