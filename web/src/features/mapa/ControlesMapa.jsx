import { Compass, LocateFixed, Maximize } from 'lucide-react'
import IconButton from '@/shared/components/ui/IconButton.jsx'
import BotonQueHayAqui from './BotonQueHayAqui.jsx'

const pantallaCompleta = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen()

// «¿Qué hay aquí?» llega en T-013; «Mi ubicación» y «Brújula» siguen como contenedores.
export default function ControlesMapa() {
  return (
    <div className="absolute top-20 right-4 z-[1300] flex flex-col gap-2">
      <IconButton glass icon={LocateFixed} label="Mi ubicación" disabled />
      <BotonQueHayAqui />
      <IconButton glass icon={Compass} label="Brújula" disabled />
      <IconButton glass icon={Maximize} label="Pantalla completa" onClick={pantallaCompleta} />
    </div>
  )
}
