import L from 'leaflet'
import { Loader2, LocateFixed, Maximize } from 'lucide-react'
import { useRef, useState } from 'react'
import { toast } from 'sonner'
import IconButton from '@/shared/components/ui/IconButton.jsx'
import { LIMITES_CAMPUS } from '@/shared/config/constants.js'
import BotonQueHayAqui from './BotonQueHayAqui.jsx'

const pantallaCompleta = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen()

// «Mi ubicación»: centra el mapa en el GPS y deja un punto celeste. Fuera del campus solo avisa,
// porque el mapa está acotado a la Ciudad Universitaria.
function BotonMiUbicacion({ mapaRef }) {
  const punto = useRef(null)
  const [buscando, setBuscando] = useState(false)
  const ubicar = () => {
    const map = mapaRef.current
    if (!map || !navigator.geolocation)
      return toast.error('Este navegador no permite conocer tu ubicación.')
    setBuscando(true)
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setBuscando(false)
        const pos = L.latLng(coords.latitude, coords.longitude)
        if (!L.latLngBounds(LIMITES_CAMPUS).contains(pos))
          return toast('Estás fuera de la Ciudad Universitaria', {
            description: 'El mapa solo cubre el campus.',
          })
        punto.current?.remove()
        punto.current = L.circleMarker(pos, {
          radius: 8,
          color: '#fff',
          weight: 3,
          fillColor: '#398CCB',
          fillOpacity: 1,
          className: 'mi-ubicacion',
        }).addTo(map)
        const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        if (reducido) map.setView(pos, 18)
        else map.flyTo(pos, 18)
      },
      () => {
        setBuscando(false)
        toast.error('No pudimos obtener tu ubicación', {
          description: 'Revisa el permiso de ubicación del navegador.',
        })
      },
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }
  return (
    <IconButton
      glass
      icon={buscando ? Loader2 : LocateFixed}
      label="Mi ubicación"
      aria-busy={buscando}
      className={buscando ? '[&>svg]:animate-spin' : undefined}
      onClick={ubicar}
    />
  )
}

export default function ControlesMapa({ mapaRef }) {
  return (
    <div className="absolute top-20 right-4 z-[1300] flex flex-col gap-2">
      <BotonMiUbicacion mapaRef={mapaRef} />
      <BotonQueHayAqui />
      <IconButton glass icon={Maximize} label="Pantalla completa" onClick={pantallaCompleta} />
    </div>
  )
}
