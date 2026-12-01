import { api } from '@/shared/api/client.js'

export const obtenerGeometria = (id, signal) => api(`/organos/${id}/geometria`, { signal })
export const guardarGeometria = (id, cuerpo) =>
  api(`/organos/${id}/geometria`, { method: 'PUT', body: cuerpo })

export const clasificarAmbiente = (id, datos) =>
  api(`/ambientes/${id}`, { method: 'PUT', body: datos })
