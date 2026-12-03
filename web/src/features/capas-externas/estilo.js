// Estilo de una capa de otro grupo (DESIGN_SYSTEM §9.2): contorno discontinuo y relleno translúcido,
// para que se lea como «de otro grupo». `estilo` viene de la BD: {color, opacidad, grosor}.
export const PALETA_EXTERNAS = ['#64748B', '#A16207', '#4D7C0F', '#0369A1', '#7E22CE', '#BE123C']

export const estiloCapa = (estilo) => {
  const color = estilo?.color ?? PALETA_EXTERNAS[0]
  return {
    color,
    weight: estilo?.grosor ?? 2,
    opacity: 0.9,
    dashArray: '6 4',
    fillColor: color,
    fillOpacity: estilo?.opacidad ?? 0.35,
  }
}

// Capas con más elementos que esto se piden por bbox y se dibujan en canvas (T-072 S5).
export const UMBRAL_BBOX = 2000
export const ZOOM_ETIQUETAS = 18

const SIN_DATO = '(sin dato)'
export const valorLegible = (v) =>
  v === null || v === undefined || v === ''
    ? SIN_DATO
    : typeof v === 'object'
      ? JSON.stringify(v)
      : String(v)

// «NOMBRE_EDIF» → «Nombre edif»; el dato de origen no se toca, solo la clave que se muestra.
export const claveLegible = (k) => {
  const t = String(k).replace(/[_]+/g, ' ').trim()
  return t.charAt(0).toUpperCase() + t.slice(1).toLowerCase()
}

export const nombreEntidad = (propiedades, campoEtiqueta) => {
  const v = campoEtiqueta ? propiedades?.[campoEtiqueta] : null
  return v === null || v === undefined || v === '' ? null : String(v)
}
