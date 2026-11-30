import { useCallback, useSyncExternalStore } from 'react'

const CLAVE = 'sig_tema'
const raiz = () => document.documentElement

// Única fuente de verdad: la clase `dark` en <html>. Llamar antes de renderizar (sin parpadeo).
// La parte pública abre en oscuro (D16); el admin pasará 'claro'.
export function iniciarTema(porDefecto = 'oscuro') {
  const tema = localStorage.getItem(CLAVE) ?? porDefecto
  raiz().classList.toggle('dark', tema === 'oscuro')
}

const suscribir = (cb) => {
  const obs = new MutationObserver(cb)
  obs.observe(raiz(), { attributes: true, attributeFilter: ['class'] })
  return () => obs.disconnect()
}
const leer = () => (raiz().classList.contains('dark') ? 'oscuro' : 'claro')

export function useTema() {
  const tema = useSyncExternalStore(suscribir, leer)

  // M15: revelado circular con View Transitions; sin soporte o con movimiento reducido, cambio directo.
  const alternar = useCallback((origen) => {
    const siguiente = leer() === 'oscuro' ? 'claro' : 'oscuro'
    const aplicar = () => {
      localStorage.setItem(CLAVE, siguiente)
      raiz().classList.toggle('dark', siguiente === 'oscuro')
    }
    const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!document.startViewTransition || reducido) return aplicar()
    const r = origen?.getBoundingClientRect?.()
    const x = r ? r.left + r.width / 2 : innerWidth / 2
    const y = r ? r.top + r.height / 2 : innerHeight / 2
    const radio = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    document
      .startViewTransition(aplicar)
      .ready.then(() =>
        raiz().animate(
          { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radio}px at ${x}px ${y}px)`] },
          { duration: 500, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' },
        ),
      )
  }, [])

  return { tema, alternar }
}
