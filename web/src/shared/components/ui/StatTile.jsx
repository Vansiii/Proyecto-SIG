import { animate, useMotionValue, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'

// es-BO (1.131,34): el mismo formato que las tablas.
const formato = (v, d) =>
  v.toLocaleString('es-BO', { minimumFractionDigits: d, maximumFractionDigits: d })

// M8: contador 0 → valor en 600 ms. Con movimiento reducido muestra el valor final.
export function useContador(valor, decimales = 0) {
  const reducido = useReducedMotion()
  const mv = useMotionValue(reducido ? valor : 0)
  const [texto, setTexto] = useState(() => formato(reducido ? valor : 0, decimales))

  useEffect(() => mv.on('change', (v) => setTexto(formato(v, decimales))), [mv, decimales])
  useEffect(() => {
    if (reducido) {
      mv.set(valor)
      return
    }
    const c = animate(mv, valor, { duration: 0.6, ease: 'easeOut' })
    return () => c.stop()
  }, [valor, reducido, mv])

  return texto
}

// `valor` de texto (p. ej. «Mediano») se muestra tal cual, sin contador.
export default function StatTile({ valor, etiqueta, unidad, icon: Icono, decimales = 0 }) {
  const numero = typeof valor === 'number'
  const contado = useContador(numero ? valor : 0, decimales)
  const texto = numero ? contado : valor
  return (
    <div className="border-border bg-surface shadow-1 flex items-center gap-3 rounded-lg border p-4">
      {Icono && (
        <span className="bg-azul-100 text-azul-800 grid size-11 place-items-center rounded-full">
          <Icono aria-hidden className="size-5" />
        </span>
      )}
      <div>
        <p className="text-[32px] leading-9 font-extrabold tabular-nums">
          <span aria-label={`${valor}${unidad ? ` ${unidad}` : ''}`}>{texto}</span>
          {unidad && <span className="text-text-muted ml-1 text-base font-semibold">{unidad}</span>}
        </p>
        <p className="text-text-muted text-sm">{etiqueta}</p>
      </div>
    </div>
  )
}
