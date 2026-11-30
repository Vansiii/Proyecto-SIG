import { CircleX } from 'lucide-react'
import { useId } from 'react'
import { cx } from '@/shared/lib/cx.js'

// Label arriba, ayuda debajo, error con ícono y texto. text-base evita el zoom de iOS.
export default function Field({ label, help, error, className, ...props }) {
  const id = useId()
  const descr = [help && `${id}-h`, error && `${id}-e`].filter(Boolean).join(' ') || undefined
  return (
    <div className={cx('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={!!error || undefined}
        aria-describedby={descr}
        className={cx(
          'bg-surface text-text placeholder:text-text-muted min-h-11 rounded-md border px-3 text-base',
          'disabled:cursor-not-allowed disabled:opacity-50',
          error ? 'border-error' : 'border-border',
        )}
        {...props}
      />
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
