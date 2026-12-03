// Helpers puros de CU-09 (sin React ni Leaflet): URL compartible, formato y animación del punto M7.

// `desde=lng,lat` de la URL → {lng, lat} o null si no es una coordenada válida.
export function leerDesde(valor) {
  const partes = typeof valor === 'string' ? valor.split(',') : []
  if (partes.length !== 2 || partes.some((p) => !/^-?\d+(\.\d+)?$/.test(p))) return null
  const [lng, lat] = partes.map(Number)
  return Math.abs(lng) <= 180 && Math.abs(lat) <= 90 ? { lng, lat } : null
}

export const textoDesde = ({ lng, lat }) => `${lng.toFixed(6)},${lat.toFixed(6)}`

export const urlRuta = (hasta, desde) =>
  `/ruta?hasta=${hasta}${desde ? `&desde=${textoDesde(desde)}` : ''}`

// 85 → «85 m»; 1234 → «1,2 km».
export const formatearDistancia = (m) =>
  m >= 1000
    ? `${(m / 1000).toLocaleString('es-BO', { maximumFractionDigits: 1 })} km`
    : `${Math.round(m)} m`

export const textoListo = (distanciaM, tiempoMin) =>
  `Ruta lista: ${Math.round(distanciaM)} metros, ${tiempoMin} ${tiempoMin === 1 ? 'minuto' : 'minutos'}`

// Posición a la fracción `f` (0–1) de una polilínea [[lng, lat], …], por longitud plana (corregida por
// cos(lat)). Alimenta el punto que recorre la ruta (M7); en 100 m de campus el error es despreciable.
export function puntoEn(coordenadas, f) {
  const cos = Math.cos((coordenadas[0][1] * Math.PI) / 180)
  const largo = ([x1, y1], [x2, y2]) => Math.hypot((x2 - x1) * cos, y2 - y1)
  const total = coordenadas.slice(1).reduce((t, c, i) => t + largo(coordenadas[i], c), 0)
  let falta = Math.min(Math.max(f, 0), 1) * total
  for (let i = 1; i < coordenadas.length; i++) {
    const l = largo(coordenadas[i - 1], coordenadas[i])
    if (falta <= l || i === coordenadas.length - 1) {
      const t = l === 0 ? 0 : Math.min(falta / l, 1)
      const [x1, y1] = coordenadas[i - 1]
      const [x2, y2] = coordenadas[i]
      return [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]
    }
    falta -= l
  }
  return coordenadas[coordenadas.length - 1]
}
