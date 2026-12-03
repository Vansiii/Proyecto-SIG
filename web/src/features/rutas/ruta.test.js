import { describe, expect, it } from 'vitest'
import { formatearDistancia, leerDesde, puntoEn, textoListo, urlRuta } from './ruta.js'

describe('URL compartible (S4)', () => {
  it('lee desde=lng,lat y rechaza lo demás', () => {
    expect(leerDesde('-63.19,-17.77')).toEqual({ lng: -63.19, lat: -17.77 })
    for (const malo of [null, '', 'a,b', '1,2,3', '-63.19', '200,0', '0,95'])
      expect(leerDesde(malo)).toBeNull()
  })

  it('arma /ruta?hasta=&desde= con 6 decimales', () => {
    expect(urlRuta(3)).toBe('/ruta?hasta=3')
    expect(urlRuta(3, { lng: -63.19, lat: -17.77 })).toBe(
      '/ruta?hasta=3&desde=-63.190000,-17.770000',
    )
  })
})

describe('textos', () => {
  it('distancia en m y km', () => {
    expect(formatearDistancia(84.6)).toBe('85 m')
    expect(formatearDistancia(1234)).toBe('1,2 km')
  })
  it('anuncio aria-live', () => {
    expect(textoListo(161.4, 2)).toBe('Ruta lista: 161 metros, 2 minutos')
    expect(textoListo(40, 1)).toBe('Ruta lista: 40 metros, 1 minuto')
  })
})

describe('puntoEn (punto que recorre la ruta, M7)', () => {
  const l = [
    [0, 0],
    [0, 1],
    [1, 1],
  ] // lat 0 → cos ≈ 1: dos tramos de largo 1
  it('0 y 1 son los extremos', () => {
    expect(puntoEn(l, 0)).toEqual([0, 0])
    expect(puntoEn(l, 1)).toEqual([1, 1])
  })
  it('la mitad cae en el vértice y se acota fuera de rango', () => {
    expect(puntoEn(l, 0.5)).toEqual([0, 1])
    expect(puntoEn(l, 0.25)[1]).toBeCloseTo(0.5)
    expect(puntoEn(l, 9)).toEqual([1, 1])
    expect(puntoEn(l, -1)).toEqual([0, 0])
  })
})
