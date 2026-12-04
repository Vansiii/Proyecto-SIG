import {
  ArrowLeft,
  Building2,
  Clock,
  Crosshair,
  Info,
  Mail,
  Navigation,
  Phone,
  RefreshCw,
  Share2,
  Sparkles,
  UserRound,
} from 'lucide-react'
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

const Dato = ({ titulo, icon: Icono, children }) => (
  <div className="entra flex gap-3" style={{ '--i': 6 }}>
    {Icono && (
      <span className="bg-surface-2 text-text-muted mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg">
        <Icono aria-hidden className="size-4" strokeWidth={1.75} />
      </span>
    )}
    <div className="min-w-0">
      <dt className="text-text-muted text-xs font-semibold tracking-wide uppercase">{titulo}</dt>
      <dd className="text-sm break-words">
        {children || <span className="text-text-muted">{SIN_DATO}</span>}
      </dd>
    </div>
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
      {/* Cabecera con el color de la categoría: degradado, trama y el glifo grande de fondo. */}
      <div
        className="shadow-2 relative mb-4 h-32 overflow-hidden rounded-xl text-white"
        style={{
          background: `linear-gradient(135deg, ${color}, color-mix(in oklab, ${color} 45%, #0f1838))`,
        }}
      >
        {o.fotoUrl ? (
          <>
            <img src={o.fotoUrl} alt="" className="absolute inset-0 size-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
          </>
        ) : (
          <>
            <div aria-hidden className="trama-puntos absolute inset-0 opacity-60" />
            <Glifo
              aria-hidden
              className="absolute -right-4 -bottom-6 size-36 rotate-[-12deg] opacity-20"
              strokeWidth={1.25}
            />
            <span
              aria-hidden
              className="absolute top-4 left-4 grid size-12 place-items-center rounded-2xl bg-white/20 ring-1 ring-white/30 backdrop-blur-sm"
            >
              <Glifo className="size-6" strokeWidth={1.75} />
            </span>
          </>
        )}
        <span className="absolute bottom-3 left-4 rounded-full bg-black/25 px-2.5 py-0.5 text-xs font-semibold backdrop-blur-sm">
          {etiqueta}
        </span>
      </div>
      <h2 id="ficha-titulo" className="font-display mb-2 text-2xl leading-tight font-semibold">
        {o.nombre}
      </h2>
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

      <dl className="border-border flex flex-col gap-3 border-t pt-4">
        <Dato titulo="Función" icon={Info}>
          {o.descripcion}
        </Dato>
        <Dato titulo="Responsable" icon={UserRound}>
          {o.responsable}
        </Dato>
        <Dato titulo="Horario de atención" icon={Clock}>
          {o.horario}
        </Dato>
        <Dato titulo="Teléfono" icon={Phone}>
          {o.telefono}
        </Dato>
        <Dato titulo="Correo" icon={Mail}>
          {o.correo}
        </Dato>
        <Dato titulo="Servicios" icon={Sparkles}>
          {o.servicios}
        </Dato>
        <Dato titulo="Bloque" icon={Building2}>
          {o.bloque}
        </Dato>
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
