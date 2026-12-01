import { Command } from 'cmdk'
import { Footprints, Keyboard, Lock, Map, Moon, Presentation } from 'lucide-react'
import { useNavigate } from 'react-router'
import { useMapa } from './useMapa.js'
import { useBuscar } from './useOrganos.js'
import { TIPOS_ORGANO } from '@/shared/config/tiposOrgano.js'
import { useTema } from '@/shared/hooks/useTema.js'

const Item = ({ icono: Icono, children, ...props }) => (
  <Command.Item
    className="data-[selected=true]:bg-surface-2 flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-3"
    {...props}
  >
    <Icono aria-hidden className="size-4" /> {children}
  </Command.Item>
)

// S5: ⌘K / Ctrl+K. Acciones globales y los órganos (T-011).
export default function PaletaComandos({ open, onOpenChange, onAtajos }) {
  const navigate = useNavigate()
  const { alternar } = useTema()
  const { data: organos = [] } = useBuscar()
  const { setRecorrido } = useMapa() ?? {}
  const ejecutar = (fn) => () => {
    onOpenChange(false)
    fn()
  }
  return (
    <Command.Dialog
      open={open}
      onOpenChange={onOpenChange}
      label="Paleta de comandos"
      overlayClassName="bg-azul-950/50 fixed inset-0 z-[1400] backdrop-blur-sm"
      contentClassName="border-border bg-surface shadow-3 fixed top-24 left-1/2 z-[1400] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 rounded-xl border p-2"
    >
      <Command.Input
        placeholder="Escribe una acción…"
        className="border-border min-h-12 w-full border-b bg-transparent px-3 outline-none"
      />
      <Command.List className="max-h-72 overflow-y-auto p-1">
        <Command.Empty className="text-text-muted p-4 text-center text-sm">
          Sin resultados
        </Command.Empty>
        {organos.map((o) => (
          <Item
            key={o.idOrgano}
            icono={TIPOS_ORGANO[o.tipoOrgano].Glifo}
            value={o.nombre}
            onSelect={ejecutar(() => navigate(`/organo/${o.idOrgano}`))}
          >
            {o.nombre}
          </Item>
        ))}
        <Item
          icono={Footprints}
          onSelect={ejecutar(() => {
            navigate('/')
            setRecorrido?.({ indice: 0, pausado: false })
          })}
        >
          Recorrido por los Órganos Especiales
        </Item>
        <Item icono={Map} onSelect={ejecutar(() => navigate('/'))}>
          Ir al mapa
        </Item>
        <Item icono={Moon} onSelect={ejecutar(() => alternar())}>
          Cambiar tema
        </Item>
        <Item icono={Presentation} onSelect={ejecutar(() => navigate('/inicio'))}>
          Ver la portada
        </Item>
        <Item icono={Keyboard} onSelect={ejecutar(onAtajos)}>
          Atajos de teclado
        </Item>
        <Item icono={Lock} onSelect={ejecutar(() => navigate('/admin/login'))}>
          Ingreso administrativo
        </Item>
      </Command.List>
    </Command.Dialog>
  )
}
