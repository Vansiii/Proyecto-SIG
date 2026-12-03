import { ChevronRight, Footprints, RefreshCw } from 'lucide-react'
import { useNavigate } from 'react-router'
import Button from '@/shared/components/ui/Button.jsx'
import Chip from '@/shared/components/ui/Chip.jsx'
import EmptyState from '@/shared/components/ui/EmptyState.jsx'
import Skeleton from '@/shared/components/ui/Skeleton.jsx'
import { TIPOS_ORGANO } from '@/shared/config/tiposOrgano.js'
import { useCapas } from './useCapas.js'
import { useMapa } from './useMapa.js'

// Alternativa accesible al mapa (§13): los órganos como lista, con chips de filtro y conteo.
export default function ListaOrganos() {
  const { data, isPending, isError, refetch, isFetching } = useCapas()
  const { filtro, setFiltro, setRecorrido } = useMapa()
  const navigate = useNavigate()

  if (isPending)
    return (
      <div className="flex flex-col gap-2" aria-busy>
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-11" />
        ))}
      </div>
    )
  if (isError)
    return (
      <div role="alert" className="flex flex-col items-center gap-3 p-4 text-center">
        <p>No pudimos cargar el mapa. Revisa tu conexión.</p>
        <Button variant="secondary" icon={RefreshCw} loading={isFetching} onClick={() => refetch()}>
          Reintentar
        </Button>
      </div>
    )

  const organos = data.organos.features.map((f) => f.properties)
  const conteo = Object.fromEntries(
    Object.keys(TIPOS_ORGANO).map((t) => [t, organos.filter((o) => o.tipoOrgano === t).length]),
  )
  const visibles = filtro ? organos.filter((o) => o.tipoOrgano === filtro) : organos

  const empezarRecorrido = () => {
    navigate('/') // si había una ficha abierta, se cierra
    setRecorrido({ indice: 0, pausado: false })
  }

  return (
    <>
      <Button
        icon={Footprints}
        className="mb-3 w-full text-sm"
        disabled={organos.length === 0}
        onClick={empezarRecorrido}
      >
        Recorrido por los Órganos Especiales
      </Button>
      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Filtrar por tipo">
        {Object.entries(TIPOS_ORGANO)
          .filter(([id]) => conteo[id] > 0)
          .map(([id, { etiqueta, color, Glifo }]) => (
            <Chip
              key={id}
              icon={Glifo}
              color={color}
              count={conteo[id]}
              selected={filtro === id}
              aria-label={etiqueta}
              onClick={() => setFiltro(filtro === id ? null : id)}
            />
          ))}
      </div>
      {visibles.length === 0 ? (
        <EmptyState title="Aún no hay órganos para mostrar" />
      ) : (
        <ul className="flex flex-col gap-1">
          {visibles.map(({ idOrgano, nombre, tipoOrgano, bloque }, i) => {
            const { color, Glifo } = TIPOS_ORGANO[tipoOrgano]
            return (
              <li key={idOrgano} className="entra" style={{ '--i': i }}>
                <button
                  type="button"
                  onClick={() => navigate(`/organo/${idOrgano}`)}
                  className="group hover:bg-surface-2 flex min-h-12 w-full items-center gap-3 rounded-lg px-2 text-left transition"
                >
                  <span
                    className="grid size-9 shrink-0 place-items-center rounded-xl text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3)] transition-transform group-hover:scale-110 group-hover:-rotate-6"
                    style={{ background: color }}
                  >
                    <Glifo aria-hidden className="size-4" />
                  </span>
                  <span className="text-sm font-medium">{nombre}</span>
                  {bloque && <span className="text-text-muted ml-auto text-xs">{bloque}</span>}
                  <ChevronRight
                    aria-hidden
                    className={`text-text-muted size-4 shrink-0 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100 ${bloque ? '' : 'ml-auto'}`}
                  />
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
