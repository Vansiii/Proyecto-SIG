import { useEffect, useRef } from 'react'
import { useMap } from 'react-leaflet'
import { useParams } from 'react-router'
import { CENTRO_CAMPUS, ZOOM_INICIAL } from '@/shared/config/constants.js'
import { useMapa } from './useMapa.js'
import { useOrdenRecorrido } from './useOrdenRecorrido.js'

const ZOOM_PARADA = 19
const reducido = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Vive dentro del MapContainer: mueve la cámara a la parada actual (M4, 1200 ms) y pausa al tocar el mapa.
export default function CamaraRecorrido() {
  const map = useMap()
  const { id } = useParams()
  const { recorrido, setRecorrido } = useMapa()
  const orden = useOrdenRecorrido()
  const indice = recorrido?.indice
  const activo = recorrido !== null
  const estabaActivo = useRef(false)

  useEffect(() => {
    if (activo && orden[indice]) {
      const { posicion } = orden[indice]
      if (reducido()) map.setView(posicion, ZOOM_PARADA)
      else map.flyTo(posicion, ZOOM_PARADA, { duration: 1.2 })
    } else if (!activo && estabaActivo.current && !id) {
      // S3: al salir vuelve a la vista inicial (salvo que se haya salido hacia una ficha).
      if (reducido()) map.setView(CENTRO_CAMPUS, ZOOM_INICIAL)
      else map.flyTo(CENTRO_CAMPUS, ZOOM_INICIAL, { duration: 1.2 })
    }
    estabaActivo.current = activo
    // `id` solo decide si restaurar al salir; no debe re-disparar el vuelo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activo, indice, orden, map])

  useEffect(() => {
    if (!activo) return
    const pausar = () => setRecorrido((r) => r && (r.pausado ? r : { ...r, pausado: true }))
    const contenedor = map.getContainer()
    contenedor.addEventListener('pointerdown', pausar)
    return () => contenedor.removeEventListener('pointerdown', pausar)
  }, [activo, map, setRecorrido])

  return null
}
