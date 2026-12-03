import { useLocation, useNavigate, useParams } from 'react-router'
import { FichaEntidadExterna } from '@/features/capas-externas'
import { PanelRuta, urlRuta } from '@/features/rutas'
import { Tabs } from '@/shared/components/ui/Tabs.jsx'
import FichaModulo from './FichaModulo.jsx'
import FichaOrgano from './FichaOrgano.jsx'
import ListaModulos from './ListaModulos.jsx'
import ListaOrganos from './ListaOrganos.jsx'
import PanelCapas from './PanelCapas.jsx'
import { useMapa } from './useMapa.js'

const Pronto = ({ children }) => <p className="text-text-muted p-2 text-sm">{children}</p>

// Compartido por SidePanel y HojaInferior.
export default function ContenidoPanel() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { entidadExterna, setEntidadExterna } = useMapa()
  if (pathname === '/ruta') return <PanelRuta />
  if (!id && entidadExterna)
    return <FichaEntidadExterna entidad={entidadExterna} onCerrar={() => setEntidadExterna(null)} />
  if (id && pathname.startsWith('/modulo/'))
    return <FichaModulo id={id} onCerrar={() => navigate('/')} />
  if (id)
    return (
      <FichaOrgano
        id={id}
        onCerrar={() => navigate('/')}
        onComoLlegar={() => navigate(urlRuta(id))}
      />
    )
  return (
    <Tabs
      defaultValue="explorar"
      tabs={[
        {
          value: 'explorar',
          label: 'Explorar',
          content: <ListaOrganos />,
        },
        { value: 'modulos', label: 'Módulos', content: <ListaModulos /> },
        {
          value: 'ruta',
          label: 'Ruta',
          content: (
            <Pronto>
              Abre la ficha de un órgano y toca «Cómo llegar» para trazar tu ruta a pie.
            </Pronto>
          ),
        },
        {
          value: 'capas',
          label: 'Capas',
          content: <PanelCapas />,
        },
      ]}
    />
  )
}
