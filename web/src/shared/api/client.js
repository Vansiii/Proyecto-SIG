const BASE = import.meta.env.VITE_API_URL ?? '/api'
const CLAVE_TOKEN = 'sig_token'

export class ApiError extends Error {
  constructor({ status = 0, codigo = 'DESCONOCIDO', mensaje = 'Ocurrió un error', campos = {} }) {
    super(mensaje)
    this.status = status
    this.codigo = codigo
    this.mensaje = mensaje
    this.campos = campos
  }
}

export const token = {
  get: () => sessionStorage.getItem(CLAVE_TOKEN),
  set: (t) => sessionStorage.setItem(CLAVE_TOKEN, t),
  clear: () => sessionStorage.removeItem(CLAVE_TOKEN),
}

// `archivo` (File/Blob) se envía tal cual con su Content-Type (subida de fotos, sin multipart).
// `crudo` devuelve la Response tal cual (descargas); los errores se tratan igual.
export async function api(path, { method = 'GET', body, archivo, signal, crudo } = {}) {
  const jwt = token.get()
  let res
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      signal,
      headers: {
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...(archivo && { 'Content-Type': archivo.type }),
        ...(jwt && { Authorization: `Bearer ${jwt}` }),
      },
      body: archivo ?? (body !== undefined ? JSON.stringify(body) : undefined),
    })
  } catch (err) {
    if (err.name === 'AbortError') throw err
    throw new ApiError({ codigo: 'RED', mensaje: 'Sin conexión con el servidor' })
  }
  if (res.ok) return crudo ? res : res.status === 204 ? null : res.json()

  const { error } = await res.json().catch(() => ({}))
  // 401 con token enviado = sesión vencida; sin token es un login fallido y no debe expulsar a nadie.
  if (res.status === 401 && jwt) window.dispatchEvent(new Event('sesion-expirada'))
  throw new ApiError({ status: res.status, ...error })
}
