import { Home, Moon, Sun } from 'lucide-react'
import { useNavigate } from 'react-router'
import IconButton from '@/shared/components/ui/IconButton.jsx'
import { useTema } from '@/shared/hooks/useTema.js'
import LogoUagrm from '@/shared/components/ui/LogoUagrm.jsx'

// S4: logo + nombre + filete rojo, tema e Inicio.
export default function MarcaPanel() {
  const { tema, alternar } = useTema()
  const navigate = useNavigate()
  return (
    <div className="flex min-w-0 flex-1 items-center gap-2">
      <LogoUagrm />
      <div className="border-rojo-600 mr-auto min-w-0 border-l-2 pl-2 leading-tight">
        <p className="font-display truncate text-sm font-semibold">Órganos Especiales</p>
        <p className="text-text-muted truncate text-xs">Ciudad Universitaria</p>
      </div>
      <IconButton
        icon={tema === 'oscuro' ? Sun : Moon}
        label="Cambiar tema"
        className="size-9!"
        onClick={(e) => alternar(e.currentTarget)}
      />
      <IconButton
        icon={Home}
        label="Inicio"
        className="size-9!"
        onClick={() => navigate('/inicio')}
      />
    </div>
  )
}
