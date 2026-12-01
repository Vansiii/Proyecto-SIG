import { useQuery } from '@tanstack/react-query'
import { obtenerCapas } from './api.js'

export const useCapas = () =>
  useQuery({ queryKey: ['capas'], queryFn: ({ signal }) => obtenerCapas(signal) })
