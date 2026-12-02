import { act, renderHook } from '@testing-library/react'
import {
  girarHacia,
  obtenerPosicion,
  pedirPermisoBrujula,
  promedioCircular,
  rumbo,
  useDeviceOrientation,
} from './dispositivo.js'

describe('rumbo() (S3)', () => {
  it('iOS: webkitCompassHeading tal cual', () => {
    expect(rumbo({ webkitCompassHeading: 42, alpha: 10, absolute: false })).toBe(42)
  })
  it('Android absoluto: 360 − alpha', () => {
    expect(rumbo({ alpha: 90, absolute: true })).toBe(270)
    expect(rumbo({ alpha: 0, absolute: true })).toBe(0)
  })
  it('alpha relativo o sin datos: null (sin brújula fiable)', () => {
    expect(rumbo({ alpha: 90, absolute: false })).toBeNull()
    expect(rumbo({ alpha: null, absolute: true })).toBeNull()
  })
})

describe('promedioCircular()', () => {
  it('350° y 10° → 0° (no 180°)', () => {
    expect(Math.min(promedioCircular([350, 10]), 360 - promedioCircular([350, 10]))).toBeCloseTo(
      0,
      6,
    )
  })
  it('ángulos cercanos → su media', () => {
    expect(promedioCircular([80, 90, 100])).toBeCloseTo(90, 6)
  })
  it('vacío → null', () => {
    expect(promedioCircular([])).toBeNull()
  })
})

describe('girarHacia()', () => {
  it('toma el camino corto y no se reinicia en 360°', () => {
    expect(girarHacia(null, 359)).toBe(359)
    expect(girarHacia(359, 1)).toBe(361)
    expect(girarHacia(361, 359.5)).toBe(359.5)
    expect(girarHacia(10, 200)).toBe(-160)
  })
})

describe('pedirPermisoBrujula()', () => {
  afterEach(() => vi.unstubAllGlobals())
  it('iOS: pide permiso y respeta la respuesta', async () => {
    const requestPermission = vi.fn().mockResolvedValue('denied')
    vi.stubGlobal('DeviceOrientationEvent', { requestPermission })
    expect(await pedirPermisoBrujula()).toBe(false)
    expect(requestPermission).toHaveBeenCalledOnce()
  })
  it('iOS: si lanza (fuera del gesto) → false', async () => {
    vi.stubGlobal('DeviceOrientationEvent', { requestPermission: vi.fn().mockRejectedValue(1) })
    expect(await pedirPermisoBrujula()).toBe(false)
  })
  it('sin la API → false', async () => {
    vi.stubGlobal('DeviceOrientationEvent', undefined)
    expect(await pedirPermisoBrujula()).toBe(false)
  })
})

describe('obtenerPosicion()', () => {
  afterEach(() => vi.unstubAllGlobals())
  const conGps = (getCurrentPosition) =>
    vi.stubGlobal('navigator', { ...navigator, geolocation: { getCurrentPosition } })

  it('resuelve lat, lng y precisión', async () => {
    conGps((ok) => ok({ coords: { latitude: -17.77, longitude: -63.19, accuracy: 12 } }))
    await expect(obtenerPosicion()).resolves.toEqual({ lat: -17.77, lng: -63.19, precisionM: 12 })
  })
  it('código 1 → PERMISO_DENEGADO (CU-08 A2); otro → NO_DISPONIBLE', async () => {
    conGps((_, mal) => mal({ code: 1 }))
    await expect(obtenerPosicion()).rejects.toThrow('PERMISO_DENEGADO')
    conGps((_, mal) => mal({ code: 3 }))
    await expect(obtenerPosicion()).rejects.toThrow('NO_DISPONIBLE')
  })
})

describe('useDeviceOrientation()', () => {
  const girar = (e) =>
    act(() => window.dispatchEvent(Object.assign(new Event('deviceorientation'), e)))

  it('promedia las últimas lecturas y deja de escuchar al desactivarse', () => {
    const { result, rerender } = renderHook(({ activo }) => useDeviceOrientation(activo), {
      initialProps: { activo: true },
    })
    expect(result.current).toBeNull()
    girar({ webkitCompassHeading: 350 })
    girar({ webkitCompassHeading: 10 })
    expect(Math.min(result.current, 360 - result.current)).toBeCloseTo(0, 6)
    rerender({ activo: false })
    expect(result.current).toBeNull()
    girar({ webkitCompassHeading: 90 })
    expect(result.current).toBeNull()
  })

  it('promedia solo las últimas 5 lecturas (sigue el giro)', () => {
    const { result } = renderHook(() => useDeviceOrientation(true))
    for (const r of [90, 90, 90, 90, 90, 0, 0, 0, 0, 0]) girar({ webkitCompassHeading: r })
    expect(result.current).toBeCloseTo(0, 6)
  })

  it('ignora lecturas sin brújula fiable', () => {
    const { result } = renderHook(() => useDeviceOrientation(true))
    girar({ alpha: 30, absolute: false })
    expect(result.current).toBeNull()
  })
})
