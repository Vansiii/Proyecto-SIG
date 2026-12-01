import { ordenarRecorrido } from './recorrido.js'

const organo = (idOrgano, lng, lat) => ({
  type: 'Feature',
  geometry: { type: 'Point', coordinates: [lng, lat] },
  properties: { idOrgano, nombre: `O${idOrgano}` },
})
const entrada = (lng, lat, idOrgano = null) => ({
  type: 'Feature',
  geometry: { type: 'Point', coordinates: [lng, lat] },
  properties: { tipo: 'entrada', idOrgano },
})

describe('ordenarRecorrido', () => {
  const a = organo(1, -63.19, -17.77)
  const b = organo(2, -63.195, -17.77)
  const c = organo(3, -63.2, -17.77)

  it('vecino más cercano desde la entrada del campus, no desde el orden de la API', () => {
    const orden = ordenarRecorrido([c, a, b], [entrada(-63.1899, -17.77)])
    expect(orden.map((o) => o.idOrgano)).toEqual([1, 2, 3])
    expect(orden[0].posicion).toEqual([-17.77, -63.19]) // [lat, lng] para Leaflet
  })

  it('arranca por el otro extremo si la entrada está allí', () => {
    expect(ordenarRecorrido([a, b, c], [entrada(-63.2001, -17.77)]).map((o) => o.idOrgano)).toEqual(
      [3, 2, 1],
    )
  })

  it('ignora entradas de órganos (solo vale la del campus, D7)', () => {
    const orden = ordenarRecorrido(
      [a, b, c],
      [entrada(-63.2001, -17.77, 3), entrada(-63.1899, -17.77)],
    )
    expect(orden[0].idOrgano).toBe(1)
  })

  it('sin entradas usa el centro del campus y no pierde órganos', () => {
    expect(
      ordenarRecorrido([a, b, c], [])
        .map((o) => o.idOrgano)
        .sort(),
    ).toEqual([1, 2, 3])
    expect(ordenarRecorrido([], [])).toEqual([])
  })
})
