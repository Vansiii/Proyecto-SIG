import { useEffect, useRef } from 'react'
import L from 'leaflet'
import { Circle, Marker, useMap } from 'react-leaflet'
import { girarHacia, useDeviceOrientation } from './dispositivo.js'
import { useMapa } from './useMapa.js'

const CELESTE = '#398ccb' // --color-celeste-500
const reducido = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// M9 (punto con pulso) + M10 (cono ±30° que gira con la brújula y radar mientras busca). Un solo
// ícono fijo: el giro (--rumbo) y las fases van como clase/variable en el contenedor del mapa, que es
// estable. En el elemento del ícono no: Leaflet rehace su className al volver a agregar la capa.
const ICONO = L.divIcon({
  className: 'aqui',
  iconSize: [160, 160],
  iconAnchor: [80, 80],
  html: `<svg class="aqui-cono" viewBox="-100 -100 200 200" aria-hidden="true">
      <defs><radialGradient id="aqui-g" cx="0" cy="0" r="100" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="${CELESTE}" stop-opacity=".55"/>
        <stop offset="1" stop-color="${CELESTE}" stop-opacity="0"/></radialGradient></defs>
      <path d="M0 0 L-50 -86.6 A100 100 0 0 1 50 -86.6 Z" fill="url(#aqui-g)"/></svg>
    <span class="aqui-radar"></span><span class="aqui-ping"></span><span class="aqui-punto"></span>`,
})

// Vive dentro del MapContainer. Escribe el rumbo vivo en `rumboRef` para que el botón lo lea al buscar.
export default function CapaQueHayAqui() {
  const map = useMap()
  const { aqui, rumboRef } = useMapa()
  const rumbo = useDeviceOrientation(!!aqui?.conBrujula)
  const posicion = aqui?.posicion
  const lat = posicion?.lat
  const lng = posicion?.lng

  useEffect(() => {
    rumboRef.current = rumbo
  }, [rumbo, rumboRef])

  const buscando = aqui?.fase === 'buscando'
  const giro = useRef(null)
  useEffect(() => {
    const el = map.getContainer()
    el.classList.toggle('aqui-buscando', buscando)
    el.classList.toggle('aqui-con-rumbo', rumbo !== null)
    giro.current = rumbo === null ? null : girarHacia(giro.current, rumbo)
    if (rumbo !== null) el.style.setProperty('--rumbo', `${giro.current}deg`)
    return () => el.classList.remove('aqui-buscando', 'aqui-con-rumbo')
  }, [buscando, rumbo, map])

  // Al tener la posición, la cámara va a «mi ubicación» (sin vuelo con movimiento reducido).
  useEffect(() => {
    if (lat === undefined) return
    const zoom = Math.max(map.getZoom(), 18)
    if (reducido()) map.setView([lat, lng], zoom)
    else map.flyTo([lat, lng], zoom, { duration: 0.8 })
  }, [lat, lng, map])

  if (lat === undefined) return null
  const centro = [lat, lng] // Leaflet: [lat, lng]
  return (
    <>
      <Circle
        center={centro}
        radius={posicion.precisionM}
        interactive={false}
        pathOptions={{ color: CELESTE, weight: 1, opacity: 0.6, fillOpacity: 0.12 }}
      />
      <Marker
        position={centro}
        icon={ICONO}
        interactive={false}
        keyboard={false}
        zIndexOffset={-1000}
      />
    </>
  )
}
