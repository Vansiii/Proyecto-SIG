import { useState } from 'react'
import { MapContainer, ZoomControl } from 'react-leaflet'
import CapaBase from '@/shared/components/CapaBase.jsx'
import {
  CENTRO_CAMPUS,
  LIMITES_DEPARTAMENTO,
  ZOOM_INICIAL,
  ZOOM_MAX,
  ZOOM_MIN,
} from '@/shared/config/constants.js'
import { useMapa } from './useMapa.js'
import 'leaflet/dist/leaflet.css'

// Mapa base: el elegido en la pestaña Capas o, en «auto», el del tema. Si las teselas fallan
// (CU-06 A1) quedan las capas propias sobre fondo niebla y un aviso.
export default function MapaBase({ children, mapaRef }) {
  const { base: elegido = 'auto' } = useMapa() ?? {}
  const [sinTeselas, setSinTeselas] = useState(false)
  return (
    <div className={`mapa-vineta absolute inset-0${sinTeselas ? ' mapa-sin-teselas' : ''}`}>
      {sinTeselas && (
        <p
          role="status"
          className="glass border-border shadow-2 absolute top-20 left-1/2 z-[1300] -translate-x-1/2 rounded-full border px-4 py-2 text-sm"
        >
          El mapa base no está disponible. Se muestran solo las capas del campus.
        </p>
      )}
      <MapContainer
        ref={mapaRef}
        center={CENTRO_CAMPUS}
        zoom={ZOOM_INICIAL}
        minZoom={ZOOM_MIN}
        maxZoom={ZOOM_MAX}
        maxBounds={LIMITES_DEPARTAMENTO}
        maxBoundsViscosity={0.8}
        zoomControl={false}
        className="size-full"
      >
        <CapaBase
          clave={elegido}
          eventHandlers={{
            tileerror: () => setSinTeselas(true),
            tileload: () => setSinTeselas(false),
          }}
        />
        <ZoomControl position="bottomright" />
        {children}
      </MapContainer>
    </div>
  )
}
