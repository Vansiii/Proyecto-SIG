import { api } from '@/shared/api/client.js'

export const obtenerRuta = ({ origen, destino }, signal) =>
  api(`/rutas?origen=${origen.lng},${origen.lat}&destino=${destino}`, { signal })

export const obtenerEntradas = (signal) => api('/rutas/entradas', { signal })
