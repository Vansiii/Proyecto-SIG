export default function EmptyState({ title, children, action }) {
  return (
    <div className="flex flex-col items-center gap-2 p-8 text-center">
      <svg
        aria-hidden
        viewBox="0 0 96 64"
        className="text-azul-300 mb-2 w-24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <rect x="6" y="8" width="84" height="48" rx="8" />
        <path d="M6 28h30M36 8v48M60 8v20h30" />
        <circle cx="62" cy="42" r="6" className="stroke-rojo-500" />
      </svg>
      <h3 className="text-lg font-semibold">{title}</h3>
      {children && <p className="text-text-muted">{children}</p>}
      {action}
    </div>
  )
}
