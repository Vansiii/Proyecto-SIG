import { ArrowLeft, Building2, ChevronRight, Layers, MapPinned, Ruler, Share2 } from 'lucide-react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import Button from '@/shared/components/ui/Button.jsx'
import EmptyState from '@/shared/components/ui/EmptyState.jsx'
import Skeleton from '@/shared/components/ui/Skeleton.jsx'
import StatTile from '@/shared/components/ui/StatTile.jsx'
import { tipoModulo } from '@/shared/config/modulos.js'
import { TIPOS_ORGANO } from '@/shared/config/tiposOrgano.js'
import { useCampus } from './useCampus.js'

const SIN_DATO = '(sin dato)'
const Dato = ({ titulo, children }) => (
  <div>
    <dt className="text-text-muted text-xs font-semibold tracking-wide uppercase">{titulo}</dt>
    <dd className="text-sm">{children ?? <span className="text-text-muted">{SIN_DATO}</span>}</dd>
  </div>
)

// Ficha de un módulo (edificio): datos medidos sobre el mapa, su facultad y los órganos que quedan cerca.
export default function FichaModulo({ id, onCerrar }) {
  const { data, isPending } = useCampus()
  const navigate = useNavigate()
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
          <Skeleton className="h-28" />
          <Skeleton className="h-7 w-3/4" />
          <Skeleton className="h-24" />
        </div>
      </>
    )
  const m = data?.modulos?.features.find(
    (f) => String(f.properties.idModulo) === String(id),
  )?.properties
  if (!m)
    return (
      <>
        {volver}
        <EmptyState title="Ese módulo no existe">
          Puede que el enlace esté desactualizado.
        </EmptyState>
      </>
    )
  const { etiqueta, color, Glifo } = tipoModulo(m.tipo)
  const hermanos = m.siglaFacultad
    ? data.modulos.features
        .map((f) => f.properties)
        .filter((x) => x.siglaFacultad === m.siglaFacultad && x.idModulo !== m.idModulo)
    : []
  const compartir = async () => {
    if (navigator.share)
      return navigator.share({ title: m.nombre, url: location.href }).catch(() => {})
    await navigator.clipboard?.writeText(location.href)
    toast.success('Enlace copiado')
  }
  const ir = (ruta) => () => navigate(ruta)
  return (
    <article aria-labelledby="modulo-titulo" className="animate-[aparecer_300ms_ease-out]">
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
      <h2 id="modulo-titulo" className="font-display text-xl font-semibold">
        {m.nombre}
      </h2>
      <p className="text-text-muted mb-3 text-sm">
        {etiqueta}
        {m.facultad && ` · ${m.facultad}`}
      </p>
      <div className="mb-4 grid grid-cols-2 gap-2">
        <StatTile valor={m.areaM2} etiqueta="Superficie" unidad="m²" icon={Layers} />
        <StatTile valor={m.perimetroM} etiqueta="Perímetro" unidad="m" icon={Ruler} />
      </div>
      <dl className="mb-4 grid grid-cols-2 gap-3">
        <Dato titulo="Código">{m.codigo}</Dato>
        <Dato titulo="Tipo">{etiqueta}</Dato>
        <Dato titulo="Facultad">{m.siglaFacultad && `${m.siglaFacultad} — ${m.facultad}`}</Dato>
        <Dato titulo="Decano/a">{m.decano}</Dato>
        <Dato titulo="Pisos">{m.pisos}</Dato>
        <Dato titulo="Aulas">{m.aulas}</Dato>
        <Dato titulo="Laboratorios">{m.laboratorios}</Dato>
        <Dato titulo="Baños">{m.banos}</Dato>
        <Dato titulo="Estado">{m.estado}</Dato>
        <Dato titulo="Coordenadas">
          {m.lat.toFixed(5)}, {m.lng.toFixed(5)}
        </Dato>
      </dl>
      {m.organos.length > 0 && (
        <section className="mb-4">
          <h3 className="mb-1 flex items-center gap-2 text-sm font-semibold">
            <MapPinned aria-hidden className="size-4" /> Órganos Especiales cercanos
          </h3>
          <ul className="flex flex-col gap-1">
            {m.organos.map((o) => {
              const t = TIPOS_ORGANO[o.tipoOrgano]
              return (
                <li key={o.idOrgano}>
                  <button
                    type="button"
                    onClick={ir(`/organo/${o.idOrgano}`)}
                    className="hover:bg-surface-2 group flex min-h-11 w-full items-center gap-3 rounded-md px-2 text-left transition"
                  >
                    <span
                      className="grid size-8 shrink-0 place-items-center rounded-full text-white"
                      style={{ background: t.color }}
                    >
                      <t.Glifo aria-hidden className="size-4" />
                    </span>
                    <span className="flex-1 text-sm font-medium">{o.nombre}</span>
                    <span className="text-text-muted text-xs tabular-nums">{o.distanciaM} m</span>
                    <ChevronRight
                      aria-hidden
                      className="text-text-muted size-4 transition group-hover:translate-x-0.5"
                    />
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      )}
      {hermanos.length > 0 && (
        <section className="mb-4">
          <h3 className="mb-1 flex items-center gap-2 text-sm font-semibold">
            <Building2 aria-hidden className="size-4" /> Otros módulos de {m.siglaFacultad}
          </h3>
          <ul className="flex flex-col gap-1">
            {hermanos.map((h) => (
              <li key={h.idModulo}>
                <button
                  type="button"
                  onClick={ir(`/modulo/${h.idModulo}`)}
                  className="hover:bg-surface-2 flex min-h-10 w-full items-center justify-between rounded-md px-2 text-left text-sm transition"
                >
                  {h.nombre}
                  <ChevronRight aria-hidden className="text-text-muted size-4" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <Button variant="glass" icon={Share2} onClick={compartir} className="w-full">
        Compartir
      </Button>
    </article>
  )
}
