import { useQuery } from '@tanstack/react-query'
import { api } from '@/shared/api/client.js'

// Módulos del campus y su límite. Cambian casi nunca: se cachean 10 minutos.
export const useCampus = () =>
  useQuery({
    queryKey: ['campus'],
    queryFn: ({ signal }) => api('/campus', { signal }),
    staleTime: 10 * 60_000,
  })
