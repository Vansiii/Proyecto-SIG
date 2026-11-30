import { useState } from 'react'
import Button from '@/shared/components/ui/Button.jsx'

const CLAVE = 'sig_consejos_vistos'
const CONSEJOS = [
  'Toca un órgano en el mapa o en la lista para ver su ficha.',
  'Pide una ruta a pie desde tu ubicación por los senderos del campus.',
  'Pulsa Ctrl K para buscar y ejecutar acciones rápidas.',
]

// S6: tarjeta de 3 consejos; "No mostrar de nuevo" persiste en localStorage.
export default function PrimeraVisita() {
  const [visible, setVisible] = useState(() => !localStorage.getItem(CLAVE))
  if (!visible) return null
  return (
    <section
      aria-label="Consejos de primera visita"
      className="glass border-border shadow-3 absolute right-4 bottom-28 z-[1250] max-w-xs rounded-xl border p-4 md:bottom-4"
    >
      <h2 className="font-display mb-2 text-lg font-semibold">Para empezar</h2>
      <ol className="text-text-muted mb-3 list-decimal space-y-1 pl-5 text-sm">
        {CONSEJOS.map((c) => (
          <li key={c}>{c}</li>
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
        >
          No mostrar de nuevo
        </Button>
      </div>
    </section>
  )
}
