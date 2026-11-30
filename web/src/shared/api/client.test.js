import { api, ApiError, token } from './client.js'

const respuesta = (status, cuerpo) => ({ ok: status < 400, status, json: async () => cuerpo })

beforeEach(() => sessionStorage.clear())
afterEach(() => vi.unstubAllGlobals())

describe('api', () => {
  it('devuelve el JSON en éxito y adjunta el token', async () => {
    token.set('abc')
    const fetchMock = vi.fn().mockResolvedValue(respuesta(200, { ok: 1 }))
    vi.stubGlobal('fetch', fetchMock)
    expect(await api('/capas')).toEqual({ ok: 1 })
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe('Bearer abc')
  })

  it('204 devuelve null', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respuesta(204)))
    expect(await api('/organos/1', { method: 'DELETE' })).toBeNull()
  })

  it('4xx lanza ApiError con el formato del servidor', async () => {
    const error = { codigo: 'NOMBRE_DUPLICADO', mensaje: 'Ya existe', campos: { nombre: 'x' } }
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respuesta(409, { error })))
    await expect(api('/organos', { method: 'POST', body: {} })).rejects.toMatchObject({
      status: 409,
      codigo: 'NOMBRE_DUPLICADO',
      campos: { nombre: 'x' },
    })
  })

  it('error de red → ApiError RED', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('fail')))
    const err = await api('/capas').catch((e) => e)
    expect(err).toBeInstanceOf(ApiError)
    expect(err.codigo).toBe('RED')
  })

  it('401 con token emite sesion-expirada; sin token no', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respuesta(401, {})))
    const oyente = vi.fn()
    window.addEventListener('sesion-expirada', oyente)
    await api('/auth/login').catch(() => {})
    expect(oyente).not.toHaveBeenCalled()
    token.set('vencido')
    await api('/organos').catch(() => {})
    expect(oyente).toHaveBeenCalledTimes(1)
    window.removeEventListener('sesion-expirada', oyente)
  })
})
