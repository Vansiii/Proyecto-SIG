import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, RefreshCw, Save } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'
import { GeoJSON, MapContainer, TileLayer } from 'react-leaflet'
import { Link, useParams } from 'react-router'
import { toast } from 'sonner'
import { useOrgano } from '@/features/mapa'
import Button from '@/shared/components/ui/Button.jsx'
import { Dialog } from '@/shared/components/ui/Dialog.jsx'
import EmptyState from '@/shared/components/ui/EmptyState.jsx'
import Skeleton from '@/shared/components/ui/Skeleton.jsx'
import StatTile from '@/shared/components/ui/StatTile.jsx'
import { BASEMAPS } from '@/shared/config/basemaps.js'
import { CENTRO_CAMPUS, ZOOM_MAX } from '@/shared/config/constants.js'
import { TIPOS_PUNTO } from '@/shared/config/tiposOrgano.js'
import { guardarGeometria, obtenerGeometria } from './api.js'
import {
  ESTILO_ERROR,
  ESTILO_POLIGONO,
  colocarPunto,
  contar,
  leerGrupo,
  llenarGrupo,
  useLeafletDraw,
} from './useLeafletDraw.js'
import 'leaflet/dist/leaflet.css'

const ESTILO_LIMITE = { color: '#6B7489', weight: 2, dashArray: '8 6', fill: false }

// Vive dentro del MapContainer porque el hook usa `useMap`.
function Dibujo(props) {
  useLeafletDraw(props)
  return null
}

// S2: tras dibujar un punto se elige su tipo; sin elegir, el punto se descarta.
function ElegirTipoPunto({ abierto, onElegir, onCancelar }) {
  return (
    <Dialog
      open={abierto}
      onOpenChange={(o) => !o && onCancelar()}
      title="¿Qué es este punto?"
      description="Elige el tipo para que aparezca con su símbolo en el mapa."
    >
      <div className="grid grid-cols-2 gap-2">
        {Object.entries(TIPOS_PUNTO).map(([id, { etiqueta, color, Glifo }]) => (
          <button
            key={id}
            type="button"
            onClick={() => onElegir(id)}
            className="border-border hover:bg-surface-2 flex min-h-14 items-center gap-2 rounded-lg border p-2 text-left text-sm font-medium"
          >
            <span
              className="grid size-8 shrink-0 place-items-center rounded-full text-white"
              style={{ background: color }}
            >
              <Glifo aria-hidden className="size-4" />
            </span>
            {etiqueta}
          </button>
        ))}
      </div>
    </Dialog>
  )
}

function Editor({ id, geometria, organo }) {
  const qc = useQueryClient()
  const grupoRef = useRef(null)
  const erroresRef = useRef([])
  const [pendiente, setPendiente] = useState(null)
  const [conteos, setConteos] = useState({
    contornos: geometria.ambientes.features.length,
    puntos: geometria.puntos.features.length,
  })
  const [error, setError] = useState(null)
  const [superficie, setSuperficie] = useState(null)

  const alCambiar = useCallback(() => {
    setConteos(contar(grupoRef.current))
    setError(null)
    // Al corregir, se quita el rojo de las geometrías marcadas.
    for (const capa of erroresRef.current) capa.setStyle?.(ESTILO_POLIGONO)
    erroresRef.current = []
  }, [])

  const guardar = useMutation({
    mutationFn: () => guardarGeometria(id, leerGrupo(grupoRef.current).cuerpo),
    onSuccess: (r) => {
      // Se recargan las capas con los ids nuevos: sin ellos, el siguiente guardado duplicaría todo.
      llenarGrupo(grupoRef.current, r)
      setSuperficie(r.superficieTotalM2)
      setConteos(contar(grupoRef.current))
      toast.success('Geometría guardada')
      for (const k of ['capas', 'organo', 'buscar', 'admin-resumen', 'geometria'])
        qc.invalidateQueries({ queryKey: [k] })
    },
    onError: (e) => {
      // A1: se pinta de rojo la geometría que el servidor rechazó y se muestra el motivo.
      const { capasAmbientes } = leerGrupo(grupoRef.current)
      const { capa, indice } = e.campos ?? {}
      const marcada = capa === 'ambientes' ? capasAmbientes[Number(indice)] : null
      marcada?.setStyle(ESTILO_ERROR)
      erroresRef.current = marcada ? [marcada] : []
      setError(e.mensaje)
    },
  })

  const elegirTipo = (tipo) => {
    colocarPunto(grupoRef.current, pendiente, tipo)
    setPendiente(null)
    alCambiar()
  }

  const centro = organo.ubicacion
    ? [organo.ubicacion.coordinates[1], organo.ubicacion.coordinates[0]]
    : CENTRO_CAMPUS

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="border-border relative h-[65dvh] overflow-hidden rounded-xl border lg:h-[75dvh]">
        <MapContainer
          center={centro}
          zoom={organo.ubicacion ? 19 : 17}
          maxZoom={ZOOM_MAX}
          className="size-full"
        >
          {/* Satélite obligatorio en el editor (DESIGN_SYSTEM §9.1): se dibuja sobre la imagen. */}
          <TileLayer
            url={BASEMAPS.satelite.url}
            attribution={BASEMAPS.satelite.attribution}
            maxZoom={ZOOM_MAX}
          />
          {geometria.limite.features.length > 0 && (
            <GeoJSON data={geometria.limite} style={ESTILO_LIMITE} interactive={false} />
          )}
          <Dibujo
            grupoRef={grupoRef}
            inicial={geometria}
            alCrearPunto={setPendiente}
            alCambiar={alCambiar}
          />
        </MapContainer>
      </div>

      <aside className="flex flex-col gap-4" aria-label="Resumen de la geometría">
        <p className="text-text-muted text-sm">
          Usa la barra del mapa: dibuja el contorno del edificio siguiendo la imagen satelital y
          marca sus entradas, extintores y servicios. Con el lápiz mueves vértices y puntos.
        </p>
        {geometria.limite.features.length === 0 && (
          <p role="note" className="bg-aviso/15 text-aviso-fg rounded-md p-3 text-sm">
            Aún no hay límite del campus cargado: no se puede comprobar que el dibujo quede dentro.
          </p>
        )}
        <dl className="grid grid-cols-2 gap-2 text-sm">
          <div className="border-border rounded-lg border p-3">
            <dt className="text-text-muted">Contornos</dt>
            <dd className="text-2xl font-bold">{conteos.contornos}</dd>
          </div>
          <div className="border-border rounded-lg border p-3">
            <dt className="text-text-muted">Puntos</dt>
            <dd className="text-2xl font-bold">{conteos.puntos}</dd>
          </div>
        </dl>
        {error && (
          <p role="alert" className="text-error border-error rounded-md border p-3 text-sm">
            {error}
          </p>
        )}
        <Button icon={Save} loading={guardar.isPending} onClick={() => guardar.mutate()}>
          Guardar geometría
        </Button>
        {superficie !== null && (
          <div className="flex flex-col gap-2">
            <StatTile
              valor={superficie}
              etiqueta="Superficie calculada"
              unidad="m²"
              decimales={1}
            />
            <span title="Próximamente">
              <Button disabled variant="secondary" className="w-full">
                Clasificar ambiente
              </Button>
            </span>
          </div>
        )}
      </aside>

      <ElegirTipoPunto
        abierto={!!pendiente}
        onElegir={elegirTipo}
        onCancelar={() => setPendiente(null)}
      />
    </div>
  )
}

export default function EditorMapaPage() {
  const { id } = useParams()
  const { data: organo, isError: organoError } = useOrgano(id)
  const geo = useQuery({
    queryKey: ['geometria', id],
    queryFn: ({ signal }) => obtenerGeometria(id, signal),
    refetchOnMount: 'always',
    gcTime: 0,
  })
  return (
    <>
      <Link
        to="/admin/organos"
        className="text-text-muted hover:text-text mb-3 inline-flex items-center gap-1 text-sm"
      >
        <ArrowLeft aria-hidden className="size-4" /> Órganos
      </Link>
      <h1 className="font-display mb-4 text-[28px] font-semibold">
        Digitalizar{organo ? `: ${organo.nombre}` : ''}
      </h1>
      {(geo.isPending || (!organo && !organoError)) && <Skeleton className="h-[60dvh]" />}
      {(geo.isError || organoError) && (
        <div role="alert" className="flex flex-col items-center gap-3 p-6 text-center">
          <p>No pudimos abrir el editor. Revisa tu conexión o que el órgano esté activo.</p>
          <Button variant="secondary" icon={RefreshCw} onClick={() => geo.refetch()}>
            Reintentar
          </Button>
        </div>
      )}
      {geo.data && organo && <Editor key={id} id={id} geometria={geo.data} organo={organo} />}
      {geo.data && !organo && organoError && <EmptyState title="Ese órgano no existe" />}
    </>
  )
}
