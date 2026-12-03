import {
  ArrowUpRight,
  CornerUpLeft,
  CornerUpRight,
  Flag,
  Footprints,
  MoveUp,
  Undo2,
} from 'lucide-react'
import { formatearDistancia } from './ruta.js'

const ICONOS = {
  inicio: Footprints,
  izquierda: CornerUpLeft,
  derecha: CornerUpRight,
  'ligero-izquierda': MoveUp,
  'ligero-derecha': ArrowUpRight,
  llegada: Flag,
}

// S4: indicaciones paso a paso. Al tocar un paso la cámara va a ese tramo (`onElegir`).
export default function ListaPasos({ pasos, activo, onElegir }) {
  return (
    <ol aria-label="Indicaciones" className="flex flex-col gap-1">
      {pasos.map((p) => {
        const Icono = ICONOS[p.giro] ?? Undo2
        return (
          <li key={p.indice}>
            <button
              type="button"
              aria-current={activo === p.indice ? 'step' : undefined}
              onClick={() => onElegir(p)}
              className="hover:bg-surface-2 aria-[current=step]:bg-azul-100 aria-[current=step]:text-azul-900 flex min-h-11 w-full items-center gap-3 rounded-md px-2 py-1.5 text-left"
            >
              <Icono aria-hidden className="text-azul-700 size-5 shrink-0" />
              <span className="flex-1 text-sm">{p.texto}</span>
              {p.distanciaM > 0 && (
                <span className="text-text-muted text-xs tabular-nums">
                  {formatearDistancia(p.distanciaM)}
                </span>
              )}
            </button>
          </li>
        )
      })}
    </ol>
  )
}
