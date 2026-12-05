import { Landmark, Layers, MapPinned, Route, Ruler, ShieldPlus } from 'lucide-react'
import { Link } from 'react-router'
import { useAuth } from '@/features/auth'
import Button from '@/shared/components/ui/Button.jsx'
import EmptyState from '@/shared/components/ui/EmptyState.jsx'
import Skeleton from '@/shared/components/ui/Skeleton.jsx'
import StatTile from '@/shared/components/ui/StatTile.jsx'
import { SECCIONES } from './secciones.js'
import { useResumen } from './useResumen.js'

const INDICADORES = [
  ['organosActivos', 'Órganos activos', Landmark],
  ['superficieTotalM2', 'Superficie total', Ruler, 'm²', 0],
  ['senderosKm', 'Senderos', Route, 'km', 2],
  ['puntosSeguridad', 'Puntos de seguridad', ShieldPlus],
  ['capasExternas', 'Capas externas', Layers],
]
const ACCESOS = ['/admin/organos', '/admin/digitalizar', '/admin/senderos', '/admin/capas-arcmap']

export default function TableroPage() {
  const { usuario } = useAuth()
  const { data, isPending, isError, refetch, isFetching } = useResumen()
  return (
    <>
      <section className="aurora mb-6 rounded-xl p-6 text-white">
        <h1 className="font-display text-[28px] font-semibold">Hola, {usuario.nombre}</h1>
        <p className="text-white/80">Resumen del SIG de Órganos Especiales.</p>
      </section>

      {isError ? (
        <div role="alert" className="mb-6 flex flex-col items-center gap-3 p-4 text-center">
          <p>No pudimos cargar el resumen. Revisa tu conexión.</p>
          <Button variant="secondary" loading={isFetching} onClick={() => refetch()}>
            Reintentar
          </Button>
        </div>
      ) : (
        <ul className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {INDICADORES.map(([clave, etiqueta, icon, unidad, decimales]) => (
            <li key={clave}>
              {isPending ? (
                <Skeleton className="h-[84px]" />
              ) : (
                <StatTile
                  valor={data[clave]}
                  etiqueta={etiqueta}
                  unidad={unidad}
                  icon={icon}
                  decimales={decimales}
                />
              )}
            </li>
          ))}
        </ul>
      )}

      {data?.senderosKm === 0 && (
        <EmptyState
          title="Aún no hay senderos"
          action={
            <Link to="/admin/senderos" aria-label="Dibujar el primer sendero">
              <Button variant="secondary" icon={MapPinned} tabIndex={-1}>
                Dibujar
              </Button>
            </Link>
          }
        >
          Sin senderos no se pueden trazar rutas a pie.
        </EmptyState>
      )}

      <h2 className="mt-6 mb-2 text-lg font-semibold">Accesos rápidos</h2>
      <ul className="grid gap-2 sm:grid-cols-2">
        {SECCIONES.filter((s) => ACCESOS.includes(s.ruta)).map(
          ({ ruta, etiqueta, icono: Icono }) => (
            <li key={ruta}>
              <Link
                to={ruta}
                className="border-border bg-surface hover:bg-surface-2 flex min-h-11 items-center gap-3 rounded-lg border p-3 font-medium"
              >
                <Icono aria-hidden className="size-5" strokeWidth={1.75} />
                {etiqueta}
              </Link>
            </li>
          ),
        )}
      </ul>
    </>
  )
}
