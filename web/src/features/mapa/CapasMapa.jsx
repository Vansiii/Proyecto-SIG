import L from 'leaflet'
import { useEffect, useRef, useState } from 'react'
import { GeoJSON, Marker, Tooltip, useMap, useMapEvents } from 'react-leaflet'
import { useNavigate, useParams } from 'react-router'
import { TIPOS_ORGANO, TIPOS_PUNTO } from '@/shared/config/tiposOrgano.js'
import { useMediaQuery } from '@/shared/hooks/useMediaQuery.js'
import { iconoMarcador } from './iconos.jsx'
import { useCapas } from './useCapas.js'
import { useMapa } from './useMapa.js'

// DESIGN_SYSTEM §9.2: nombres de órganos como etiquetas permanentes desde este zoom; por debajo, solo el marcador.
export const ZOOM_ETIQUETAS = 17
const ORDEN_TIPOS = Object.keys(TIPOS_ORGANO)

// GeoJSON usa [lng, lat]; Leaflet [lat, lng]: se invierte solo aquí, en el borde.
const posicion = ({ geometry }) => [geometry.coordinates[1], geometry.coordinates[0]]
const estiloAmbiente = ({ properties }) => {
  const color = TIPOS_ORGANO[properties.tipoOrgano]?.color ?? '#6B7489'
  return { color, weight: 2, fillColor: color, fillOpacity: 0.35, className: 'capa-aparece' }
}

// M2: fade escalonado por tipo de órgano. M3: relleno 0.35→0.55, borde 2→3 y tooltip con el nombre.
function alCadaAmbiente({ properties }, capa) {
  const tipo = TIPOS_ORGANO[properties.tipoOrgano]
  capa.bindTooltip(
    [tipo?.etiqueta ?? 'Ambiente', properties.tipoAmbiente].filter(Boolean).join(' · '),
    { sticky: true },
  )
  capa.on({
    add: () =>
      capa.getElement()?.style.setProperty('--i', ORDEN_TIPOS.indexOf(properties.tipoOrgano)),
    mouseover: () => capa.setStyle({ fillOpacity: 0.55, weight: 3 }),
    mouseout: () => capa.setStyle({ fillOpacity: 0.35, weight: 2 }),
  })
}

function useZoom() {
  const map = useMap()
  const [zoom, setZoom] = useState(() => map.getZoom())
  useMapEvents({ zoomend: () => setZoom(map.getZoom()) })
  return zoom
}

function Marcador({ f, tipo, indice, etiqueta, resaltado, alElegir, fija }) {
  const ref = useRef(null)
  const icono = iconoMarcador(tipo, { indice })
  // Por clase y no por ícono nuevo: cambiar el ícono reemplaza el elemento y repetiría la caída M2.
  // Si el ícono cambia igual (otro `indice` tras un refetch), setIcon reescribe className: se vuelve a poner.
  useEffect(() => {
    ref.current?.getElement()?.classList.toggle('marcador-resaltado', resaltado)
  }, [resaltado, icono])
  return (
    <Marker
      ref={ref}
      position={posicion(f)}
      icon={icono}
      eventHandlers={alElegir && { click: () => alElegir(f.properties.idOrgano) }}
      title={etiqueta}
    >
      {/* `permanent` solo se lee al crear el tooltip: la key lo recrea al cruzar el zoom 17.
          Las fijas van en shadowPane (z 500, debajo de los marcadores, 600): con órganos vecinos una
          etiqueta tapaba el pin del otro, y el pin es lo que se toca. */}
      <Tooltip
        key={fija ? 'fija' : 'hover'}
        permanent={fija}
        pane={fija ? 'shadowPane' : undefined}
        direction="top"
        offset={[0, -16]}
        className={fija ? 'etiqueta-mapa' : undefined}
      >
        {etiqueta}
      </Tooltip>
    </Marker>
  )
}

function Marcadores({ fc, tipos, claveTipo, etiqueta, alElegir, desde = 0, etiquetasFijas }) {
  const { ocultos, resaltado } = useMapa()
  const { id } = useParams()
  // El índice sale de la lista completa (no de la filtrada): ocultar un tipo no cambia el de los demás.
  return fc.features.map((f, i) => {
    const clave = claveTipo(f)
    if (!tipos[clave] || ocultos.has(clave)) return null
    return (
      <Marcador
        key={`${clave}-${f.id ?? etiqueta(f)}-${f.geometry.coordinates}`}
        f={f}
        tipo={tipos[clave]}
        indice={desde + i}
        etiqueta={etiqueta(f)}
        resaltado={resaltado === clave || (!!alElegir && String(f.properties.idOrgano) === id)}
        alElegir={alElegir}
        fija={etiquetasFijas}
      />
    )
  })
}

// S2 (CU-07): al abrir /organo/:id la cámara vuela al órgano con la geometría ya cargada, sin otra petición.
function CamaraOrgano({ organos }) {
  const { id } = useParams()
  const map = useMap()
  useEffect(() => {
    const f = organos?.features.find((x) => String(x.properties.idOrgano) === id)
    if (!f) return
    const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // El órgano queda en el centro de lo VISIBLE: a la derecha del panel (escritorio) o sobre la hoja
    // a media altura (móvil). Con flyTo al centro geométrico quedaba tapado por la ficha en el celular.
    const escritorio = window.matchMedia('(min-width: 768px)').matches
    map.flyToBounds(L.latLng(posicion(f)).toBounds(20), {
      paddingTopLeft: escritorio ? [400, 80] : [24, 80],
      paddingBottomRight: escritorio ? [80, 48] : [72, Math.round(window.innerHeight * 0.5)],
      maxZoom: 19,
      animate: !reducido,
    })
  }, [id, organos, map])
  return null
}

// Al entrar sin ficha abierta, los 6 órganos quedan a la vista, descontando el panel (escritorio)
// o el buscador y la hoja (móvil). Antes el centro fijo dejaba 5 de 6 fuera de la pantalla en un celular.
function EncuadreInicial({ organos }) {
  const { id } = useParams()
  const map = useMap()
  const hecho = useRef(false)
  useEffect(() => {
    if (hecho.current || id || !organos?.features.length) return
    hecho.current = true
    const escritorio = window.matchMedia('(min-width: 768px)').matches
    map.fitBounds(organos.features.map(posicion), {
      paddingTopLeft: escritorio ? [400, 80] : [24, 96],
      paddingBottomRight: escritorio ? [80, 48] : [72, 128],
      maxZoom: 18,
      animate: false,
    })
  }, [id, organos, map])
  return null
}

// `key` por dataUpdatedAt: al refrescar datos, GeoJSON se vuelve a dibujar (no es reactivo a `data`).
export default function CapasMapa() {
  const { data, dataUpdatedAt } = useCapas()
  const { ocultos } = useMapa()
  const navigate = useNavigate()
  const zoom = useZoom()
  // En un celular los 6 nombres a zoom 17 se encimaban: ahí las etiquetas fijas esperan un nivel más.
  const escritorio = useMediaQuery('(min-width: 768px)')
  if (!data) return null
  return (
    <>
      <CamaraOrgano organos={data.organos} />
      <EncuadreInicial organos={data.organos} />
      {!ocultos.has('ambientes') && (
        <GeoJSON
          key={`a${dataUpdatedAt}`}
          data={data.ambientes}
          style={estiloAmbiente}
          onEachFeature={alCadaAmbiente}
        />
      )}
      {!ocultos.has('senderos') && (
        <GeoJSON
          key={`s${dataUpdatedAt}`}
          data={data.senderos}
          style={{
            color: '#6F86B8',
            weight: 1.6,
            opacity: 0.55,
            lineCap: 'round',
            className: 'capa-aparece',
          }}
        />
      )}
      <Marcadores
        fc={data.organos}
        tipos={TIPOS_ORGANO}
        claveTipo={(f) => f.properties.tipoOrgano}
        etiqueta={(f) => f.properties.nombre}
        alElegir={(idOrgano) => navigate(`/organo/${idOrgano}`)}
        etiquetasFijas={zoom >= ZOOM_ETIQUETAS + (escritorio ? 0 : 1)}
      />
      <Marcadores
        fc={data.puntos}
        tipos={TIPOS_PUNTO}
        claveTipo={(f) => f.properties.tipo}
        etiqueta={(f) => f.properties.nombre ?? TIPOS_PUNTO[f.properties.tipo].etiqueta}
        desde={data.organos.features.length}
      />
    </>
  )
}
