import { CENTRO_CAMPUS } from '@/shared/config/constants.js'

// [lat, lng] de un Feature Point (GeoJSON es [lng, lat]).
const latLng = ({ geometry }) => [geometry.coordinates[1], geometry.coordinates[0]]

// Metros aproximados (equirectangular): sobra para ordenar seis puntos del campus.
// ponytail: aproximación plana, solo para ordenar — las distancias reales de ruta salen de PostGIS (T-041).
const metros = ([la1, ln1], [la2, ln2]) => Math.hypot((la2 - la1) * 110_600, (ln2 - ln1) * 105_400)

// S5: vecino más cercano partiendo de la entrada principal del campus (punto «entrada» sin órgano, D7);
// sin entradas cargadas arranca desde el centro del campus.
export function ordenarRecorrido(organos, puntos = []) {
  const entrada = puntos.find(
    (f) => f.properties.tipo === 'entrada' && f.properties.idOrgano == null,
  )
  let actual = entrada ? latLng(entrada) : CENTRO_CAMPUS
  const pendientes = organos.map((f) => ({ ...f.properties, posicion: latLng(f) }))
  const orden = []
  while (pendientes.length) {
    const i = pendientes.reduce(
      (mejor, o, j) =>
        metros(actual, o.posicion) < metros(actual, pendientes[mejor].posicion) ? j : mejor,
      0,
    )
    const [siguiente] = pendientes.splice(i, 1)
    orden.push(siguiente)
    actual = siguiente.posicion
  }
  return orden
}
