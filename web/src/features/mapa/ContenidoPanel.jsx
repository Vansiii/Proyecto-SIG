import { Tabs } from '@/shared/components/ui/Tabs.jsx'
import { TIPOS_ORGANO } from '@/shared/config/tiposOrgano.js'

const Pronto = ({ children }) => <p className="text-text-muted p-2 text-sm">{children}</p>

// Compartido por SidePanel y HojaInferior. Los órganos reales llegan en T-011; aquí, los tipos.
export default function ContenidoPanel() {
  return (
    <Tabs
      defaultValue="explorar"
      tabs={[
        {
          value: 'explorar',
          label: 'Explorar',
          content: (
            <ul className="flex flex-col gap-1">
              {Object.entries(TIPOS_ORGANO).map(([id, { etiqueta, color, Glifo }]) => (
                <li
                  key={id}
                  className="hover:bg-surface-2 flex min-h-11 items-center gap-3 rounded-md px-2"
                >
                  <span
                    className="grid size-8 place-items-center rounded-full text-white"
                    style={{ background: color }}
                  >
                    <Glifo aria-hidden className="size-4" />
                  </span>
                  <span className="text-sm font-medium">{etiqueta}</span>
                </li>
              ))}
            </ul>
          ),
        },
        {
          value: 'ruta',
          label: 'Ruta',
          content: <Pronto>Elige un órgano para trazar tu ruta a pie.</Pronto>,
        },
        {
          value: 'capas',
          label: 'Capas',
          content: <Pronto>Las capas del mapa estarán aquí.</Pronto>,
        },
      ]}
    />
  )
}
