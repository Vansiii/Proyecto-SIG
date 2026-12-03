import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  actualizarCapaExterna,
  eliminarCapaExterna,
  geojsonCapaExterna,
  listarCapasExternas,
} from './api.js'

const CLAVE = ['capas-externas']

export const useCapasExternas = () =>
  useQuery({ queryKey: [...CLAVE, 'lista'], queryFn: ({ signal }) => listarCapasExternas(signal) })

// `bbox` = null → capa completa; con bbox se piden solo los elementos de esa vista (T-072 S5).
export const useGeojsonCapa = (id, { activa, bbox = null }) =>
  useQuery({
    queryKey: [...CLAVE, 'geojson', id, bbox],
    queryFn: ({ signal }) => geojsonCapaExterna(id, bbox, signal),
    enabled: activa,
    placeholderData: keepPreviousData,
    staleTime: 5 * 60_000,
  })

// Editar o borrar refresca la lista y descarta los GeoJSON cargados.
const useCambio = (fn) => {
  const cliente = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: () => cliente.invalidateQueries({ queryKey: CLAVE }),
  })
}
export const useActualizarCapa = () =>
  useCambio(({ id, cambios }) => actualizarCapaExterna(id, cambios))
export const useEliminarCapa = () => useCambio((id) => eliminarCapaExterna(id))
export const invalidarCapasExternas = (cliente) => cliente.invalidateQueries({ queryKey: CLAVE })
