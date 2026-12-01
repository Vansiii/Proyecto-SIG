import { api } from '@/shared/api/client.js'

export const obtenerResumen = (signal) => api('/admin/resumen', { signal })

export const listarOrganos = (signal) => api('/organos?todos=1', { signal })
export const crearOrgano = (datos) => api('/organos', { method: 'POST', body: datos })
export const actualizarOrgano = (id, datos) => api(`/organos/${id}`, { method: 'PUT', body: datos })
export const darDeBajaOrgano = (id) => api(`/organos/${id}`, { method: 'DELETE' })

export const subirFotoOrgano = (id, archivo) =>
  api(`/organos/${id}/foto`, { method: 'POST', archivo })
