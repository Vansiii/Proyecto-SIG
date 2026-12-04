import { ArrowLeft, Navigation, Share2 } from 'lucide-react'
import { toast } from 'sonner'
import Button from '@/shared/components/ui/Button.jsx'
import EmptyState from '@/shared/components/ui/EmptyState.jsx'
import Skeleton from '@/shared/components/ui/Skeleton.jsx'
import { TIPO_SEDE } from '@/shared/config/tiposOrgano.js'
import { useCampus } from './useCampus.js'

// T-085: ficha de una sede provincial. Solo su ubicación: no hay red interna, «Cómo llegar» abre Google Maps.
export default function FichaSede({ id, onCerrar }) {
  const { data, isPending } = useCampus()
  const volver = (
    <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={onCerrar} className="mb-2">
      Volver
    </Button>
  )
  if (isPending)
    return (
      <>
        {volver}
        <div aria-busy className="flex flex-col gap-3">
          <Skeleton className="h-24" />
          <Skeleton className="h-7 w-3/4" />
        </div>
      </>
    )
  const f = data?.sedes?.features.find((x) => x.properties.sigla === id)
  if (!f)
    return (
      <>
        {volver}
        <EmptyState title="Esa sede no existe">Puede que el enlace esté desactualizado.</EmptyState>
      </>
    )
  const { nombre, municipio, sigla } = f.properties
  const [lng, lat] = f.geometry.coordinates
  const { color, Glifo } = TIPO_SEDE
  const compartir = async () => {
    if (navigator.share)
      return navigator.share({ title: nombre, url: location.href }).catch(() => {})
    await navigator.clipboard?.writeText(location.href)
    toast.success('Enlace copiado')
  }
  return (
    <article aria-labelledby="sede-titulo" className="animate-[aparecer_300ms_ease-out]">
      {volver}
      <div
        aria-hidden
        className="mb-3 grid h-24 place-items-center rounded-lg text-white"
        style={{
          background: `linear-gradient(135deg, ${color}, color-mix(in srgb, ${color} 55%, #0f1838))`,
        }}
      >
        <Glifo className="size-11 opacity-90" strokeWidth={1.5} />
      </div>
      <h2 id="sede-titulo" className="font-display text-xl font-semibold">
        {nombre}
      </h2>
      <p className="text-text-muted mb-3 text-sm">Sede provincial · {municipio}</p>
      <dl className="mb-4 grid grid-cols-2 gap-3">
        <div>
          <dt className="text-text-muted text-xs font-semibold tracking-wide uppercase">Sigla</dt>
          <dd className="text-sm">{sigla}</dd>
        </div>
        <div>
          <dt className="text-text-muted text-xs font-semibold tracking-wide uppercase">
            Coordenadas
          </dt>
          <dd className="text-sm tabular-nums">
            {lat.toFixed(5)}, {lng.toFixed(5)}
          </dd>
        </div>
      </dl>
      <div className="flex flex-col gap-2">
        <a
          href={`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`}
          target="_blank"
          rel="noopener noreferrer"
          className="relleno-primario inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 font-semibold"
        >
          <Navigation aria-hidden className="size-5" strokeWidth={1.75} /> Cómo llegar
          <span className="sr-only">(abre Google Maps en otra pestaña)</span>
        </a>
        <Button variant="glass" icon={Share2} onClick={compartir} className="w-full">
          Compartir
        </Button>
      </div>
    </article>
  )
}
