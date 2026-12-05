import { useMutation, useQueries, useQueryClient } from '@tanstack/react-query'
import { MapPinPlus, Move, RefreshCw, Route, Save, Trash2, TriangleAlert, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { MapContainer } from 'react-leaflet'
import { toast } from 'sonner'
import { iconoPunto } from '@/features/digitalizacion/useLeafletDraw.js'
import L from '@/features/digitalizacion/leafletDraw.js'
import Button from '@/shared/components/ui/Button.jsx'
import { ConfirmDialog } from '@/shared/components/ui/Dialog.jsx'
import Field from '@/shared/components/ui/Field.jsx'
import Skeleton from '@/shared/components/ui/Skeleton.jsx'
import CapaBase from '@/shared/components/CapaBase.jsx'
import { CENTRO_CAMPUS, ZOOM_MAX } from '@/shared/config/constants.js'
import { TIPOS_PUNTO, TIPOS_VIA } from '@/shared/config/tiposOrgano.js'
import { cx } from '@/shared/lib/cx.js'
import * as api from './api.js'
import { nodoCercano, pegarExtremos } from './snap.js'
import 'leaflet/dist/leaflet.css'

const ROJO = '#D20A18'
// T-088: las entradas del campus (sin órgano) se revisan aquí, junto a los puntos de seguridad.
const TIPOS_SEGURIDAD = {
  extintor: 'Extintor',
  centro_medico: 'Centro médico',
  entrada: 'Entrada del campus',
}
const ESTILO_LIMITE = {
  color: '#6B7489',
  weight: 2,
  dashArray: '8 6',
  fill: false,
  interactive: false,
}
const estiloVia = ({ tipoVia, aislado }, elegido = false) => {
  const v = TIPOS_VIA[tipoVia] ?? TIPOS_VIA.peatonal
  return {
    color: aislado ? ROJO : v.color,
    weight: v.weight + (elegido ? 3 : 0),
    dashArray: v.dashArray ?? null,
    opacity: 1,
  }
}
const CLAVES = ['senderos', 'senderos-salud', 'puntos-seguridad']

const ES = L.drawLocal.draw.handlers
ES.polyline.tooltip = {
  start: 'Haz clic para empezar el sendero (se pega a los nodos)',
  cont: 'Haz clic para seguir el sendero',
  end: 'Haz clic en el último punto para terminar',
}
ES.polyline.error = '<strong>Error:</strong> el sendero no puede cruzarse'

// §7.3: con movimiento reducido el mapa salta sin animar.
const encuadrar = (mapa, capa) =>
  mapa.fitBounds(L.featureGroup([capa]).getBounds(), {
    maxZoom: 20,
    padding: [40, 40],
    animate: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  })

// Nodos de la red como L.LatLng, para el snapping.
const latlngsNodos = (salud) =>
  salud.nodos.features.map((f) => L.latLng(f.geometry.coordinates[1], f.geometry.coordinates[0]))

// ---- Capas de la red sobre el mapa (imperativas: el editor mueve vértices de estas mismas capas) ----
function useRed(mapa, datos, alElegir) {
  const capasRef = useRef(new Map())
  // Las capas se rehacen solo al cambiar los datos; el clic siempre llama a la versión actual.
  const elegirRef = useRef(alElegir)
  useEffect(() => {
    elegirRef.current = alElegir
  })
  const { senderos, salud, puntos } = datos
  useEffect(() => {
    if (!mapa || !senderos || !salud || !puntos) return
    const grupo = L.featureGroup().addTo(mapa)
    const capas = new Map()
    L.geoJSON(salud.limite, { style: ESTILO_LIMITE }).addTo(grupo)
    for (const f of senderos.features) {
      const capa = L.geoJSON(f, { style: () => estiloVia(f.properties) }).getLayers()[0]
      capa.feature = f
      // Nodo de texto, no string: Leaflet mete los strings como HTML y el nombre lo escribe un usuario.
      capa.bindTooltip(
        document.createTextNode(
          `${f.properties.nombre || 'Sendero sin nombre'} · ${TIPOS_VIA[f.properties.tipoVia]?.etiqueta}` +
            (f.properties.aislado ? ' · aislado' : ''),
        ),
        { sticky: true },
      )
      capa.on('click', () => elegirRef.current({ clase: 'sendero', f, capa }))
      capas.set(`sendero-${f.properties.idSendero}`, capa)
      grupo.addLayer(capa)
    }
    // S1: nodos pequeños; los del tramo aislado en rojo.
    for (const f of salud.nodos.features)
      L.circleMarker([f.geometry.coordinates[1], f.geometry.coordinates[0]], {
        radius: 4,
        color: '#fff',
        weight: 1.5,
        fillColor: f.properties.aislado ? ROJO : '#1D327B',
        fillOpacity: 1,
        interactive: false,
      }).addTo(grupo)
    for (const f of puntos.features) {
      const capa = L.marker([f.geometry.coordinates[1], f.geometry.coordinates[0]], {
        icon: iconoPunto(f.properties.tipo),
        title: f.properties.nombre,
      })
      capa.feature = f
      capa.on('click', () => elegirRef.current({ clase: 'punto', f, capa }))
      capas.set(`punto-${f.properties.idPunto}`, capa)
      grupo.addLayer(capa)
    }
    capasRef.current = capas
    return () => {
      mapa.removeLayer(grupo)
      capasRef.current = new Map()
    }
  }, [mapa, senderos, salud, puntos])
  return capasRef
}

// ---- Dibujo de un sendero nuevo con snapping y resaltado del nodo de destino (S2) ----
function dibujarSendero(mapa, nodos, alTerminar) {
  const handler = new L.Draw.Polyline(mapa, {
    shapeOptions: estiloVia({ tipoVia: 'peatonal' }),
    allowIntersection: false,
    showLength: true,
    metric: true,
  })
  const agregar = handler.addVertex
  handler.addVertex = function (ll) {
    return agregar.call(this, nodoCercano(mapa, ll, nodos) ?? ll)
  }
  const destino = L.circleMarker([0, 0], {
    radius: 9,
    color: '#F2B705',
    weight: 3,
    fill: false,
    interactive: false,
  })
  const mover = (e) => {
    const n = nodoCercano(mapa, e.latlng, nodos)
    if (n) destino.setLatLng(n).addTo(mapa)
    else destino.remove()
  }
  const creado = ({ layer }) => alTerminar(layer)
  const fin = () => {
    destino.remove()
    mapa.off('mousemove', mover)
    mapa.off(L.Draw.Event.CREATED, creado)
    mapa.off(L.Draw.Event.DRAWSTOP, fin)
  }
  mapa.on('mousemove', mover)
  mapa.on(L.Draw.Event.CREATED, creado)
  mapa.on(L.Draw.Event.DRAWSTOP, fin)
  handler.enable()
  return handler
}

function marcarPunto(mapa, alTerminar) {
  const handler = new L.Draw.Marker(mapa, { icon: iconoPunto('extintor') })
  const creado = ({ layer }) => alTerminar(layer)
  const fin = () => {
    mapa.off(L.Draw.Event.CREATED, creado)
    mapa.off(L.Draw.Event.DRAWSTOP, fin)
  }
  mapa.on(L.Draw.Event.CREATED, creado)
  mapa.on(L.Draw.Event.DRAWSTOP, fin)
  handler.enable()
  return handler
}

// ---- Formulario del elemento elegido (sendero o punto, nuevo o existente) ----
function FormElemento({ sel, setSel, error, guardando, onGuardar, onEliminar, onCancelar }) {
  const esSendero = sel.clase === 'sendero'
  const id = esSendero ? sel.f?.properties.idSendero : sel.f?.properties.idPunto
  const cambiar = (k) => (e) =>
    setSel((s) => ({ ...s, datos: { ...s.datos, [k]: e.target.value } }))
  const tipos = Object.keys(esSendero ? TIPOS_VIA : TIPOS_SEGURIDAD)
  const clave = esSendero ? 'tipoVia' : 'tipo'
  return (
    <form
      className="border-border bg-surface flex flex-col gap-3 rounded-xl border p-4"
      aria-label={esSendero ? 'Datos del sendero' : 'Datos del punto de seguridad'}
      onSubmit={(e) => {
        e.preventDefault()
        onGuardar()
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <h2 className="text-lg font-semibold">
          {id
            ? esSendero
              ? 'Sendero'
              : 'Punto de seguridad'
            : esSendero
              ? 'Sendero nuevo'
              : 'Punto nuevo'}
          {esSendero && sel.f?.properties.longitudM != null && (
            <span className="text-text-muted ml-2 text-sm font-normal">
              {sel.f.properties.longitudM.toLocaleString('es-BO')} m
            </span>
          )}
        </h2>
        <button
          type="button"
          onClick={onCancelar}
          aria-label="Cerrar sin guardar"
          className="hover:bg-surface-2 -m-2 grid size-11 place-items-center rounded-full"
        >
          <X aria-hidden className="size-5" />
        </button>
      </div>
      <Field
        label={esSendero ? 'Nombre (opcional)' : 'Nombre o referencia'}
        value={sel.datos.nombre}
        onChange={cambiar('nombre')}
        maxLength={80}
        required={!esSendero}
        error={error?.campos?.nombre}
      />
      <fieldset className="flex flex-col gap-1.5">
        <legend className="mb-1.5 text-sm font-medium">{esSendero ? 'Tipo de vía' : 'Tipo'}</legend>
        <div className="grid grid-cols-2 gap-2">
          {tipos.map((t) => {
            const v = esSendero ? TIPOS_VIA[t] : TIPOS_PUNTO[t]
            return (
              <label
                key={t}
                className={cx(
                  'border-border flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm',
                  'has-[:checked]:border-primary has-[:checked]:bg-primary/10 has-[:focus-visible]:ring-2',
                )}
              >
                <input
                  type="radio"
                  name={clave}
                  value={t}
                  checked={sel.datos[clave] === t}
                  onChange={cambiar(clave)}
                  className="sr-only"
                />
                {esSendero ? (
                  <svg aria-hidden width="28" height="8" className="shrink-0">
                    <line
                      x1="0"
                      y1="4"
                      x2="28"
                      y2="4"
                      stroke={v.color}
                      strokeWidth={v.weight}
                      strokeDasharray={v.dashArray}
                    />
                  </svg>
                ) : (
                  <v.Glifo aria-hidden className="size-4 shrink-0" style={{ color: v.color }} />
                )}
                {esSendero ? v.etiqueta : TIPOS_SEGURIDAD[t]}
              </label>
            )
          })}
        </div>
      </fieldset>
      {sel.aislado && (
        <p role="status" className="bg-aviso/15 text-aviso-fg flex gap-2 rounded-md p-3 text-sm">
          <TriangleAlert aria-hidden className="size-5 shrink-0" />
          Este sendero no toca la red principal: no podrá usarse en las rutas. Acerca sus extremos a
          un nodo o guárdalo así.
        </p>
      )}
      {error && (
        <p role="alert" className="text-error border-error rounded-md border p-3 text-sm">
          {error.mensaje}
        </p>
      )}
      <p className="text-text-muted text-sm">
        {esSendero
          ? 'Arrastra los vértices blancos para moverlos; los extremos se pegan al nodo más cercano.'
          : 'Arrastra el punto para moverlo.'}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" icon={Save} loading={guardando}>
          Guardar cambios
        </Button>
        {id && (
          <Button variant="ghost" icon={Trash2} onClick={onEliminar}>
            Eliminar
          </Button>
        )}
      </div>
    </form>
  )
}

// ---- S7: salud de la red ----
function PanelSalud({ salud, onIr }) {
  return (
    <section aria-labelledby="salud-titulo" className="flex flex-col gap-3">
      <h2 id="salud-titulo" className="text-lg font-semibold">
        Salud de la red
      </h2>
      <dl className="grid grid-cols-2 gap-2 text-sm">
        <div className="border-border rounded-lg border p-3">
          <dt className="text-text-muted">Longitud total</dt>
          <dd className="text-2xl font-bold tabular-nums">
            {salud.totalKm.toLocaleString('es-BO', { maximumFractionDigits: 2 })}{' '}
            <span className="text-text-muted text-sm font-semibold">km</span>
          </dd>
        </div>
        <div className="border-border rounded-lg border p-3">
          <dt className="text-text-muted">Componentes conexos</dt>
          <dd className="text-2xl font-bold tabular-nums">{salud.componentes}</dd>
        </div>
      </dl>
      {salud.aislados.length === 0 ? (
        <p className="text-text-muted text-sm">
          {salud.componentes
            ? 'Todos los tramos están conectados a la red principal.'
            : 'Aún no hay senderos: dibuja el primero.'}
        </p>
      ) : (
        <div>
          <p className="text-aviso-fg mb-2 flex items-center gap-1.5 text-sm font-medium">
            <TriangleAlert aria-hidden className="size-4" />
            {salud.aislados.length === 1
              ? '1 tramo aislado'
              : `${salud.aislados.length} tramos aislados`}
          </p>
          <ul className="flex flex-col gap-1">
            {salud.aislados.map((a) => (
              <li key={a.idSendero} className="flex items-center justify-between gap-2 text-sm">
                <span>
                  {a.nombre || `Tramo ${a.idSendero}`}{' '}
                  <span className="text-text-muted">· {Math.round(a.longitudM)} m</span>
                </span>
                <Button size="sm" variant="ghost" onClick={() => onIr(a.idSendero)}>
                  Ir al tramo
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

function Editor({ senderos, salud, puntos }) {
  const qc = useQueryClient()
  const [mapa, setMapa] = useState(null)
  const [sel, setSel] = useState(null) // {clase, f?, capa?, datos, aislado?}
  const [error, setError] = useState(null)
  const [confirmar, setConfirmar] = useState(false)
  const dibujoRef = useRef(null)
  const originalRef = useRef(null)

  const soltar = () => {
    dibujoRef.current?.disable()
    dibujoRef.current = null
    if (!sel?.capa) return
    sel.capa.editing?.disable()
    sel.capa.dragging?.disable()
    if (sel.f) {
      // Deshace lo movido sin guardar.
      if (sel.clase === 'sendero')
        sel.capa.setLatLngs(originalRef.current).setStyle(estiloVia(sel.f.properties))
      else sel.capa.setLatLng(originalRef.current)
    } else sel.capa.remove()
  }

  const elegir = ({ clase, f, capa }) => {
    soltar()
    setError(null)
    if (clase === 'sendero') {
      originalRef.current = capa.getLatLngs().map((ll) => L.latLng(ll.lat, ll.lng))
      capa.setStyle(estiloVia(f?.properties ?? { tipoVia: 'peatonal' }, true))
      capa.editing.enable()
    } else {
      originalRef.current = capa.getLatLng()
      capa.dragging.enable()
    }
    setSel({
      clase,
      f,
      capa,
      aislado: f?.properties.aislado,
      datos:
        clase === 'sendero'
          ? { nombre: f?.properties.nombre ?? '', tipoVia: f?.properties.tipoVia ?? 'peatonal' }
          : { nombre: f?.properties.nombre ?? '', tipo: f?.properties.tipo ?? 'extintor' },
    })
  }
  // Mientras hay algo elegido, la red del mapa no se rehace: un refetch (foco de ventana) quitaría la
  // capa que se está editando. Al soltar o guardar toma los datos nuevos.
  const [red, setRed] = useState({ senderos, salud, puntos })
  if (!sel && (red.senderos !== senderos || red.salud !== salud || red.puntos !== puntos))
    setRed({ senderos, salud, puntos })
  const capasRef = useRed(mapa, red, elegir)

  const terminar = () => {
    setSel(null)
    setError(null)
    for (const k of [...CLAVES, 'capas', 'admin-resumen']) qc.invalidateQueries({ queryKey: [k] })
  }

  const guardar = useMutation({
    mutationFn: () => {
      const { clase, f, capa, datos } = sel
      if (clase === 'sendero') {
        const lls = pegarExtremos(
          mapa,
          capa.getLatLngs(),
          f && originalRef.current,
          latlngsNodos(salud),
        )
        return api.guardarSendero(f?.properties.idSendero, {
          ...datos,
          geometry: { type: 'LineString', coordinates: lls.map((ll) => [ll.lng, ll.lat]) },
        })
      }
      const ll = capa.getLatLng()
      return api.guardarPunto(f?.properties.idPunto, {
        ...datos,
        geometry: { type: 'Point', coordinates: [ll.lng, ll.lat] },
      })
    },
    onSuccess: (r) => {
      sel.capa.editing?.disable()
      sel.capa.dragging?.disable()
      if (!sel.f) sel.capa.remove()
      // A1: se guarda igual y se avisa; el tramo queda en rojo en el mapa y en el panel de salud.
      if (r?.advertencias?.some((a) => a.codigo === 'SENDERO_AISLADO'))
        toast.warning('Sendero guardado, pero aislado: no podrá usarse en las rutas.')
      else
        toast.success(
          sel.clase === 'sendero' ? 'Sendero guardado; red actualizada' : 'Punto guardado',
        )
      terminar()
    },
    // A3 y validaciones: se queda en el paso 3 con el motivo.
    onError: (e) => setError(e),
  })

  const eliminar = useMutation({
    mutationFn: () =>
      api.borrar(
        sel.clase === 'sendero' ? 'senderos' : 'puntos',
        sel.f.properties[sel.clase === 'sendero' ? 'idSendero' : 'idPunto'],
      ),
    onSuccess: () => {
      setConfirmar(false)
      toast.success(
        sel.clase === 'sendero' ? 'Sendero eliminado; red actualizada' : 'Punto eliminado',
      )
      terminar()
    },
    onError: (e) => {
      setConfirmar(false)
      setError(e)
    },
  })

  const nuevo = (clase) => {
    soltar()
    setSel(null)
    setError(null)
    dibujoRef.current =
      clase === 'sendero'
        ? dibujarSendero(mapa, latlngsNodos(salud), (capa) => {
            capa.addTo(mapa)
            elegir({ clase, capa })
          })
        : marcarPunto(mapa, (capa) => {
            capa.addTo(mapa)
            elegir({ clase, capa })
          })
  }

  const irA = (idSendero) => {
    const capa = capasRef.current.get(`sendero-${idSendero}`)
    if (!capa) return
    encuadrar(mapa, capa)
    elegir({ clase: 'sendero', f: capa.feature, capa })
  }

  // Esc cancela el elemento en curso; el Esc de un diálogo solo cierra el diálogo (el foco vuelve a «Eliminar»).
  useEffect(() => {
    const tecla = (e) =>
      e.key === 'Escape' && sel && !e.target.closest?.('[role=dialog]') && (soltar(), setSel(null))
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  })

  const centro = salud.nodos.features.length
    ? L.geoJSON(salud.nodos).getBounds().getCenter()
    : CENTRO_CAMPUS

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="border-border relative h-[55dvh] overflow-hidden rounded-xl border lg:h-[75dvh]">
        <MapContainer
          ref={setMapa}
          center={centro}
          zoom={18}
          maxZoom={ZOOM_MAX}
          className="size-full"
        >
          {/* Satélite obligatorio en los editores (DESIGN_SYSTEM §9.1). */}
          <CapaBase clave="satelite" />
        </MapContainer>
      </div>

      <aside className="flex flex-col gap-4" aria-label="Red de senderos y seguridad">
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="secondary"
            icon={Route}
            onClick={() => nuevo('sendero')}
            disabled={!mapa}
          >
            Dibujar sendero
          </Button>
          <Button
            variant="secondary"
            icon={MapPinPlus}
            onClick={() => nuevo('punto')}
            title="Marcar un extintor, un centro médico o una entrada del campus"
            disabled={!mapa}
          >
            Marcar punto
          </Button>
        </div>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Elegir un elemento existente
          <select
            className="bg-surface border-border min-h-11 rounded-md border px-3 text-base font-normal"
            // Muestra lo elegido: así las flechas avanzan por la lista en vez de volver siempre al inicio.
            value={
              sel?.f
                ? `${sel.clase}-${sel.f.properties[sel.clase === 'sendero' ? 'idSendero' : 'idPunto']}`
                : ''
            }
            onChange={(e) => {
              const capa = capasRef.current.get(e.target.value)
              if (!capa) return
              encuadrar(mapa, capa)
              elegir({ clase: e.target.value.split('-')[0], f: capa.feature, capa })
            }}
          >
            <option value="">— Elige —</option>
            <optgroup label="Senderos">
              {senderos.features.map(({ properties: p }) => (
                <option key={p.idSendero} value={`sendero-${p.idSendero}`}>
                  {p.nombre || `Tramo ${p.idSendero}`} · {TIPOS_VIA[p.tipoVia]?.etiqueta}
                  {p.aislado ? ' · aislado' : ''}
                </option>
              ))}
            </optgroup>
            <optgroup label="Puntos de seguridad">
              {puntos.features.map(({ properties: p }) => (
                <option key={p.idPunto} value={`punto-${p.idPunto}`}>
                  {p.nombre} · {TIPOS_SEGURIDAD[p.tipo]}
                </option>
              ))}
            </optgroup>
          </select>
        </label>
        {salud.limite.features.length === 0 && (
          <p role="note" className="bg-aviso/15 text-aviso-fg rounded-md p-3 text-sm">
            Aún no hay límite del campus cargado: no se puede comprobar que el dibujo quede dentro.
          </p>
        )}
        {sel ? (
          <FormElemento
            sel={sel}
            setSel={setSel}
            error={error}
            guardando={guardar.isPending}
            onGuardar={() => guardar.mutate()}
            onEliminar={() => setConfirmar(true)}
            onCancelar={() => {
              soltar()
              setSel(null)
              setError(null)
            }}
          />
        ) : (
          <p className="text-text-muted flex gap-2 text-sm">
            <Move aria-hidden className="size-5 shrink-0" />
            Toca un sendero o un punto en el mapa para editarlo, o dibuja uno nuevo. Al guardar, la
            red se reconstruye y las rutas usan los cambios.
          </p>
        )}
        {error && !sel && (
          <p role="alert" className="text-error border-error rounded-md border p-3 text-sm">
            {error.mensaje}
          </p>
        )}
        <PanelSalud salud={salud} onIr={irA} />
      </aside>

      <ConfirmDialog
        open={confirmar}
        onOpenChange={setConfirmar}
        title={sel?.clase === 'sendero' ? '¿Eliminar este sendero?' : '¿Eliminar este punto?'}
        description={
          sel?.clase === 'sendero'
            ? 'Se quita de la red y las rutas dejan de pasar por él.'
            : 'Deja de mostrarse en el mapa y en las rutas.'
        }
        confirmLabel="Eliminar"
        danger
        loading={eliminar.isPending}
        onConfirm={() => eliminar.mutate()}
      />
    </div>
  )
}

export default function EditorSenderosPage() {
  const [senderos, salud, puntos] = useQueries({
    queries: [
      { queryKey: ['senderos'], queryFn: ({ signal }) => api.obtenerSenderos(signal) },
      { queryKey: ['senderos-salud'], queryFn: ({ signal }) => api.obtenerSalud(signal) },
      { queryKey: ['puntos-seguridad'], queryFn: ({ signal }) => api.obtenerPuntos(signal) },
    ],
  })
  const todas = [senderos, salud, puntos]
  return (
    <>
      <h1 className="font-display mb-4 text-[28px] font-semibold">Red de senderos y seguridad</h1>
      {todas.some((q) => q.isError) ? (
        <div role="alert" className="flex flex-col items-center gap-3 p-6 text-center">
          <p>No pudimos cargar la red. Revisa tu conexión.</p>
          <Button
            variant="secondary"
            icon={RefreshCw}
            onClick={() => todas.forEach((q) => q.refetch())}
          >
            Reintentar
          </Button>
        </div>
      ) : todas.some((q) => !q.data) ? (
        <Skeleton className="h-[60dvh]" />
      ) : (
        <Editor senderos={senderos.data} salud={salud.data} puntos={puntos.data} />
      )}
    </>
  )
}
