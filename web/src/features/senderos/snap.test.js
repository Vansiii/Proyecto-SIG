import L from 'leaflet'
import { nodoCercano, pegarExtremos } from './snap.js'

const mapa = () => {
  const div = document.createElement('div')
  document.body.append(div)
  return L.map(div).setView([-17.778, -63.1925], 19)
}
const nodo = L.latLng(-17.778, -63.1925)
// A zoom 19 en esta latitud 1 px ≈ 0,284 m: 0,00001° de longitud ≈ 1,06 m ≈ 3,7 px.
const corrido = (grados) => L.latLng(-17.778, -63.1925 + grados)

describe('snapping (CU-11 S2)', () => {
  it('atrae al nodo dentro del radio y deja el vértice exacto sobre él', () => {
    expect(nodoCercano(mapa(), corrido(0.00003), [nodo])).toBe(nodo)
  })
  it('lejos del radio no atrae', () => {
    expect(nodoCercano(mapa(), corrido(0.0002), [nodo])).toBeNull()
  })
  it('elige el nodo más cercano', () => {
    const otro = corrido(0.00004)
    expect(nodoCercano(mapa(), corrido(0.00003), [nodo, otro])).toBe(otro)
  })
  it('al editar solo pega los extremos que se movieron', () => {
    const m = mapa()
    const orig = [corrido(-0.001), corrido(0.0005)]
    const movida = [corrido(-0.001), corrido(0.00003)]
    const r = pegarExtremos(m, movida, orig, [corrido(-0.00098), nodo])
    expect(r[0]).toBe(movida[0])
    expect(r[1]).toBe(nodo)
  })
})
