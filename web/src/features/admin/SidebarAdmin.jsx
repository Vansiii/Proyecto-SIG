import { ChevronLeft, ChevronRight } from 'lucide-react'
import { NavLink } from 'react-router'
import { cx } from '@/shared/lib/cx.js'
import { SECCIONES, VER_MAPA } from './secciones.js'
import LogoUagrm from '@/shared/components/ui/LogoUagrm.jsx'

const enlace = ({ isActive }) =>
  cx(
    'flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-medium transition duration-100',
    isActive ? 'bg-white/15 text-white' : 'text-white/75 hover:bg-white/10 hover:text-white',
  )

// Azul-800 fija; colapsable a íconos en escritorio y cajón en móvil (controlado por AdminLayout).
export default function SidebarAdmin({ colapsada, onColapsar, abierta, onCerrar }) {
  const item = ({ ruta, etiqueta, icono: Icono, fin }) => (
    <NavLink key={ruta} to={ruta} end={fin} className={enlace} onClick={onCerrar} title={etiqueta}>
      <Icono aria-hidden className="size-5 shrink-0" strokeWidth={1.75} />
      <span className={cx(colapsada && 'md:sr-only')}>{etiqueta}</span>
    </NavLink>
  )
  const Chevron = colapsada ? ChevronRight : ChevronLeft
  return (
    <aside
      className={cx(
        'bg-azul-800 fixed inset-y-0 left-0 z-40 flex w-64 flex-col p-3 transition-transform duration-200 md:sticky md:top-0 md:h-dvh md:translate-x-0 print:hidden',
        abierta ? 'translate-x-0' : '-translate-x-full',
        colapsada ? 'md:w-[72px]' : 'md:w-64',
      )}
    >
      <div className="mb-4 flex items-center gap-2 px-1">
        <LogoUagrm fondo="oscuro" />
        <p
          className={cx('font-display text-sm font-semibold text-white', colapsada && 'md:hidden')}
        >
          Órganos Especiales
        </p>
      </div>
      <nav aria-label="Administración" className="flex flex-1 flex-col gap-1">
        {SECCIONES.map(item)}
        <div className="mt-auto border-t border-white/15 pt-2">{item(VER_MAPA)}</div>
      </nav>
      <button
        type="button"
        onClick={onColapsar}
        aria-label={colapsada ? 'Expandir menú' : 'Colapsar menú'}
        className="mt-2 hidden min-h-11 items-center justify-center rounded-md text-white/75 hover:bg-white/10 md:flex"
      >
        <Chevron aria-hidden className="size-5" />
      </button>
    </aside>
  )
}
