import { api } from '@/shared/api/client.js'

export const CAPAS_PROPIAS = [
  ['organos', 'Órganos especiales'],
  ['ambientes', 'Ambientes de los órganos'],
  ['senderos', 'Senderos'],
  ['puntos', 'Puntos de interés y seguridad'],
  ['modulos', 'Módulos (edificios)'],
]

export const FORMATOS = [
  ['shp', 'Shapefile', 'recomendado para ArcMap 10.8'],
  ['gdb', 'File Geodatabase', 'todas las capas en un solo archivo, con nombres largos'],
  ['kml', 'KML', 'para Google Earth y My Maps (siempre en WGS 84)'],
  ['geojson', 'GeoJSON', 'para la web y QGIS'],
]

export const SISTEMAS = [
  [4326, 'WGS 84', 'latitud y longitud'],
  [32720, 'UTM 20S', 'para medir en metros en ArcMap'],
]

export const urlExportar = ({ capas, formato, srid }) =>
  `/exportar?capas=${[...capas].join(',')}&formato=${formato}&srid=${formato === 'kml' ? 4326 : srid}`

const nombreDe = (res) =>
  /filename="?([^";]+)"?/i.exec(res.headers.get('Content-Disposition') ?? '')?.[1] ??
  'sig-uagrm.zip'

// Pide el archivo (con el token si hay sesión: el admin recibe también las capas sin publicar) y lo baja.
export async function descargarExportacion(pedido) {
  const res = await api(urlExportar(pedido), { crudo: true })
  const blob = await res.blob()
  const enlace = Object.assign(document.createElement('a'), {
    href: URL.createObjectURL(blob),
    download: nombreDe(res),
  })
  document.body.append(enlace)
  enlace.click()
  enlace.remove()
  URL.revokeObjectURL(enlace.href)
  return enlace.download
}
