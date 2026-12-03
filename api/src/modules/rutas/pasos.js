// Indicaciones a partir de los tramos de la ruta: un paso nuevo cada vez que el rumbo cambia ≥ UMBRAL_GIRO.
// El rumbo es plano (corregido por cos(lat)); en 100 m de campus el error es < 0,1°.
export const UMBRAL_GIRO = 30

const rumbo = ([lng1, lat1], [lng2, lat2]) =>
  (Math.atan2((lng2 - lng1) * Math.cos((lat1 * Math.PI) / 180), lat2 - lat1) * 180) / Math.PI

const cambio = (a, b) => ((((b - a) % 360) + 540) % 360) - 180 // (−180, 180]; + = derecha
const redondear = (m) => Math.round(m * 10) / 10

export function describirGiro(grados) {
  const lado = grados > 0 ? 'derecha' : 'izquierda'
  const a = Math.abs(grados)
  if (a >= 135) return { giro: lado, texto: `Da la vuelta hacia la ${lado}` }
  if (a >= 100) return { giro: lado, texto: `Gira cerrado a la ${lado}` }
  if (a >= 60) return { giro: lado, texto: `Gira a la ${lado}` }
  return { giro: `ligero-${lado}`, texto: `Gira ligeramente a la ${lado}` }
}

const M_GRADO = 111320 // metros por grado de latitud
const metros = ([x1, y1], [x2, y2]) =>
  Math.hypot((x2 - x1) * Math.cos((y1 * Math.PI) / 180), y2 - y1) * M_GRADO

/**
 * Recorre cada segmento de cada tramo (un tramo puede doblar en sus vértices).
 * @param {{nombre: string|null, longitudM: number, coordenadas: number[][]}[]} tramos en orden de recorrido
 * @param {{accesoOrigenM?: number, accesoDestinoM?: number, destino?: string}} [extra]
 * @returns {{indice: number, giro: string, texto: string, distanciaM: number, coordenada: number[]}[]}
 */
export function generarPasos(tramos, { accesoOrigenM = 0, accesoDestinoM = 0, destino } = {}) {
  const pasos = []
  let anterior = null // rumbo del segmento previo
  let ultimo = null
  for (const t of tramos) {
    const c = t.coordenadas
    if (!c || c.length < 2) continue
    const via = t.nombre ? ` por ${t.nombre}` : ''
    for (let i = 1; i < c.length; i++) {
      const r = rumbo(c[i - 1], c[i])
      const m = metros(c[i - 1], c[i])
      ultimo = c[i]
      const delta = anterior == null ? 0 : cambio(anterior, r)
      if (anterior == null) {
        pasos.push({
          giro: 'inicio',
          texto: `Camina${via || ' por el sendero'}`,
          distanciaM: m,
          coordenada: c[0],
        })
      } else if (Math.abs(delta) >= UMBRAL_GIRO) {
        const g = describirGiro(delta)
        const sigue = t.nombre && i === 1 ? ` y sigue por ${t.nombre}` : ''
        pasos.push({ giro: g.giro, texto: g.texto + sigue, distanciaM: m, coordenada: c[i - 1] })
      } else {
        pasos[pasos.length - 1].distanciaM += m
      }
      anterior = r
    }
  }
  if (!pasos.length) return []
  pasos[0].distanciaM += accesoOrigenM
  pasos[pasos.length - 1].distanciaM += accesoDestinoM
  pasos.push({
    giro: 'llegada',
    texto: destino ? `Llegaste a ${destino}` : 'Llegaste a tu destino',
    distanciaM: 0,
    coordenada: ultimo,
  })
  return pasos.map((p, i) => ({ indice: i + 1, ...p, distanciaM: redondear(p.distanciaM) }))
}
