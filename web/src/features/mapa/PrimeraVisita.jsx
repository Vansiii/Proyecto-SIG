import { motion } from 'motion/react'
import { Sparkles } from 'lucide-react'
import { useState } from 'react'
import Button from '@/shared/components/ui/Button.jsx'
import { springs } from '@/shared/config/motion.js'

const CLAVE = 'sig_consejos_vistos'
const CONSEJOS = [
  'Toca un órgano en el mapa o en la lista para ver su ficha.',
  'Pide una ruta a pie desde tu ubicación por los senderos del campus.',
  'Pulsa Ctrl K para buscar y ejecutar acciones rápidas.',
]

// S6: tarjeta de 3 consejos; "No mostrar de nuevo" persiste en localStorage.
// Móvil: arriba, bajo el buscador y a la izquierda de los controles, para no tapar la hoja inferior (T-066 S3).
export default function PrimeraVisita() {
  const [visible, setVisible] = useState(() => !localStorage.getItem(CLAVE))
  if (!visible) return null
  return (
    <motion.section
      aria-label="Consejos de primera visita"
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ ...springs.suave, delay: 0.8 }}
      className="glass border-border shadow-3 absolute top-20 right-18 left-4 z-[1250] rounded-xl border p-4 md:top-auto md:right-4 md:bottom-4 md:left-auto md:max-w-xs"
    >
      <h2 className="font-display mb-3 flex items-center gap-2 text-lg font-semibold">
        <span className="relleno-primario grid size-7 place-items-center rounded-lg">
          <Sparkles aria-hidden className="size-4" />
        </span>
        Para empezar
      </h2>
      <ol className="text-text-muted mb-4 space-y-2 text-sm">
        {CONSEJOS.map((c, i) => (
          <li key={c} className="flex gap-2.5">
            <span
              aria-hidden
              className="bg-surface-2 text-text grid size-5 shrink-0 place-items-center rounded-full text-[11px] font-bold tabular-nums"
            >
              {i + 1}
            </span>
            {c}
          </li>
        ))}
      </ol>
      <div className="flex gap-2">
        <Button size="sm" onClick={() => setVisible(false)}>
          Entendido
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            localStorage.setItem(CLAVE, '1')
            setVisible(false)
          }}
          aria-label="Ocultar: No mostrar de nuevo"
        >
          Ocultar
        </Button>
      </div>
    </motion.section>
  )
}
