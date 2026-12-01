import { useNavigate, useParams } from 'react-router'
import { Tabs } from '@/shared/components/ui/Tabs.jsx'
import FichaOrgano from './FichaOrgano.jsx'
import ListaOrganos from './ListaOrganos.jsx'
import PanelCapas from './PanelCapas.jsx'

const Pronto = ({ children }) => <p className="text-text-muted p-2 text-sm">{children}</p>

// Compartido por SidePanel y HojaInferior.
export default function ContenidoPanel() {
  const { id } = useParams()
  const navigate = useNavigate()
  if (id) return <FichaOrgano id={id} onCerrar={() => navigate('/')} />
  return (
    <Tabs
      defaultValue="explorar"
      tabs={[
        {
          value: 'explorar',
          label: 'Explorar',
          content: <ListaOrganos />,
        },
        {
          value: 'ruta',
          label: 'Ruta',
          content: <Pronto>Elige un órgano para trazar tu ruta a pie.</Pronto>,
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
