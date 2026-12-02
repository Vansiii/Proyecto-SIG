import { CENTRO_CAMPUS } from '@/shared/config/constants.js'

export const ENCODINGS = ['UTF-8', 'CP1252', 'ISO-8859-1']
// A2: 32720 (UTM 20S) es el de UAGRM.gdb; los demás, los que suelen aparecer en Bolivia.
export const SRIDS = [
  [32720, 'UTM zona 20S (EPSG:32720), el de la UAGRM'],
  [32719, 'UTM zona 19S (EPSG:32719)'],
  [32721, 'UTM zona 21S (EPSG:32721)'],
  [4326, 'Geográficas WGS 84 (EPSG:4326)'],
]

// S2: el centro de la extensión (ya en 4326, D29) a más de 30 km del campus → "¿SRID correcto?".
export function lejosDeSantaCruz(extension) {
  if (!extension) return false
  const [minLng, minLat, maxLng, maxLat] = extension
  const [lat0, lng0] = CENTRO_CAMPUS
  const k = Math.PI / 180
  const dx = ((minLng + maxLng) / 2 - lng0) * k * Math.cos(lat0 * k)
  const dy = ((minLat + maxLat) / 2 - lat0) * k
  return 6371 * Math.hypot(dx, dy) > 30
}

// Valores iniciales de la tarjeta: nombre de origen, primer campo de texto que parezca nombre como etiqueta.
export function pedidoInicial(capa) {
  const etiqueta =
    capa.campos.find((c) => /^(nombre|name|etiqueta|label)$/i.test(c.nombre)) ??
    capa.campos.find((c) => c.tipo === 'String')
  return {
    nombreOrigen: capa.nombre,
    elegida: true,
    nombre: capa.nombre,
    grupoOrigen: '',
    campoEtiqueta: etiqueta?.nombre ?? '',
    sridSiFalta: capa.srid ? null : 32720,
  }
}

const n = (x) => x.toLocaleString('es-BO')

// S4 (ux-patterns): "Importamos 3 capas (412 elementos) de «Grupo 4». Ya puedes verlas en el mapa."
export function textoResumen(capas) {
  if (!capas.length) return ''
  const total = capas.reduce((s, c) => s + c.totalEntidades, 0)
  const grupos = [...new Set(capas.map((c) => c.grupoOrigen).filter(Boolean))]
  const de = grupos.length ? ` de ${grupos.map((g) => `«${g}»`).join(', ')}` : ''
  const unaCapa = capas.length === 1
  return `Importamos ${capas.length} ${unaCapa ? 'capa' : 'capas'} (${n(total)} ${total === 1 ? 'elemento' : 'elementos'})${de}. Ya puedes ${unaCapa ? 'verla' : 'verlas'} en el mapa.`
}

// Autocompletado del grupo de origen (S2). ponytail: se recuerdan en este navegador;
// cuando T-073 liste las capas, sumar los grupos que ya están en la base.
const CLAVE_GRUPOS = 'sig_grupos_origen'
export const gruposUsados = () => {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_GRUPOS)) ?? []
  } catch {
    return []
  }
}
export const recordarGrupos = (grupos) =>
  localStorage.setItem(
    CLAVE_GRUPOS,
    JSON.stringify([...new Set([...grupos.filter(Boolean), ...gruposUsados()])].slice(0, 20)),
  )
