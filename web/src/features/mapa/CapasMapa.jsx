import { GeoJSON, Marker, Tooltip } from 'react-leaflet'
import { TIPOS_ORGANO, TIPOS_PUNTO } from '@/shared/config/tiposOrgano.js'
import { iconoMarcador } from './iconos.jsx'
import { useCapas } from './useCapas.js'
import { useMapa } from './useMapa.js'

// GeoJSON usa [lng, lat]; Leaflet [lat, lng]: se invierte solo aquí, en el borde.
const posicion = ({ geometry }) => [geometry.coordinates[1], geometry.coordinates[0]]
const estiloAmbiente = ({ properties }) => {
  const color = TIPOS_ORGANO[properties.tipoOrgano]?.color ?? '#6B7489'
  return { color, weight: 2, fillColor: color, fillOpacity: 0.35 }
}

function Marcadores({ fc, tipos, claveTipo, etiqueta }) {
  const { ocultos, resaltado } = useMapa()
  return fc.features
    .filter((f) => tipos[claveTipo(f)] && !ocultos.has(claveTipo(f)))
    .map((f) => {
      const clave = claveTipo(f)
      return (
        <Marker
          key={`${clave}-${f.id ?? etiqueta(f)}-${f.geometry.coordinates}`}
          position={posicion(f)}
          icon={iconoMarcador(tipos[clave], { resaltado: resaltado === clave })}
          title={etiqueta(f)}
        >
          <Tooltip direction="top" offset={[0, -16]}>
            {etiqueta(f)}
          </Tooltip>
        </Marker>
      )
    })
}

// `key` por dataUpdatedAt: al refrescar datos, GeoJSON se vuelve a dibujar (no es reactivo a `data`).
export default function CapasMapa() {
  const { data, dataUpdatedAt } = useCapas()
  const { ocultos } = useMapa()
  if (!data) return null
  return (
    <>
      {!ocultos.has('ambientes') && (
        <GeoJSON key={`a${dataUpdatedAt}`} data={data.ambientes} style={estiloAmbiente} />
      )}
      {!ocultos.has('senderos') && (
        <GeoJSON
          key={`s${dataUpdatedAt}`}
          data={data.senderos}
          style={{ color: '#959DB2', weight: 3, dashArray: '6 4' }}
        />
      )}
      <Marcadores
        fc={data.organos}
        tipos={TIPOS_ORGANO}
        claveTipo={(f) => f.properties.tipoOrgano}
        etiqueta={(f) => f.properties.nombre}
      />
      <Marcadores
        fc={data.puntos}
        tipos={TIPOS_PUNTO}
        claveTipo={(f) => f.properties.tipo}
        etiqueta={(f) => f.properties.nombre ?? TIPOS_PUNTO[f.properties.tipo].etiqueta}
      />
    </>
  )
}
