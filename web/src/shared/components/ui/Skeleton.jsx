import { cx } from '@/shared/lib/cx.js'

// M12: darle la misma forma que el contenido final con className.
export default function Skeleton({ className }) {
  return (
    <div
      aria-hidden
      className={cx(
        'animate-shimmer rounded-md bg-[length:200%_100%]',
        'bg-[linear-gradient(90deg,var(--color-surface-2)_25%,var(--color-border)_50%,var(--color-surface-2)_75%)]',
        className,
      )}
    />
  )
}
