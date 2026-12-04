import L from 'leaflet'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { TIPO_SEDE, TIPOS_ORGANO, TIPOS_PUNTO } from '@/shared/config/tiposOrgano.js'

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
const svgs = new Map(
  [...Object.values(TIPOS_ORGANO), ...Object.values(TIPOS_PUNTO), TIPO_SEDE].map(({ Glifo }) => [
    Glifo,
    svgDe(Glifo),
  ]),
)

// Un ícono por (tipo, posición): el mismo objeto en cada render. react-leaflet llama a setIcon si el
// objeto cambia, y setIcon reemplaza el elemento: la caída M2 se repetiría con cada render.
const iconos = new Map()

// Pin con glifo (DESIGN_SYSTEM §6). Los íconos por defecto de Leaflet no cargan con Vite, de ahí divIcon.
// `indice` escalona la caída M2 (40 ms entre elementos, §7.2). El resaltado se cambia por clase, sin
// otro ícono (CapasMapa).
export const iconoMarcador = (tipo, { indice = 0 } = {}) => {
  const clave = `${tipo.color}|${indice}|${tipo.etiqueta}`
  if (!iconos.has(clave)) {
    iconos.set(
      clave,
      L.divIcon({
        className: 'marcador',
        iconSize: [36, 36],
        iconAnchor: [18, 18],
        html: `<span style="background-color:${tipo.color};--i:${indice}">${svgs.get(tipo.Glifo)}</span>`,
      }),
    )
  }
  return iconos.get(clave)
}
