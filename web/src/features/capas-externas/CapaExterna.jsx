import L from 'leaflet'
import { useMemo, useState } from 'react'
import { GeoJSON, useMap, useMapEvents } from 'react-leaflet'
import { useMapa } from '@/features/mapa'
import { useDebounce } from '@/shared/hooks/useDebounce.js'
import { estiloCapa, nombreEntidad, UMBRAL_BBOX, ZOOM_ETIQUETAS } from './estilo.js'
import { useGeojsonCapa } from './hooks.js'

const r4 = (n) => Math.round(n * 1e4) / 1e4
const bboxDe = (map) => {
  const b = map.getBounds()
  return [r4(b.getWest()), r4(b.getSouth()), r4(b.getEast()), r4(b.getNorth())]
}

// Una capa de otro grupo en el mapa público (T-072). Se pide al encenderla (lazy); con más de
// UMBRAL_BBOX elementos se dibuja en canvas y se pide por bbox al mover el mapa (debounce 300 ms, S5).
export default function CapaExterna({ capa }) {
  const map = useMap()
  const { setEntidadExterna } = useMapa()
  const grande = capa.totalEntidades > UMBRAL_BBOX
  const [vista, setVista] = useState(() => (grande ? bboxDe(map) : null))
  const [zoom, setZoom] = useState(() => map.getZoom())
  useMapEvents({
    moveend: () => grande && setVista(bboxDe(map)),
    zoomend: () => setZoom(map.getZoom()),
  })
  const bbox = useDebounce(vista, 300)
  const { data, dataUpdatedAt } = useGeojsonCapa(capa.id, { activa: true, bbox })
  const renderer = useMemo(() => (grande ? L.canvas({ padding: 0.5 }) : undefined), [grande])
  const estilo = useMemo(() => estiloCapa(capa.estilo), [capa.estilo])
  const etiquetar = zoom >= ZOOM_ETIQUETAS && !!capa.campoEtiqueta
  if (!data) return null

  // GeoJSON de react-leaflet no re-lee `data`: se remonta con la clave. Las etiquetas fijas solo se
  // leen al crear el tooltip, de ahí que `etiquetar` también esté en la clave.
  return (
    <GeoJSON
      key={`${capa.id}-${dataUpdatedAt}-${etiquetar}-${capa.campoEtiqueta}`}
      data={data}
      style={() => estilo}
      renderer={renderer}
      pointToLayer={(_, latlng) => L.circleMarker(latlng, { radius: 6, renderer, ...estilo })}
      onEachFeature={(f, capaLeaflet) => {
        const nombre = nombreEntidad(f.properties, capa.campoEtiqueta)
        if (nombre) {
          // Texto como nodo: un string se insertaría como HTML (MEMORY, trampas).
          capaLeaflet.bindTooltip(document.createTextNode(nombre), {
            permanent: etiquetar,
            direction: 'center',
            className: 'etiqueta-mapa',
          })
        }
        capaLeaflet.on('click', () => setEntidadExterna({ capa, propiedades: f.properties }))
      }}
    />
  )
}
