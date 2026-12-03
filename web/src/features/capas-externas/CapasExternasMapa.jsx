import { useMapa } from '@/features/mapa'
import CapaExterna from './CapaExterna.jsx'
import { useCapasExternas } from './hooks.js'

// Vive dentro del MapContainer: dibuja solo las capas que el visitante encendió en la leyenda.
export default function CapasExternasMapa() {
  const { externas } = useMapa()
  const { data } = useCapasExternas()
  return (Array.isArray(data) ? data : [])
    .filter((c) => externas.has(c.id))
    .map((c) => <CapaExterna key={c.id} capa={c} />)
}
