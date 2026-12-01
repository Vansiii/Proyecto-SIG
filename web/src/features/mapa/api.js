import { api } from '@/shared/api/client.js'

export const obtenerCapas = (signal) => api('/capas', { signal })
