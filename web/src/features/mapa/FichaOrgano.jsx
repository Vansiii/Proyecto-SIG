import { ArrowLeft, Crosshair, Navigation, Phone, RefreshCw, Share2 } from 'lucide-react'
import { toast } from 'sonner'
import Badge from '@/shared/components/ui/Badge.jsx'
import Button from '@/shared/components/ui/Button.jsx'
import EmptyState from '@/shared/components/ui/EmptyState.jsx'
import Skeleton from '@/shared/components/ui/Skeleton.jsx'
import StatTile from '@/shared/components/ui/StatTile.jsx'
import { TIPOS_ORGANO } from '@/shared/config/tiposOrgano.js'
import { estadoHorario } from '@/shared/lib/horario.js'
import { BotonQueHayAquiFicha } from './BotonQueHayAqui.jsx'
import { useOrgano } from './useOrganos.js'

const SIN_DATO = '(sin dato)'

async function compartir({ nombre }) {
  const url = window.location.href
  if (navigator.share) return navigator.share({ title: nombre, url }).catch(() => {})
  await navigator.clipboard?.writeText(url)
  toast.success('Enlace copiado')
}

const Dato = ({ titulo, children }) => (
  <div>
    <dt className="text-text-muted text-xs font-semibold tracking-wide uppercase">{titulo}</dt>
    <dd className="text-sm">{children || <span className="text-text-muted">{SIN_DATO}</span>}</dd>
  </div>
)

const Esqueleto = () => (
  <div aria-busy className="flex flex-col gap-3">
    <Skeleton className="h-28" />
    <Skeleton className="h-7 w-3/4" />
    <Skeleton className="h-11" />
    <Skeleton className="h-24" />
  </div>
)

// Presentación pura de la ficha: la usa la vista pública y la vista previa del formulario de atributos (CU-04).
// `queHayAqui`: la acción viva solo en el mapa público; la vista previa no tiene GPS ni estado de mapa.
export function FichaContenido({ o, volver = null, queHayAqui = null, onComoLlegar = null }) {
  const { etiqueta, color, Glifo } = TIPOS_ORGANO[o.tipoOrgano]
  const estado = estadoHorario(o.horario)
  return (
    <article aria-labelledby="ficha-titulo">
      {volver}
      {o.fotoUrl ? (
        <img src={o.fotoUrl} alt="" className="mb-3 h-28 w-full rounded-lg object-cover" />
      ) : (
        <div
          aria-hidden
          className="mb-3 grid h-28 place-items-center rounded-lg text-white"
          style={{ background: color }}
        >
          <Glifo className="size-12 opacity-90" strokeWidth={1.5} />
        </div>
      )}
      <h2 id="ficha-titulo" className="font-display text-xl font-semibold">
        {o.nombre}
      </h2>
      <p className="text-text-muted mb-2 text-sm">{etiqueta}</p>
      {estado && <Badge variant={estado} className="mb-3" />}

      <div className="mb-4 grid grid-cols-2 gap-2">
        <span title={onComoLlegar ? undefined : 'Disponible en el mapa'} className="col-span-2">
          <Button
            disabled={!onComoLlegar}
            icon={Navigation}
            onClick={onComoLlegar}
            className="w-full"
          >
            Cómo llegar
          </Button>
        </span>
        {o.telefono && (
          <a
            href={`tel:${o.telefono}`}
            className="border-border hover:bg-surface-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-md border font-semibold"
          >
            <Phone aria-hidden className="size-5" /> Llamar
          </a>
        )}
        <Button variant="glass" icon={Share2} onClick={() => compartir(o)}>
          Compartir
        </Button>
        {queHayAqui ?? (
          <span title="Disponible en el mapa" className="col-span-2">
            <Button disabled variant="glass" icon={Crosshair} className="w-full">
              ¿Qué hay aquí?
            </Button>
          </span>
        )}
      </div>

      <dl className="flex flex-col gap-3">
        <Dato titulo="Función">{o.descripcion}</Dato>
        <Dato titulo="Responsable">{o.responsable}</Dato>
        <Dato titulo="Horario de atención">{o.horario}</Dato>
        <Dato titulo="Teléfono">{o.telefono}</Dato>
        <Dato titulo="Correo">{o.correo}</Dato>
        <Dato titulo="Servicios">{o.servicios}</Dato>
        <Dato titulo="Bloque">{o.bloque}</Dato>
      </dl>
      <div className="mt-4">
        {o.superficieTotalM2 > 0 ? (
          <StatTile valor={o.superficieTotalM2} etiqueta="Superficie total" unidad="m²" />
        ) : (
          <Dato titulo="Superficie total" />
        )}
      </div>
    </article>
  )
}

// CU-08: ficha del órgano. `onCerrar` vuelve al mapa; la URL /organo/:id es el enlace compartible.
export default function FichaOrgano({ id, onCerrar, onComoLlegar }) {
  const { data: o, isPending, isError, error, refetch, isFetching } = useOrgano(id)

  const volver = (
    <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={onCerrar} className="mb-2">
      Volver
    </Button>
  )
  if (isPending)
    return (
      <>
        {volver}
        <Esqueleto />
      </>
    )
  if (isError)
    return (
      <>
        {volver}
        {error.status === 404 ? (
          <EmptyState title="Ese órgano no existe">
            Puede que el enlace esté desactualizado.
          </EmptyState>
        ) : (
          <div role="alert" className="flex flex-col items-center gap-3 p-4 text-center">
            <p>No pudimos cargar la ficha. Revisa tu conexión.</p>
            <Button
              variant="secondary"
              icon={RefreshCw}
              loading={isFetching}
              onClick={() => refetch()}
            >
              Reintentar
            </Button>
          </div>
        )}
      </>
    )

  return (
    <FichaContenido
      o={o}
      volver={volver}
      queHayAqui={<BotonQueHayAquiFicha />}
      onComoLlegar={onComoLlegar}
    />
  )
}
