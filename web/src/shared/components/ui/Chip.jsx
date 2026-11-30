import { cx } from '@/shared/lib/cx.js'

// FilterChip: relleno cuando está activo, borde cuando no. `color` es el de la categoría.
export default function Chip({
  selected = false,
  color,
  icon: Icono,
  count,
  children,
  className,
  ...props
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      style={selected && color ? { backgroundColor: color, borderColor: color } : undefined}
      className={cx(
        'inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-sm font-medium transition duration-150',
        selected
          ? 'bg-secondary text-on-secondary border-transparent'
          : 'border-border text-text hover:bg-surface-2',
        selected && color && 'text-white',
        className,
      )}
      {...props}
    >
      {Icono && <Icono aria-hidden className="size-4" strokeWidth={1.75} />}
      {children}
      {count !== undefined && <span className="tabular-nums opacity-80">{count}</span>}
    </button>
  )
}
