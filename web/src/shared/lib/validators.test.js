import {
  avisoHorario,
  errorCorreo,
  errorFoto,
  errorTelefono,
  normalizarTelefono,
} from './validators.js'

describe('validators (espejo de la API)', () => {
  it('teléfono: 7–8 dígitos con +591 opcional', () => {
    expect(normalizarTelefono('+591 72140120')).toBe('72140120')
    expect(errorTelefono('3365533')).toBeNull()
    expect(errorTelefono('12345')).toMatch(/Teléfono/)
  })

  it('correo', () => {
    expect(errorCorreo('a@uagrm.edu.bo')).toBeNull()
    expect(errorCorreo('a@b')).toBe('Correo no válido')
  })

  it('horario: avisa, no bloquea, si no se puede interpretar', () => {
    expect(avisoHorario('Lun-Vie 08:00-15:00')).toBeNull()
    expect(avisoHorario('Mañana 07:30-12:10; tarde 13:45-18:30')).toMatch(/Abierto ahora/)
  })

  it('foto: tipo y 3 MB', () => {
    expect(errorFoto({ type: 'image/png', size: 100 })).toBeNull()
    expect(errorFoto({ type: 'image/gif', size: 100 })).toMatch(/JPG/)
    expect(errorFoto({ type: 'image/webp', size: 3 * 1024 * 1024 + 1 })).toMatch(/3 MB/)
  })
})
