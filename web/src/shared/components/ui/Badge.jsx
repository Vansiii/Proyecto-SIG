import { cx } from '@/shared/lib/cx.js'

const VARIANTES = {
  abierto: 'bg-exito/15 text-exito-fg',
  cerrado: 'bg-surface-2 text-text-muted',
  pronto: 'bg-aviso/15 text-aviso-fg',
  nuevo: 'bg-oro-400/25 text-text',
}
const ETIQUETAS = {
  abierto: 'Abierto ahora',
  cerrado: 'Cerrado',
  pronto: 'Pronto cierra',
  nuevo: 'Nuevo',
}

// El estado nunca va solo en color: siempre hay texto (y punto para "abierto").
export default function Badge({ variant = 'cerrado', children, className }) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium',
        VARIANTES[variant],
        className,
      )}
    >
      {variant === 'abierto' && (
        <span aria-hidden className="size-1.5 animate-pulse rounded-full bg-current" />
      )}
      {children ?? ETIQUETAS[variant]}
    </span>
  )
}
