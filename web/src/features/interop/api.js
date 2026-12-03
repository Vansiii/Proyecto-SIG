import { api, ApiError, token } from '@/shared/api/client.js'

const BASE = import.meta.env.VITE_API_URL ?? '/api'

// CU-12 S1: XMLHttpRequest porque fetch no informa el progreso de subida. `onProgreso(0..1)`.
export function analizarArchivo(archivo, { encoding, onProgreso } = {}) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', `${BASE}/interop/analizar`)
    const jwt = token.get()
    if (jwt) xhr.setRequestHeader('Authorization', `Bearer ${jwt}`)
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgreso?.(e.loaded / e.total)
    xhr.upload.onload = () => onProgreso?.(1)
    xhr.onerror = () =>
      reject(new ApiError({ codigo: 'RED', mensaje: 'Sin conexión con el servidor' }))
    xhr.onload = () => {
      let cuerpo = {}
      try {
        cuerpo = JSON.parse(xhr.responseText)
      } catch {
        /* respuesta sin JSON: se trata como error genérico */
      }
      if (xhr.status >= 200 && xhr.status < 300) return resolve(cuerpo)
      if (xhr.status === 401 && jwt) window.dispatchEvent(new Event('sesion-expirada'))
      reject(new ApiError({ status: xhr.status, ...cuerpo.error }))
    }
    const datos = new FormData()
    if (encoding) datos.append('encoding', encoding)
    datos.append('archivo', archivo)
    xhr.send(datos)
  })
}

export const importarCapas = (cuerpo) => api('/interop/importar', { method: 'POST', body: cuerpo })
export const publicarCapa = (id) =>
  api(`/capas-externas/${id}`, { method: 'PUT', body: { visiblePublico: true } })
export const obtenerGeojsonCapa = (id, signal) => api(`/capas-externas/${id}/geojson`, { signal })
