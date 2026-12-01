import { Compass, Crosshair, LocateFixed, Maximize } from 'lucide-react'
import IconButton from '@/shared/components/ui/IconButton.jsx'

const pantallaCompleta = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen()

// Contenedores: la lógica (GPS, ¿qué hay aquí?, brújula) llega en T-012+.
export default function ControlesMapa() {
  return (
    <div className="absolute top-20 right-4 z-[1300] flex flex-col gap-2">
      <IconButton glass icon={LocateFixed} label="Mi ubicación" disabled />
      <IconButton glass icon={Crosshair} label="¿Qué hay aquí?" disabled />
      <IconButton glass icon={Compass} label="Brújula" disabled />
      <IconButton glass icon={Maximize} label="Pantalla completa" onClick={pantallaCompleta} />
    </div>
  )
}
