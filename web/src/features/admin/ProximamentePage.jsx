import { useLocation } from 'react-router'
import EmptyState from '@/shared/components/ui/EmptyState.jsx'
import { SECCIONES } from './secciones.js'

// Marcador de las secciones cuyas tareas (T-030, T-031, T-040, T-050, T-071) aún no existen.
export default function ProximamentePage() {
  const { pathname } = useLocation()
  const seccion = SECCIONES.find((s) => s.ruta === pathname)
  return (
    <EmptyState title={seccion?.etiqueta ?? 'Sección'}>Esta sección llegará pronto.</EmptyState>
  )
}
