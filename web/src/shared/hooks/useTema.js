import { useCallback, useSyncExternalStore } from 'react'
import { revelarDesde } from '@/shared/lib/revelado.js'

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
    revelarDesde(origen, aplicar)
  }, [])

  return { tema, alternar }
}
