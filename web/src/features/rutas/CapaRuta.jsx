import L from 'leaflet'
import { Fragment, useEffect, useMemo, useRef } from 'react'
import { CircleMarker, Marker, Polyline, Tooltip, useMap, useMapEvents } from 'react-leaflet'
import { useNavigate, useSearchParams } from 'react-router'
import { iconoMarcador, useMapa } from '@/features/mapa'
import { TIPOS_PUNTO } from '@/shared/config/tiposOrgano.js'
import { useMediaQuery } from '@/shared/hooks/useMediaQuery.js'
import { leerDesde, puntoEn, urlRuta } from './ruta.js'
import { useRuta } from './useRuta.js'

const AZUL = '#1b2e74' // --color-azul-800
const CELESTE = '#398ccb' // --color-celeste-500
const TRAZADO_MS = 1400
const reducido = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const aLatLng = ([lng, lat]) => [lat, lng] // GeoJSON → Leaflet, solo en el borde

const PING = L.divIcon({
  className: 'ruta-ping',
  iconSize: [36, 36],
  iconAnchor: [18, 18],
  html: '<span></span>',
})
const DESTINO = L.divIcon({
  className: 'ruta-destino',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
  html: '<span></span>',
})

// Vive dentro del MapContainer (CU-09, P-03). M7: el trazo se dibuja solo, un punto lo recorre y los
// puntos de seguridad laten. Con movimiento reducido aparece todo ya dibujado.
export default function CapaRuta() {
  const map = useMap()
  const navigate = useNavigate()
  const escritorio = useMediaQuery('(min-width: 768px)')
  const [params] = useSearchParams()
  const hasta = /^\d{1,9}$/.test(params.get('hasta') ?? '') ? params.get('hasta') : null
  const desde = leerDesde(params.get('desde'))
  const { eligiendoOrigen, setEligiendoOrigen, pasoRuta } = useMapa()
  const { data } = useRuta(desde, hasta)

  // S1: modo «elegir en el mapa» (cursor de mira); el clic fija el inicio en la URL.
  useMapEvents({
    click: (e) => {
      if (!eligiendoOrigen || !hasta) return
      setEligiendoOrigen(false)
      navigate(urlRuta(hasta, { lng: e.latlng.lng, lat: e.latlng.lat }))
    },
  })
  useEffect(() => {
    const el = map.getContainer()
    el.classList.toggle('modo-mira', eligiendoOrigen)
    return () => el.classList.remove('modo-mira')
  }, [eligiendoOrigen, map])

  const trazo = useRef(null)
  const punto = useRef(null)
  const coordenadas = data?.ruta.geometry.coordinates
  const linea = useMemo(() => coordenadas?.map(aLatLng), [coordenadas])

  // Cámara a toda la ruta, dejando libre el panel (izquierda en escritorio, hoja abajo en móvil).
  useEffect(() => {
    if (!linea) return
    const opciones = {
      paddingTopLeft: [escritorio ? 400 : 40, 90],
      paddingBottomRight: [40, escritorio ? 40 : 180],
      maxZoom: 19,
      animate: !reducido(),
      duration: 0.8,
    }
    map.fitBounds(L.latLngBounds(linea), opciones)
  }, [linea, escritorio, map])

  // M7: trazo (stroke-dashoffset) y punto que lo recorre, en el mismo tiempo.
  useEffect(() => {
    const el = trazo.current?.getElement?.()
    if (!coordenadas || !el || reducido()) return
    el.style.setProperty('--len', el.getTotalLength?.() ?? 0)
    el.classList.remove('ruta-trazo')
    void el.getBoundingClientRect() // reinicia la animación
    el.classList.add('ruta-trazo')
    let cuadro
    const inicio = performance.now()
    const avanzar = (ahora) => {
      const f = Math.min((ahora - inicio) / TRAZADO_MS, 1)
      punto.current?.setLatLng(aLatLng(puntoEn(coordenadas, f)))
      punto.current?.setStyle({ opacity: f < 1 ? 1 : 0, fillOpacity: f < 1 ? 1 : 0 })
      if (f < 1) cuadro = requestAnimationFrame(avanzar)
    }
    cuadro = requestAnimationFrame(avanzar)
    return () => cancelAnimationFrame(cuadro)
  }, [coordenadas])

  // Al tocar un paso de la lista, la cámara va a ese tramo.
  useEffect(() => {
    if (!pasoRuta) return
    const destino = aLatLng(pasoRuta.coordenada)
    if (reducido()) map.setView(destino, 19)
    else map.flyTo(destino, 19, { duration: 0.8 })
  }, [pasoRuta, map])

  if (!data || !linea) return null
  const origen = aLatLng([data.origen.lng, data.origen.lat])
  return (
    <>
      <Polyline
        positions={linea}
        interactive={false}
        pathOptions={{ color: '#fff', weight: 10, opacity: 0.9 }}
      />
      <Polyline
        ref={trazo}
        positions={linea}
        interactive={false}
        pathOptions={{ color: AZUL, weight: 5, lineCap: 'round', lineJoin: 'round' }}
      />
      <CircleMarker
        center={origen}
        radius={7}
        pathOptions={{ color: '#fff', weight: 3, fillColor: CELESTE, fillOpacity: 1 }}
      >
        <Tooltip direction="top">Inicio</Tooltip>
      </CircleMarker>
      <Marker
        position={aLatLng([data.destino.lng, data.destino.lat])}
        icon={DESTINO}
        keyboard={false}
      >
        <Tooltip direction="top">{data.destino.nombre}</Tooltip>
      </Marker>
      {data.seguridad.features.map((f, i) => {
        const { tipo, idPunto, nombre } = f.properties
        const c = aLatLng(f.geometry.coordinates)
        return (
          <Fragment key={idPunto}>
            <Marker
              position={c}
              icon={PING}
              interactive={false}
              keyboard={false}
              zIndexOffset={-500}
            />
            <Marker
              position={c}
              icon={iconoMarcador(TIPOS_PUNTO[tipo], { indice: i })}
              keyboard={false}
            >
              <Tooltip direction="top">{nombre ?? TIPOS_PUNTO[tipo].etiqueta}</Tooltip>
            </Marker>
          </Fragment>
        )
      })}
      <CircleMarker
        ref={punto}
        center={origen}
        radius={6}
        interactive={false}
        pathOptions={{ color: '#fff', weight: 2, fillColor: '#c8102e', fillOpacity: 0, opacity: 0 }}
      />
    </>
  )
}
