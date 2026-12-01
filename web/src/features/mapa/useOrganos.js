import { useQuery } from '@tanstack/react-query'
import { buscarOrganos, obtenerOrgano } from './api.js'

// q vacío y sin tipo = los 6 órganos (alimenta el A1 del buscador y la paleta ⌘K).
export const useBuscar = (q = '', tipo = null) =>
  useQuery({
    queryKey: ['buscar', q, tipo],
    queryFn: ({ signal }) => buscarOrganos(q, tipo, signal),
    placeholderData: (previo) => previo,
  })

export const useOrgano = (id) =>
  useQuery({
    queryKey: ['organo', id],
    queryFn: ({ signal }) => obtenerOrgano(id, signal),
    enabled: !!id,
    retry: (n, e) => e.status !== 404 && n < 1,
  })
