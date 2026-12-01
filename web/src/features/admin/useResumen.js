import { useQuery } from '@tanstack/react-query'
import { obtenerResumen } from './api.js'

export const useResumen = () =>
  useQuery({ queryKey: ['admin-resumen'], queryFn: ({ signal }) => obtenerResumen(signal) })
