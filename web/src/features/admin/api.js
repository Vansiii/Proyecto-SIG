import { api } from '@/shared/api/client.js'

export const obtenerResumen = (signal) => api('/admin/resumen', { signal })
