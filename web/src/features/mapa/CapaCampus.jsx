import { useEffect, useMemo, useRef, useState } from 'react'
import { GeoJSON, Marker, Pane, Polygon, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import { useNavigate, useParams, useLocation } from 'react-router'
import { tipoModulo } from '@/shared/config/modulos.js'
import { TIPO_SEDE } from '@/shared/config/tiposOrgano.js'
import { iconoMarcador } from './iconos.jsx'
import { useCampus } from './useCampus.js'
import { useMapa } from './useMapa.js'

const ZOOM_ETIQUETAS_MODULO = 18
// T-085: por debajo de este zoom se ve el departamento; el velo del campus taparía el resto del mapa.
const ZOOM_DEPARTAMENTO = 13
const MUNDO = [
  [-90, -180],
  [-90, 180],
  [90, 180],
  [90, -180],
]
// GeoJSON [lng, lat] → Leaflet [lat, lng], solo aquí en el borde.
const anillo = (r) => r.map(([lng, lat]) => [lat, lng])

const estilo = (f, activo) => {
  const { color } = tipoModulo(f.properties.tipo)
  return {
    color,
    weight: activo ? 3 : 1.2,
    fillColor: color,
    fillOpacity: activo ? 0.62 : 0.42,
    className: 'modulo-poligono',
  }
}

// Texto corto del módulo: «290», «280A» o la sigla de su facultad / nombre.
const rotulo = ({ codigo, siglaFacultad, nombre, tipo }) =>
  codigo ?? (tipo === 'Facultad' || tipo === 'Biblioteca' ? (siglaFacultad ?? nombre) : nombre)

// Vive dentro del MapContainer. Dibuja: (1) el velo que atenúa todo lo que queda fuera de la Ciudad
// Universitaria, (2) su contorno y (3) los módulos con su etiqueta. El panel de Leaflet queda bajo los
// órganos y las rutas (overlayPane = 400).
export default function CapaCampus() {
  const { data } = useCampus()
  const { ocultos } = useMapa()
  const { pathname } = useLocation()
  const { id } = useParams()
  const navigate = useNavigate()
  const map = useMap()
  const capa = useRef(null)
  const [zoom, setZoom] = useState(() => map.getZoom())
  useMapEvents({ zoomend: () => setZoom(map.getZoom()) })
  const seleccionado = pathname.startsWith('/modulo/') ? Number(id) : null
  const sede = pathname.startsWith('/sede/')
    ? data?.sedes?.features.find((f) => f.properties.sigla === id)
    : null

  // T-085: al abrir una sede, el mapa vuela hasta ella (está a decenas o cientos de km del campus).
  useEffect(() => {
    if (!sede) return
    const [lng, lat] = sede.geometry.coordinates
    const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    map.flyTo([lat, lng], 15, { animate: !reducido, duration: 1.4 })
  }, [sede, map])

  // Resalta el módulo abierto sin recrear la capa (recrearla repetiría la animación de entrada).
  useEffect(() => {
    capa.current?.eachLayer((l) =>
      l.setStyle(estilo(l.feature, l.feature.properties.idModulo === seleccionado)),
    )
    const l = capa.current?.getLayers().find((x) => x.feature.properties.idModulo === seleccionado)
    if (!l) return
    const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    map.flyToBounds(l.getBounds(), {
      maxZoom: 19,
      padding: [60, 60],
      animate: !reducido,
      duration: 0.9,
    })
    l.bringToFront()
  }, [seleccionado, map, data])

  const iconos = useMemo(
    () =>
      new Map(
        (data?.modulos?.features ?? []).map((f) => [
          f.properties.idModulo,
          L.divIcon({
            className: 'etiqueta-modulo',
            html: `<span>${rotulo(f.properties)}</span>`,
            iconSize: [0, 0],
          }),
        ]),
      ),
    [data],
  )
  if (!data?.modulos) return null
  // MultiPolygon: un anillo exterior por parcela. GeoJSON [lng, lat] → Leaflet [lat, lng] aquí en el borde.
  const anillos = (data.limite?.features[0]?.geometry.coordinates ?? []).map((p) => anillo(p[0]))
  const mayor = anillos.reduce((m, r) => (r.length > (m?.length ?? 0) ? r : m), null)
  const centro = mayor && L.latLngBounds(mayor).getCenter()
  const alCadaModulo = (f, l) => {
    l.on({
      add: () => l.getElement()?.style.setProperty('--i', f.properties.idModulo % 20),
      mouseover: () =>
        f.properties.idModulo !== seleccionado && l.setStyle({ fillOpacity: 0.62, weight: 2.4 }),
      mouseout: () => l.setStyle(estilo(f, f.properties.idModulo === seleccionado)),
      click: () => navigate(`/modulo/${f.properties.idModulo}`),
    })
    l.bindTooltip(f.properties.nombre, { sticky: true, className: 'tooltip-modulo' })
  }
  return (
    <>
      <Pane name="campus" style={{ zIndex: 380 }}>
        {anillos.length > 0 && zoom >= ZOOM_DEPARTAMENTO && (
          <>
            <Polygon
              pathOptions={{ stroke: false, interactive: false, className: 'velo-campus' }}
              positions={[MUNDO, ...anillos]}
            />
            <Polygon
              pathOptions={{ interactive: false, fill: false, className: 'resplandor-campus' }}
              positions={anillos}
            />
            <Polygon
              pathOptions={{ interactive: false, fill: false, className: 'contorno-campus' }}
              positions={anillos}
            />
          </>
        )}
        {!ocultos.has('modulos') && (
          <GeoJSON
            ref={capa}
            data={data.modulos}
            style={(f) => estilo(f, f.properties.idModulo === seleccionado)}
            onEachFeature={alCadaModulo}
          />
        )}
      </Pane>
      <Pane name="etiquetasModulo" style={{ zIndex: 395 }} />
      {!ocultos.has('sedes') &&
        (data.sedes?.features ?? []).map((f, i) => (
          <Marker
            key={f.properties.sigla}
            // GeoJSON [lng, lat] → Leaflet [lat, lng].
            position={[f.geometry.coordinates[1], f.geometry.coordinates[0]]}
            icon={iconoMarcador(TIPO_SEDE, { indice: i })}
            title={`${f.properties.nombre} · ${f.properties.municipio}`}
            eventHandlers={{ click: () => navigate(`/sede/${f.properties.sigla}`) }}
          />
        ))}
      {centro && zoom <= 16 && (
        <Marker
          position={centro}
          interactive={false}
          keyboard={false}
          pane="etiquetasModulo"
          icon={L.divIcon({
            className: 'etiqueta-predio',
            html: '<span>Ciudad Universitaria · UAGRM</span>',
            iconSize: [0, 0],
          })}
        />
      )}
      {!ocultos.has('modulos') &&
        zoom >= ZOOM_ETIQUETAS_MODULO &&
        data.modulos.features.map((f) => (
          <Marker
            key={f.properties.idModulo}
            position={[f.properties.lat, f.properties.lng]}
            interactive={false}
            keyboard={false}
            pane="etiquetasModulo"
            icon={iconos.get(f.properties.idModulo)}
          />
        ))}
    </>
  )
}
