import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  actualizarOrgano,
  crearOrgano,
  darDeBajaOrgano,
  listarOrganos,
  subirFotoOrgano,
} from './api.js'

export const useOrganosAdmin = () =>
  useQuery({ queryKey: ['organos'], queryFn: ({ signal }) => listarOrganos(signal) })

// CU-02 paso 7: tras escribir se actualizan la lista, la capa del mapa, la búsqueda y el tablero.
function useEscritura(fn) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: () =>
      Promise.all(
        ['organos', 'capas', 'buscar', 'organo', 'admin-resumen'].map((k) =>
          qc.invalidateQueries({ queryKey: [k] }),
        ),
      ),
  })
}

export const useGuardarOrgano = () =>
  useEscritura(({ id, datos }) => (id ? actualizarOrgano(id, datos) : crearOrgano(datos)))

export const useDarDeBaja = () => useEscritura(darDeBajaOrgano)

export const useSubirFoto = () => useEscritura(({ id, archivo }) => subirFotoOrgano(id, archivo))
