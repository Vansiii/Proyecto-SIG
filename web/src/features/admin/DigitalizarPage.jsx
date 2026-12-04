import { ChevronRight, MapPinned, RefreshCw } from 'lucide-react'
import { Link } from 'react-router'
import Button from '@/shared/components/ui/Button.jsx'
import EmptyState from '@/shared/components/ui/EmptyState.jsx'
import Skeleton from '@/shared/components/ui/Skeleton.jsx'
import { TIPOS_ORGANO } from '@/shared/config/tiposOrgano.js'
import { useOrganosAdmin } from './useOrganosAdmin.js'

// CU-03: punto de entrada de «Digitalizar» en el menú. Antes caía en «llegará pronto»;
// el editor vive por órgano en /admin/organos/:id/digitalizar.
export default function DigitalizarPage() {
  const { data, isPending, isError, refetch, isFetching } = useOrganosAdmin()
  const activos = (data ?? []).filter((o) => o.estado === 'activo')
  return (
    <>
      <h1 className="font-display mb-1 text-[28px] font-semibold">Digitalizar</h1>
      <p className="text-text-muted mb-6">
        Elige un órgano para dibujar su ubicación y los polígonos de sus ambientes.
      </p>
      {isPending ? (
        <div aria-busy className="grid gap-2 sm:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16" />
          ))}
        </div>
      ) : isError ? (
        <div role="alert" className="flex flex-col items-start gap-3">
          <p>No pudimos cargar los órganos. Revisa tu conexión.</p>
          <Button variant="secondary" icon={RefreshCw} loading={isFetching} onClick={refetch}>
            Reintentar
          </Button>
        </div>
      ) : activos.length === 0 ? (
        <EmptyState title="No hay órganos activos">Crea uno en la sección Órganos.</EmptyState>
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2">
          {activos.map((o) => {
            const { color, Glifo, etiqueta } = TIPOS_ORGANO[o.tipoOrgano]
            return (
              <li key={o.idOrgano}>
                <Link
                  to={`/admin/organos/${o.idOrgano}/digitalizar`}
                  className="group border-border bg-surface hover:bg-surface-2 flex min-h-16 items-center gap-3 rounded-lg border p-3"
                >
                  <span
                    className="grid size-10 shrink-0 place-items-center rounded-xl text-white"
                    style={{ background: color }}
                  >
                    <Glifo aria-hidden className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{o.nombre}</span>
                    <span className="text-text-muted block text-sm">{etiqueta}</span>
                  </span>
                  <MapPinned aria-hidden className="text-text-muted size-5" />
                  <ChevronRight
                    aria-hidden
                    className="text-text-muted size-4 transition group-hover:translate-x-0.5"
                  />
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
