import { cx } from '@/shared/lib/cx.js'
import Tooltip from './Tooltip.jsx'

export default function IconButton({ icon: Icono, label, glass = false, className, ...props }) {
  return (
    <Tooltip label={label}>
      <button
        type="button"
        aria-label={label}
        className={cx(
          'grid size-11 place-items-center rounded-full transition duration-150 enabled:active:scale-[0.92] [&>svg]:transition-transform enabled:hover:[&>svg]:scale-110',
          'disabled:cursor-not-allowed disabled:opacity-50',
          glass
            ? 'glass border-border shadow-2 enabled:hover:shadow-3 enabled:hover:border-text-muted/40 border'
            : 'enabled:hover:bg-surface-2',
          className,
        )}
        {...props}
      >
        <Icono aria-hidden className="size-5" strokeWidth={1.75} />
      </button>
    </Tooltip>
  )
}
