import { CircleX } from 'lucide-react'
import { useId } from 'react'
import { cx } from '@/shared/lib/cx.js'

// Label arriba, ayuda debajo, error con ícono y texto. text-base evita el zoom de iOS.
// `icono`: ícono decorativo al inicio del campo. `accion`: botón dentro del campo, al final (p. ej. ver la clave).
export default function Field({ label, help, error, className, icono: Icono, accion, ...props }) {
  const id = useId()
  const descr = [help && `${id}-h`, error && `${id}-e`].filter(Boolean).join(' ') || undefined
  return (
    <div className={cx('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <div className="relative">
        {Icono && (
          <Icono
            aria-hidden
            strokeWidth={1.75}
            className="text-text-muted pointer-events-none absolute top-1/2 left-3 size-[18px] -translate-y-1/2"
          />
        )}
        <input
          id={id}
          aria-invalid={!!error || undefined}
          aria-describedby={descr}
          className={cx(
            'bg-surface text-text placeholder:text-text-muted min-h-12 w-full rounded-md border px-3 text-base transition-colors',
            'hover:border-text-muted/60 focus:border-primary disabled:cursor-not-allowed disabled:opacity-50',
            error ? 'border-error' : 'border-border',
            Icono && 'pl-10',
            accion && 'pr-12',
          )}
          {...props}
        />
        {accion && (
          <div className="absolute inset-y-0 right-1 grid place-items-center">{accion}</div>
        )}
      </div>
      {help && (
        <p id={`${id}-h`} className="text-text-muted text-sm">
          {help}
        </p>
      )}
      {error && (
        <p id={`${id}-e`} className="text-error flex items-center gap-1.5 text-sm">
          <CircleX aria-hidden className="size-4" /> {error}
        </p>
      )}
    </div>
  )
}
