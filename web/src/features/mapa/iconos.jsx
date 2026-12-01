import L from 'leaflet'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { TIPOS_ORGANO, TIPOS_PUNTO } from '@/shared/config/tiposOrgano.js'

// SVG del glifo como texto. Se evita react-dom/server: sumaba ~65 kB gzip al chunk del mapa.
const svgDe = (Glifo) => {
  const contenedor = document.createElement('div')
  const raiz = createRoot(contenedor)
  flushSync(() => raiz.render(<Glifo aria-hidden size={18} color="#fff" />))
  const html = contenedor.innerHTML
  raiz.unmount()
  return html
}
// Se calcula al cargar el módulo: flushSync no puede ejecutarse durante un render de React.
const cache = new Map(
  [...Object.values(TIPOS_ORGANO), ...Object.values(TIPOS_PUNTO)].map(({ Glifo }) => [
    Glifo,
    svgDe(Glifo),
  ]),
)

// Pin con glifo (DESIGN_SYSTEM §6). Los íconos por defecto de Leaflet no cargan con Vite, de ahí divIcon.
export const iconoMarcador = ({ color, Glifo }, { resaltado = false } = {}) => {
  return L.divIcon({
    className: `marcador${resaltado ? ' marcador-resaltado' : ''}`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    html: `<span style="background:${color}">${cache.get(Glifo)}</span>`,
  })
}
