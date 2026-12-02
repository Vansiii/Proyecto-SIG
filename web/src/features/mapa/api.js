import { api } from '@/shared/api/client.js'

export const obtenerCapas = (signal) => api('/capas', { signal })

export const buscarOrganos = (q, tipo, signal) => {
  const params = new URLSearchParams()
  if (q) params.set('q', q)
  if (tipo) params.set('tipo', tipo)
  return api(`/organos/buscar?${params}`, { signal })
}

export const obtenerOrgano = (id, signal) => api(`/organos/${id}`, { signal })

// CU-08 A1: sin rumbo (sin brújula) la API devuelve el más cercano en cualquier dirección.
export const organoEnDireccion = ({ lat, lng }, rumbo) => {
  const params = new URLSearchParams({ lat, lng })
  if (rumbo !== null) params.set('rumbo', rumbo.toFixed(1))
  return api(`/organos/cercano?${params}`)
}
