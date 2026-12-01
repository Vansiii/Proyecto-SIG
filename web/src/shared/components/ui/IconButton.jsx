import { cx } from '@/shared/lib/cx.js'
import Tooltip from './Tooltip.jsx'

export default function IconButton({ icon: Icono, label, glass = false, className, ...props }) {
  return (
    <Tooltip label={label}>
      <button
        type="button"
        aria-label={label}
        className={cx(
          'grid size-11 place-items-center rounded-full transition duration-100 active:scale-[0.97]',
          'disabled:cursor-not-allowed disabled:opacity-50',
          glass ? 'glass border-border shadow-2 border' : 'hover:bg-surface-2',
          className,
        )}
        {...props}
      >
        <Icono aria-hidden className="size-5" strokeWidth={1.75} />
      </button>
    </Tooltip>
  )
}
