import { api } from '@/shared/api/client.js'

export const obtenerCapas = (signal) => api('/capas', { signal })

export const buscarOrganos = (q, tipo, signal) => {
  const params = new URLSearchParams()
  if (q) params.set('q', q)
  if (tipo) params.set('tipo', tipo)
  return api(`/organos/buscar?${params}`, { signal })
}

export const obtenerOrgano = (id, signal) => api(`/organos/${id}`, { signal })
