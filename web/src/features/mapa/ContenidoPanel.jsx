import { useLocation, useNavigate, useParams } from 'react-router'
import { FichaEntidadExterna } from '@/features/capas-externas'
import { ElegirDestino, PanelRuta, urlRuta } from '@/features/rutas'
import { Tabs } from '@/shared/components/ui/Tabs.jsx'
import FichaModulo from './FichaModulo.jsx'
import FichaOrgano from './FichaOrgano.jsx'
import FichaSede from './FichaSede.jsx'
import ListaModulos from './ListaModulos.jsx'
import ListaOrganos from './ListaOrganos.jsx'
import PanelCapas from './PanelCapas.jsx'
import { useMapa } from './useMapa.js'

// Compartido por SidePanel y HojaInferior.
export default function ContenidoPanel() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { entidadExterna, setEntidadExterna } = useMapa()
  if (pathname === '/ruta') return <PanelRuta />
  if (!id && entidadExterna)
    return <FichaEntidadExterna entidad={entidadExterna} onCerrar={() => setEntidadExterna(null)} />
  if (id && pathname.startsWith('/sede/'))
    return <FichaSede id={id} onCerrar={() => navigate('/')} />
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
          content: <ElegirDestino />,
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
