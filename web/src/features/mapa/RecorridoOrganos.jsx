import { ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react'
import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import Badge from '@/shared/components/ui/Badge.jsx'
import Button from '@/shared/components/ui/Button.jsx'
import IconButton from '@/shared/components/ui/IconButton.jsx'
import { TIPOS_ORGANO } from '@/shared/config/tiposOrgano.js'
import { cx } from '@/shared/lib/cx.js'
import { estadoHorario } from '@/shared/lib/horario.js'
import { useMapa } from './useMapa.js'
import { useOrdenRecorrido } from './useOrdenRecorrido.js'
import { useOrgano } from './useOrganos.js'

const MS_POR_PARADA = 6000
const reducido = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// S2–S4: tarjeta del recorrido guiado. Con movimiento reducido no hay autoplay.
export default function RecorridoOrganos() {
  const { recorrido, setRecorrido } = useMapa()
  const orden = useOrdenRecorrido()
  const navigate = useNavigate()
  const parada = recorrido ? orden[recorrido.indice] : null
  const { data: ficha } = useOrgano(parada ? String(parada.idOrgano) : undefined)
  const indice = recorrido?.indice
  const pausado = recorrido?.pausado
  const activo = recorrido !== null
  const ultimo = orden.length - 1

  const ir = (i) => setRecorrido((r) => r && { ...r, indice: Math.min(Math.max(i, 0), ultimo) })
  const salir = () => setRecorrido(null)

  // S3: autoplay de 6 s por órgano; se detiene en el último.
  useEffect(() => {
    if (!activo || pausado || reducido()) return
    if (indice >= ultimo) return setRecorrido((r) => r && { ...r, pausado: true })
    const t = setTimeout(() => ir(indice + 1), MS_POR_PARADA)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activo, indice, pausado, ultimo])

  // S3/S4: ← → navegan y Esc sale, salvo mientras se escribe en un campo.
  useEffect(() => {
    if (!activo) return
    const alTeclear = (e) => {
      if (e.target.closest?.('input, textarea, select, [contenteditable]')) return
      if (e.key === 'ArrowRight') ir(indice + 1)
      else if (e.key === 'ArrowLeft') ir(indice - 1)
      else if (e.key === 'Escape') salir()
    }
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activo, indice])

  if (!recorrido || !parada) return null
  const { color, Glifo } = TIPOS_ORGANO[parada.tipoOrgano]
  const estado = ficha ? estadoHorario(ficha.horario) : null
  const alternarPausa = () => setRecorrido((r) => r && { ...r, pausado: !r.pausado })

  return (
    <section
      aria-label="Recorrido guiado"
      onMouseEnter={() => setRecorrido((r) => r && (r.pausado ? r : { ...r, pausado: true }))}
      className="glass border-border shadow-3 absolute right-4 bottom-28 left-4 z-[1250] mx-auto max-w-md rounded-xl border p-4 md:right-auto md:bottom-4 md:left-[392px] md:mx-0"
    >
      <div
        className="mb-3 flex gap-1"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={orden.length}
        aria-valuenow={indice + 1}
        aria-label="Progreso del recorrido"
      >
        {orden.map((o, i) => (
          <span
            key={o.idOrgano}
            className={cx('h-1.5 flex-1 rounded-full', i <= indice ? 'bg-primary' : 'bg-border')}
          />
        ))}
      </div>
      {/* aria-live: al cambiar de parada el lector anuncia el órgano */}
      <div aria-live="polite" className="flex items-start gap-3">
        <span
          className="grid size-10 shrink-0 place-items-center rounded-full text-white"
          style={{ background: color }}
        >
          <Glifo aria-hidden className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-text-muted text-xs">
            Parada {indice + 1} de {orden.length}
          </p>
          <h2 className="font-display truncate text-lg font-semibold">{parada.nombre}</h2>
          <p className="text-text-muted truncate text-sm">{ficha?.descripcion ?? ' '}</p>
          {estado && <Badge variant={estado} className="mt-1" />}
        </div>
        <IconButton icon={X} label="Salir del recorrido" onClick={salir} />
      </div>
      <div className="mt-3 flex items-center gap-2">
        <IconButton
          icon={ChevronLeft}
          label="Anterior"
          disabled={indice === 0}
          onClick={() => ir(indice - 1)}
        />
        <IconButton
          icon={pausado ? Play : Pause}
          label={pausado ? 'Reanudar recorrido' : 'Pausar recorrido'}
          disabled={reducido()}
          onClick={alternarPausa}
        />
        <IconButton
          icon={ChevronRight}
          label="Siguiente"
          disabled={indice === ultimo}
          onClick={() => ir(indice + 1)}
        />
        <Button
          size="sm"
          variant="secondary"
          className="ml-auto"
          onClick={() => {
            navigate(`/organo/${parada.idOrgano}`)
            salir()
          }}
          aria-label="Ver ficha"
        >
          Ficha
        </Button>
      </div>
    </section>
  )
}
