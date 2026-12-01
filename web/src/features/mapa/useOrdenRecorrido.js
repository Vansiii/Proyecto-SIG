import { useMemo } from 'react'
import { ordenarRecorrido } from './recorrido.js'
import { useCapas } from './useCapas.js'

export function useOrdenRecorrido() {
  const { data } = useCapas()
  return useMemo(
    () => (data ? ordenarRecorrido(data.organos.features, data.puntos.features) : []),
    [data],
  )
}
