import { api } from '@/shared/api/client.js'

// CU-11: cada escritura de sendero reconstruye la topología en el servidor y devuelve `advertencias`.
export const obtenerSenderos = (signal) => api('/senderos', { signal })
export const obtenerSalud = (signal) => api('/senderos/salud', { signal })
export const obtenerPuntos = (signal) => api('/puntos', { signal })

const escribir = (recurso) => (id, cuerpo) =>
  api(id ? `/${recurso}/${id}` : `/${recurso}`, { method: id ? 'PUT' : 'POST', body: cuerpo })
export const guardarSendero = escribir('senderos')
export const guardarPunto = escribir('puntos')
export const borrar = (recurso, id) => api(`/${recurso}/${id}`, { method: 'DELETE' })
