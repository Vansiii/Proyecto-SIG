import { useSyncExternalStore } from 'react'

export function useMediaQuery(consulta) {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(consulta)
      m.addEventListener('change', cb)
      return () => m.removeEventListener('change', cb)
    },
    () => window.matchMedia(consulta).matches,
  )
}
