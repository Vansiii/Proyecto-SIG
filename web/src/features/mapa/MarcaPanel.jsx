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
    <div className="flex items-center gap-2">
      <LogoUagrm />
      <div className="border-rojo-600 border-l-2 pl-2 leading-tight">
        <p className="font-display text-sm font-semibold">Órganos Especiales</p>
        <p className="text-text-muted text-xs">UAGRM</p>
      </div>
      <IconButton
        icon={tema === 'oscuro' ? Sun : Moon}
        label="Cambiar tema"
        onClick={(e) => alternar(e.currentTarget)}
      />
      <IconButton icon={Home} label="Inicio" onClick={() => navigate('/inicio')} />
    </div>
  )
}
