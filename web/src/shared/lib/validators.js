import { interpretarHorario } from './horario.js'

// Mismas reglas que api/src/lib/validadores.js (CU-04 paso 5). Devuelven un mensaje o null.

export const normalizarTelefono = (t) => {
  const digitos = String(t)
    .replace(/[\s-]/g, '')
    .replace(/^\+?591/, '')
  return /^\d{7,8}$/.test(digitos) ? digitos : null
}

export const errorTelefono = (t) =>
  normalizarTelefono(t) ? null : 'Teléfono de 7 u 8 dígitos (ej. 72140120 o +591 72140120)'

export const errorCorreo = (c) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c) && c.length <= 120 ? null : 'Correo no válido'

// El horario es texto libre; si no se puede interpretar se avisa (no se bloquea el guardado).
export const avisoHorario = (h) =>
  interpretarHorario(h)
    ? null
    : 'No se podrá mostrar «Abierto ahora». Usa el formato Lun-Vie 08:00-12:00 y 14:00-18:00.'

export const FOTO_MAX_BYTES = 3 * 1024 * 1024
export const FOTO_TIPOS = ['image/jpeg', 'image/png', 'image/webp']
export const errorFoto = (archivo) =>
  !FOTO_TIPOS.includes(archivo.type)
    ? 'Usa una imagen JPG, PNG o WebP'
    : archivo.size > FOTO_MAX_BYTES
      ? 'La imagen no puede superar 3 MB'
      : null
