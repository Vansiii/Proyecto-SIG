import { api } from '@/shared/api/client.js'

// Sin sesión la API devuelve solo las publicadas; con sesión (admin), todas.
export const listarCapasExternas = (signal) => api('/capas-externas', { signal })

export const geojsonCapaExterna = (id, bbox, signal) =>
  api(`/capas-externas/${id}/geojson${bbox ? `?bbox=${bbox.join(',')}` : ''}`, { signal })

export const actualizarCapaExterna = (id, cambios) =>
  api(`/capas-externas/${id}`, { method: 'PUT', body: cambios })

export const eliminarCapaExterna = (id) => api(`/capas-externas/${id}`, { method: 'DELETE' })
