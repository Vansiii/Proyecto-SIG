import { errorCorreo, errorTelefono, normalizarTelefono } from './validadores.js'

describe('validadores', () => {
  it.each([
    ['72140120', '72140120'],
    ['+591 72140120', '72140120'],
    ['591-3365533', '3365533'],
    ['336 5533', '3365533'],
  ])('teléfono válido %s', (entrada, esperado) => {
    expect(normalizarTelefono(entrada)).toBe(esperado)
    expect(errorTelefono(entrada)).toBeNull()
  })

  it.each(['123456', '123456789', 'abcdefgh', '+54 1155551234', ''])('teléfono inválido %j', (t) =>
    expect(errorTelefono(t)).toMatch(/Teléfono/),
  )

  it('correo', () => {
    expect(errorCorreo('ceu@uagrm.edu.bo')).toBeNull()
    for (const c of ['sin-arroba', 'a@b', 'a b@c.com', ''])
      expect(errorCorreo(c)).toBe('Correo no válido')
  })
})
