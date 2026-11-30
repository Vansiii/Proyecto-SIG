// M1/M15: revelado circular desde un elemento con View Transitions.
// Sin soporte o con movimiento reducido, ejecuta el cambio directo.
export function revelarDesde(origen, cambio, duracion = 500) {
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!document.startViewTransition || reducido) return cambio()
  const r = origen?.getBoundingClientRect?.()
  const x = r ? r.left + r.width / 2 : innerWidth / 2
  const y = r ? r.top + r.height / 2 : innerHeight / 2
  const radio = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  document
    .startViewTransition(cambio)
    .ready.then(() =>
      document.documentElement.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radio}px at ${x}px ${y}px)`] },
        { duration: duracion, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' },
      ),
    )
}
