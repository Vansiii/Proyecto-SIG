import { useQuery } from '@tanstack/react-query'
import { obtenerEntradas, obtenerRuta } from './api.js'

// 404 (sin camino, órgano inexistente) y 422 son respuestas definitivas: no se reintentan.
export const useRuta = (origen, destino) =>
  useQuery({
    queryKey: ['ruta', origen?.lng, origen?.lat, destino],
    queryFn: ({ signal }) => obtenerRuta({ origen, destino }, signal),
    enabled: !!origen && !!destino,
    retry: (n, e) => !(e.status >= 400 && e.status < 500) && n < 1,
    staleTime: 60_000,
  })

export const useEntradas = () =>
  useQuery({ queryKey: ['entradas'], queryFn: ({ signal }) => obtenerEntradas(signal) })
