// S2: snapping a los nodos de la red. 1 m son ~3 px a zoom 19, imposible de acertar con el mouse:
// se atrae dentro de RADIO_PX de pantalla y el vértice queda EXACTAMENTE sobre el nodo (0 m ≤ 1 m).
export const RADIO_PX = 12

// Nodo (L.LatLng) más cercano a `latlng` dentro del radio, o null.
export function nodoCercano(map, latlng, nodos, px = RADIO_PX) {
  const p = map.latLngToContainerPoint(latlng)
  let mejor = null
  let dmin = Infinity
  for (const n of nodos) {
    const d = map.latLngToContainerPoint(n).distanceTo(p)
    if (d < dmin) [mejor, dmin] = [n, d]
  }
  return mejor && (dmin <= px || map.distance(mejor, latlng) <= 1) ? mejor : null
}

// Al guardar una línea editada: pega al nodo cercano solo los extremos que se movieron.
export function pegarExtremos(map, latlngs, originales, nodos) {
  const r = [...latlngs]
  for (const i of [0, r.length - 1]) {
    const o = originales?.[i === 0 ? 0 : originales.length - 1]
    if (o && o.equals(r[i])) continue
    r[i] = nodoCercano(map, r[i], nodos) ?? r[i]
  }
  return r
}
