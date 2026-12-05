import { useMutation, useQueries } from '@tanstack/react-query'
import L from 'leaflet'
import { CircleCheck, CircleX, Globe, Map as IconoMapa, RotateCcw, Upload } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { GeoJSON, MapContainer, useMap } from 'react-leaflet'
import { toast } from 'sonner'
import Button from '@/shared/components/ui/Button.jsx'
import CapaBase from '@/shared/components/CapaBase.jsx'
import { CENTRO_CAMPUS, ZOOM_MAX } from '@/shared/config/constants.js'
import { obtenerGeojsonCapa, publicarCapa } from './api.js'
import { textoResumen } from './revision.js'
import 'leaflet/dist/leaflet.css'

// Encuadra una sola vez, cuando llegaron todas las capas (así no deshace el zoom del usuario).
function Encuadre({ colecciones }) {
  const map = useMap()
  const listas = colecciones.every(Boolean)
  const hecho = useRef(false)
  useEffect(() => {
    if (!listas || hecho.current) return
    hecho.current = true
    const features = colecciones.flatMap((c) => c.features)
    const b = features.length && L.geoJSON({ type: 'FeatureCollection', features }).getBounds()
    if (b && b.isValid()) map.invalidateSize().fitBounds(b, { padding: [24, 24], maxZoom: 19 })
  }, [listas, colecciones, map])
  return null
}

// Contorno discontinuo: las capas de otros grupos se leen como "de otro grupo" (§2.4).
const estilo = (color) => ({
  color,
  weight: 2,
  dashArray: '6 4',
  fillColor: color,
  fillOpacity: 0.25,
})

function MapaImportadas({ capas }) {
  const consultas = useQueries({
    queries: capas.map((c) => ({
      queryKey: ['capa-externa-geojson', c.id],
      queryFn: ({ signal }) => obtenerGeojsonCapa(c.id, signal),
    })),
  })
  const colecciones = consultas.map((q) => q.data)
  return (
    <div className="border-border isolate h-80 overflow-hidden rounded-lg border md:h-96">
      <MapContainer center={CENTRO_CAMPUS} zoom={16} maxZoom={ZOOM_MAX} className="size-full">
        <CapaBase />
        {capas.map((c, i) =>
          colecciones[i] ? (
            <GeoJSON
              key={c.id}
              data={colecciones[i]}
              style={() => estilo(c.estilo?.color)}
              pointToLayer={(_, latlng) =>
                L.circleMarker(latlng, { radius: 6, ...estilo(c.estilo?.color) })
              }
              onEachFeature={(f, capa) =>
                c.campoEtiqueta &&
                f.properties?.[c.campoEtiqueta] != null &&
                capa.bindTooltip(String(f.properties[c.campoEtiqueta]))
              }
            />
          ) : null,
        )}
        <Encuadre colecciones={colecciones} />
      </MapContainer>
    </div>
  )
}

// S4: resumen con el texto de ux-patterns, «Ver en el mapa» y «Publicar en el mapa público».
export default function ResumenImportacion({ resultados, onReintentar, onOtro }) {
  const capas = resultados.filter((r) => !r.error)
  const fallidas = resultados.filter((r) => r.error)
  const [verMapa, setVerMapa] = useState(false)
  const [publicadas, setPublicadas] = useState(false)
  const publicar = useMutation({
    mutationFn: () => Promise.all(capas.map((c) => publicarCapa(c.id))),
    onSuccess: () => {
      setPublicadas(true)
      toast.success(
        capas.length === 1
          ? 'Capa publicada en el mapa público'
          : 'Capas publicadas en el mapa público',
      )
    },
    onError: () =>
      toast.error('No pudimos publicar las capas. Revisa tu conexión.', {
        action: { label: 'Reintentar', onClick: () => publicar.mutate() },
      }),
  })

  return (
    <section aria-labelledby="titulo-resumen" className="flex flex-col gap-4">
      {capas.length > 0 && (
        <div role="status" className="bg-exito/15 flex items-start gap-3 rounded-lg p-4">
          <CircleCheck aria-hidden className="text-exito-fg mt-0.5 size-6 shrink-0" />
          <div>
            <h2 id="titulo-resumen" className="font-display text-lg font-semibold">
              Importación lista
            </h2>
            <p>{textoResumen(capas)}</p>
          </div>
        </div>
      )}
      {fallidas.length > 0 && (
        <div role="alert" className="border-error flex flex-col gap-2 rounded-lg border p-4">
          <h2
            id={capas.length ? undefined : 'titulo-resumen'}
            className="flex items-center gap-2 font-semibold"
          >
            <CircleX aria-hidden className="text-error size-5" />
            {fallidas.length === 1
              ? 'Una capa no se importó'
              : `${fallidas.length} capas no se importaron`}
          </h2>
          <ul className="list-disc pl-6 text-sm">
            {fallidas.map((f) => (
              <li key={f.nombreOrigen}>
                <strong>{f.nombreOrigen}:</strong> {f.error.mensaje}
              </li>
            ))}
          </ul>
          <p className="text-text-muted text-sm">
            No quedó nada a medias de esas capas. Puedes corregirlas y reintentar.
          </p>
          <Button
            variant="secondary"
            icon={RotateCcw}
            className="self-start"
            onClick={onReintentar}
            aria-label="Reintentar: revisar y volver a importar las que fallaron"
          >
            Reintentar
          </Button>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {capas.length > 0 && (
          <>
            <Button
              icon={IconoMapa}
              variant={verMapa ? 'ghost' : 'primary'}
              onClick={() => setVerMapa((v) => !v)}
              aria-expanded={verMapa}
            >
              {verMapa ? 'Ocultar el mapa' : 'Ver en el mapa'}
            </Button>
            <Button
              icon={Globe}
              variant="secondary"
              loading={publicar.isPending}
              disabled={publicadas}
              onClick={() => publicar.mutate()}
              aria-label={
                publicadas ? 'Publicadas en el mapa público' : 'Publicar en el mapa público'
              }
            >
              {publicadas ? 'Publicadas' : 'Publicar'}
            </Button>
          </>
        )}
        <Button icon={Upload} variant="ghost" onClick={onOtro} aria-label="Importar otro archivo">
          Importar
        </Button>
      </div>
      {verMapa && <MapaImportadas capas={capas} />}
    </section>
  )
}
