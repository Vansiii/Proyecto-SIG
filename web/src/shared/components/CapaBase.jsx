import { TileLayer } from 'react-leaflet'
import { BASEMAPS } from '@/shared/config/basemaps.js'
import { ZOOM_MAX } from '@/shared/config/constants.js'
import { useTema } from '@/shared/hooks/useTema.js'

// T-087: el mapa base de todos los mapas (público, editores, ArcMap). `clave`: claro | noche | satelite |
// auto (según el tema). Las opciones propias de cada base (crossOrigin, className…) viven en BASEMAPS.
export default function CapaBase({ clave = 'auto', ...props }) {
  const { tema } = useTema()
  const k = clave === 'auto' ? (tema === 'oscuro' ? 'noche' : 'claro') : clave
  // maxNativeZoom 19: OSM y Esri no tienen teselas del zoom 20 (OSM responde 400 → aviso «El mapa base no está
  // disponible»; Esri, la imagen «Map data not yet available»). Leaflet estira las del 19 hasta ZOOM_MAX.
  // key: las opciones de un TileLayer no cambian en caliente; otra base = otra capa.
  return <TileLayer key={k} maxZoom={ZOOM_MAX} maxNativeZoom={19} {...BASEMAPS[k]} {...props} />
}
