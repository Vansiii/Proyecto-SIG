import { ArrowLeft, ChevronDown, ChevronUp } from 'lucide-react'
import { useId, useState } from 'react'
import { Link } from 'react-router'
import IconButton from '@/shared/components/ui/IconButton.jsx'
import { cx } from '@/shared/lib/cx.js'

/**
 * Vista de mapa a pantalla completa (admin): el mapa ocupa todo el área de contenido y las herramientas
 * flotan encima en un panel de vidrio, como en el mapa público. Escritorio (≥ 1024): panel a la derecha.
 * Celular y tableta: panel abajo que se pliega a su cabecera para dibujar con todo el mapa a la vista.
 * `isolate`: los z-index de Leaflet (200–1000) quedan dentro y no tapan el menú ni los diálogos.
 * El panel deja libre el pie (44 px en celular, donde la atribución ocupa dos líneas; 32 px en escritorio):
 * la atribución de las teselas debe verse siempre.
 * @param {{ titulo: string, etiquetaPanel?: string, volver?: {to: string, etiqueta: string}, mapa: import('react').ReactNode,
 *   children: import('react').ReactNode, className?: string }} props
 */
export default function VistaMapa({ titulo, etiquetaPanel, volver, mapa, children, className }) {
  const [plegado, setPlegado] = useState(false)
  const idCuerpo = useId()
  return (
    <div className={cx('relative isolate h-full min-h-0', className)}>
      <div className="absolute inset-0">{mapa}</div>
      <aside
        aria-label={etiquetaPanel ?? titulo}
        className={cx(
          'glass border-border shadow-3 absolute z-[1200] flex flex-col overflow-hidden rounded-xl border',
          'inset-x-2 bottom-11 max-h-[min(55dvh,520px)]',
          // ≥ 1024: a la derecha y con el alto de su contenido (en 768 el menú del admin ya ocupa 256 px).
          'lg:inset-x-auto lg:top-4 lg:right-4 lg:bottom-auto lg:max-h-[calc(100%-3rem)] lg:w-[360px]',
        )}
      >
        <header className="border-border flex items-start gap-2 border-b p-3">
          <div className="min-w-0 flex-1">
            {volver && (
              <Link
                to={volver.to}
                className="text-text-muted hover:text-text inline-flex items-center gap-1 text-xs font-medium"
              >
                <ArrowLeft aria-hidden className="size-3.5" /> {volver.etiqueta}
              </Link>
            )}
            <h1 className="font-display text-lg leading-tight font-semibold text-balance">
              {titulo}
            </h1>
          </div>
          <IconButton
            icon={plegado ? ChevronUp : ChevronDown}
            label={plegado ? 'Mostrar el panel' : 'Plegar el panel'}
            aria-expanded={!plegado}
            aria-controls={idCuerpo}
            className="-m-1 lg:hidden"
            onClick={() => setPlegado((p) => !p)}
          />
        </header>
        <div
          id={idCuerpo}
          // Plegado solo en celular y tableta: en escritorio el panel siempre se ve.
          className={cx(
            'min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain p-3 lg:flex',
            plegado ? 'hidden' : 'flex',
          )}
        >
          {children}
        </div>
      </aside>
    </div>
  )
}
