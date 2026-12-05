import { ChevronRight, Footprints, RefreshCw } from 'lucide-react'
import { useNavigate } from 'react-router'
import Button from '@/shared/components/ui/Button.jsx'
import EmptyState from '@/shared/components/ui/EmptyState.jsx'
import Skeleton from '@/shared/components/ui/Skeleton.jsx'
import { TIPOS_ORGANO } from '@/shared/config/tiposOrgano.js'
import { estadoHorario } from '@/shared/lib/horario.js'
import { useCapas } from './useCapas.js'
import { useMapa } from './useMapa.js'
import { useBuscar } from './useOrganos.js'

const ESTADO = {
  abierto: ['Abierto ahora', 'bg-exito'],
  pronto: ['Pronto cierra', 'bg-aviso'],
  cerrado: ['Cerrado', 'bg-text-muted'],
}

// Alternativa accesible al mapa (§13): los órganos como lista, cada uno con su tipo y si atiende ahora
// (D37: los chips de filtro por tipo se quitaron; con un órgano por tipo filtraban de a uno).
export default function ListaOrganos() {
  const { data, isPending, isError, refetch, isFetching } = useCapas()
  const horarios = useBuscar().data
  const { setRecorrido } = useMapa()
  const navigate = useNavigate()

  if (isPending)
    return (
      <div className="flex flex-col gap-2" aria-busy>
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-14" />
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
  const horarioDe = new Map((horarios ?? []).map((o) => [o.idOrgano, o.horario]))

  const empezarRecorrido = () => {
    navigate('/') // si había una ficha abierta, se cierra
    setRecorrido({ indice: 0, pausado: false })
  }

  return (
    <>
      <Button
        icon={Footprints}
        className="mb-4 w-full text-sm"
        disabled={organos.length === 0}
        onClick={empezarRecorrido}
        aria-label="Recorrido por los Órganos Especiales"
      >
        Recorrido
      </Button>
      {organos.length === 0 ? (
        <EmptyState title="Aún no hay órganos para mostrar" />
      ) : (
        <ul className="flex flex-col gap-0.5">
          {organos.map(({ idOrgano, nombre, tipoOrgano, bloque }, i) => {
            const { color, Glifo, etiqueta } = TIPOS_ORGANO[tipoOrgano]
            const [estado, punto] = ESTADO[estadoHorario(horarioDe.get(idOrgano))] ?? []
            return (
              <li key={idOrgano} className="entra" style={{ '--i': i }}>
                <button
                  type="button"
                  onClick={() => navigate(`/organo/${idOrgano}`)}
                  className="group hover:bg-surface-2 flex min-h-14 w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left transition"
                >
                  <span
                    className="grid size-10 shrink-0 place-items-center rounded-xl text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3)] transition-transform group-hover:scale-110 group-hover:-rotate-6"
                    style={{ background: color }}
                  >
                    <Glifo aria-hidden className="size-[18px]" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm leading-5 font-semibold">{nombre}</span>
                    <span className="text-text-muted flex items-center gap-1.5 text-xs">
                      {estado ? (
                        <>
                          <span aria-hidden className={`size-1.5 rounded-full ${punto}`} />
                          {estado}
                        </>
                      ) : (
                        etiqueta
                      )}
                      {bloque && <span aria-hidden>·</span>}
                      {bloque}
                    </span>
                  </span>
                  <ChevronRight
                    aria-hidden
                    className="text-text-muted group-hover:text-text size-4 shrink-0 transition group-hover:translate-x-0.5"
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
