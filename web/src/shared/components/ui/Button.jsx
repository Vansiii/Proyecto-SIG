import { cx } from '@/shared/lib/cx.js'
import Spinner from './Spinner.jsx'

const VARIANTES = {
  primary: 'bg-primary text-on-primary hover:bg-primary-hover',
  secondary: 'bg-secondary text-on-secondary hover:opacity-90',
  ghost: 'bg-transparent text-text hover:bg-surface-2',
  glass: 'glass border border-border text-text hover:bg-surface-2',
  danger: 'bg-error text-white hover:opacity-90',
}
const TAMANOS = { sm: 'min-h-9 px-3 text-sm', md: 'min-h-11 px-4', lg: 'min-h-13 px-6 text-lg' }

export default function Button({
  variant = 'primary',
  size = 'md',
  icon: Icono,
  iconRight = false,
  loading = false,
  disabled,
  className,
  children,
  type = 'button',
  ...props
}) {
  const icono = Icono && <Icono aria-hidden className="size-5" strokeWidth={1.75} />
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-md font-semibold transition',
        'enabled:hover:shadow-2 duration-100 active:scale-[0.97] enabled:hover:-translate-y-px',
        'disabled:cursor-not-allowed disabled:opacity-50',
        VARIANTES[variant],
        TAMANOS[size],
        className,
      )}
      {...props}
    >
      {loading ? <Spinner /> : !iconRight && icono}
      {children}
      {!loading && iconRight && icono}
    </button>
  )
}
