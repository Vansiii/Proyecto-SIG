// CU-13 (T-074): piezas puras de la exportación — nombres de campo ≤ 10 caracteres, familias de
// geometría, KML con estilo por capa y LEEME. Sin GDAL ni BD: se prueban solas.

export const CAPAS_PROPIAS = {
  organos: { etiqueta: 'Órganos especiales', color: '#D20A18' },
  ambientes: { etiqueta: 'Ambientes de los órganos', color: '#1D327B' },
  senderos: { etiqueta: 'Senderos', color: '#959DB2' },
  puntos: { etiqueta: 'Puntos de interés y seguridad', color: '#398CCB' },
  modulos: { etiqueta: 'Módulos (edificios)', color: '#7C5CBF' },
}

const sinTildes = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '')

// Nombre de archivo/capa seguro: minúsculas, sin tildes, a-z0-9_.
export const nombreSeguro = (t, max = 40) =>
  sinTildes(String(t))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, max) || 'capa'

const ABREVIATURAS = [
  ['superficie', 'sup'],
  ['clasificacion', 'clasif'],
  ['longitud', 'long'],
  ['tipo', 'tipo'],
]

// Mapa explícito nombre original → nombre de campo de shapefile (≤ 10, único, sin tildes).
// Ej.: superficieM2 → sup_m2, tipoAmbiente → tipo_ambie. Los duplicados llevan sufijo numérico.
export function mapearCampos(nombres) {
  const usados = new Set()
  const mapa = {}
  for (const original of nombres) {
    let base = nombreSeguro(
      String(original).replace(/([a-z0-9])([A-Z])/g, '$1_$2'), // camelCase → camel_case
      60,
    )
    for (const [largo, corto] of ABREVIATURAS) base = base.replace(largo, corto)
    base = base.slice(0, 10).replace(/_+$/, '') || 'campo'
    let nombre = base
    for (let n = 2; usados.has(nombre); n++) nombre = `${base.slice(0, 10 - String(n).length)}${n}`
    usados.add(nombre)
    mapa[original] = nombre
  }
  return mapa
}

export const FAMILIAS = {
  Point: 'puntos',
  MultiPoint: 'puntos',
  LineString: 'lineas',
  MultiLineString: 'lineas',
  Polygon: 'poligonos',
  MultiPolygon: 'poligonos',
}

// Un shapefile admite un solo tipo de geometría: separa las features por familia (S2).
export function porFamilia(features) {
  const grupos = {}
  for (const f of features) {
    const fam = FAMILIAS[f.geometry?.type]
    if (!fam) continue // GeometryCollection y nulas no caben en un shapefile
    ;(grupos[fam] ??= []).push(f)
  }
  return grupos
}

export const hayMulti = (features) => features.some((f) => f.geometry.type.startsWith('Multi'))

export const nombresDeCampos = (features) => [
  ...features.reduce((s, f) => {
    for (const k of Object.keys(f.properties ?? {})) s.add(k)
    return s
  }, new Set()),
]

// Renombra las propiedades con el mapa y deja valores escalares (los objetos se guardan como texto).
export const renombrar = (features, mapa) =>
  features.map((f) => ({
    ...f,
    properties: Object.fromEntries(
      Object.entries(f.properties ?? {}).map(([k, v]) => [
        mapa[k] ?? k,
        v !== null && typeof v === 'object' ? JSON.stringify(v) : v,
      ]),
    ),
  }))

// ---------- KML (S3): estilo por capa, texto escapado ----------
const xml = (t) =>
  String(t).replace(
    /[<>&'"]/g,
    (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c],
  )
const kmlColor = (hex, alfa = 'ff') => {
  const [r, g, b] = [1, 3, 5].map((i) => hex.slice(i, i + 2))
  return `${alfa}${b}${g}${r}`.toLowerCase() // KML usa aabbggrr
}
const coords = (ps) => ps.map(([x, y]) => `${x},${y}`).join(' ')
const anillo = (ps) => `<LinearRing><coordinates>${coords(ps)}</coordinates></LinearRing>`
function geometriaKml(g) {
  switch (g.type) {
    case 'Point':
      return `<Point><coordinates>${g.coordinates[0]},${g.coordinates[1]}</coordinates></Point>`
    case 'LineString':
      return `<LineString><coordinates>${coords(g.coordinates)}</coordinates></LineString>`
    case 'Polygon':
      return `<Polygon><outerBoundaryIs>${anillo(g.coordinates[0])}</outerBoundaryIs>${g.coordinates
        .slice(1)
        .map((h) => `<innerBoundaryIs>${anillo(h)}</innerBoundaryIs>`)
        .join('')}</Polygon>`
    case 'MultiPoint':
    case 'MultiLineString':
    case 'MultiPolygon': {
      const tipo = g.type.slice(5)
      return `<MultiGeometry>${g.coordinates
        .map((c) => geometriaKml({ type: tipo, coordinates: c }))
        .join('')}</MultiGeometry>`
    }
    default:
      return ''
  }
}

// capas = [{id, etiqueta, color, features}]. Siempre en 4326: KML no admite otro sistema.
export function construirKml(capas, titulo = 'SIG UAGRM · Órganos Especiales') {
  const estilos = capas
    .map(
      (c) => `<Style id="${xml(c.id)}"><IconStyle><color>${kmlColor(c.color)}</color></IconStyle>
<LineStyle><color>${kmlColor(c.color)}</color><width>2</width></LineStyle>
<PolyStyle><color>${kmlColor(c.color, '59')}</color></PolyStyle></Style>`,
    )
    .join('\n')
  const carpetas = capas
    .map(
      (c) => `<Folder><name>${xml(c.etiqueta)}</name>
${c.features
  .filter((f) => FAMILIAS[f.geometry?.type])
  .map((f) => {
    const p = f.properties ?? {}
    const nombre = p.nombre ?? p.NOMBRE ?? p.Name ?? p.name ?? ''
    const datos = Object.entries(p)
      .map(([k, v]) => `<Data name="${xml(k)}"><value>${xml(v ?? '')}</value></Data>`)
      .join('')
    return `<Placemark><name>${xml(nombre)}</name><styleUrl>#${xml(c.id)}</styleUrl><ExtendedData>${datos}</ExtendedData>${geometriaKml(f.geometry)}</Placemark>`
  })
  .join('\n')}
</Folder>`,
    )
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>${xml(titulo)}</name>
${estilos}
${carpetas}
</Document></kml>
`
}

// ---------- LEEME.txt (S2): diccionario de campos ----------
// archivos = [{archivo, capa, geometria, campos: {original: exportado}, total}]
export function construirLeeme({ formato, srid, fecha, archivos }) {
  const sistema =
    srid === 32720
      ? 'WGS 84 / UTM zona 20S (EPSG:32720), en metros'
      : 'WGS 84 (EPSG:4326), en grados'
  const lineas = [
    'SIG UAGRM · Órganos Especiales — datos exportados',
    `Fecha: ${fecha}`,
    `Formato: ${formato}`,
    `Sistema de referencia: ${sistema}`,
    'Codificación de los atributos: UTF-8 (el .cpg lo declara; ArcMap 10.8 lo respeta).',
    '',
    'Capas incluidas',
    '---------------',
  ]
  for (const a of archivos) {
    lineas.push('', `${a.archivo}  ·  ${a.capa}  ·  ${a.geometria}  ·  ${a.total} elementos`)
    const pares = Object.entries(a.campos)
    if (!pares.length) lineas.push('  (sin atributos)')
    for (const [original, nuevo] of pares)
      lineas.push(original === nuevo ? `  ${nuevo}` : `  ${nuevo}  ←  ${original}`)
  }
  lineas.push(
    '',
    formato === 'Shapefile'
      ? 'Nota: los shapefiles limitan los nombres de campo a 10 caracteres; la columna «←» indica el nombre original.'
      : 'Nota: los nombres de campo se conservan sin acortar.',
    '',
  )
  return lineas.join('\n')
}
