import { cx } from '@/shared/lib/cx.js'

export default function Card({
  as: Tag = 'div',
  interactive = false,
  selected = false,
  className,
  ...props
}) {
  return (
    <Tag
      className={cx(
        'border-border bg-surface shadow-1 rounded-lg border p-4',
        interactive &&
          'hover:shadow-2 cursor-pointer transition duration-150 hover:-translate-y-px',
        selected && 'shadow-glow',
        className,
      )}
      {...props}
    />
  )
}
