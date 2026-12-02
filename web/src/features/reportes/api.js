import { useQuery } from '@tanstack/react-query'
import { api } from '@/shared/api/client.js'

export const obtenerInfraestructura = (signal) => api('/reportes/infraestructura', { signal })

export const useInfraestructura = () =>
  useQuery({
    queryKey: ['reporte-infraestructura'],
    queryFn: ({ signal }) => obtenerInfraestructura(signal),
  })
