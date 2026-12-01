// Mismas reglas que web/src/shared/lib/validators.js (CU-04 paso 5). Devuelven un mensaje o null.

// Teléfono boliviano: 7 u 8 dígitos, con +591 / 591 opcional y espacios o guiones.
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
