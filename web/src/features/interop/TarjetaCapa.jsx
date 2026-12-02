import { Hexagon, MapPin, Spline, TriangleAlert } from 'lucide-react'
import { useId } from 'react'
import { MapContainer, Rectangle, TileLayer } from 'react-leaflet'
import Field from '@/shared/components/ui/Field.jsx'
import { BASEMAPS } from '@/shared/config/basemaps.js'
import { cx } from '@/shared/lib/cx.js'
import { ENCODINGS, lejosDeSantaCruz, SRIDS } from './revision.js'
import 'leaflet/dist/leaflet.css'

const ICONOS = [
  [/Polygon|Surface/i, Hexagon, 'Polígonos'],
  [/Line|Curve/i, Spline, 'Líneas'],
  [/Point/i, MapPin, 'Puntos'],
]
const tipoDe = (t) => ICONOS.find(([re]) => re.test(t ?? '')) ?? [null, Hexagon, t || 'Geometría']

// Extensión en 4326 [minLng, minLat, maxLng, maxLat] → Leaflet [[lat, lng], [lat, lng]].
const limites = ([a, b, c, d]) => [
  [b, a],
  [d, c],
]

// Color de vista previa: el definitivo lo asigna el servidor con la paleta rotativa (§2.4).
function MiniMapa({ extension, color = '#0369A1' }) {
  if (!extension)
    return (
      <div className="bg-surface-2 text-text-muted grid h-36 place-items-center rounded-md p-3 text-center text-sm">
        Sin sistema de referencia: la ubicación se verá al importar.
      </div>
    )
  return (
    <div aria-hidden className="isolate h-36 overflow-hidden rounded-md">
      <MapContainer
        bounds={limites(extension)}
        boundsOptions={{ padding: [16, 16], maxZoom: 18 }}
        zoomControl={false}
        dragging={false}
        scrollWheelZoom={false}
        doubleClickZoom={false}
        touchZoom={false}
        keyboard={false}
        attributionControl={false}
        className="size-full"
      >
        <TileLayer url={BASEMAPS.claro.url} />
        <Rectangle
          bounds={limites(extension)}
          pathOptions={{ color, weight: 2, dashArray: '6 4' }}
        />
      </MapContainer>
    </div>
  )
}

function Selector({ label, value, onChange, children, help }) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-describedby={help ? `${id}-h` : undefined}
        className="bg-surface text-text border-border min-h-11 rounded-md border px-3 text-base"
      >
        {children}
      </select>
      {help && (
        <p id={`${id}-h`} className="text-text-muted text-sm">
          {help}
        </p>
      )}
    </div>
  )
}

// S2: una tarjeta por capa del análisis. `pedido` es lo que se mandará a importar.
export default function TarjetaCapa({
  capa,
  pedido,
  onCambiar,
  encoding,
  onEncoding,
  grupos,
  errores = {},
}) {
  const [, Icono, etiquetaTipo] = tipoDe(capa.tipoGeometria)
  const idLista = useId()
  const idTitulo = useId()
  // Los campos de sistema de ArcMap (Shape_Length, OBJECTID…) no ayudan a reconocer la capa.
  const columnas = capa.campos
    .map((c) => c.nombre)
    .filter((n) => !/^(shape_|objectid$|fid$|globalid$)/i.test(n))
    .slice(0, 6)
  const aviso = lejosDeSantaCruz(capa.extension)
  return (
    <article
      aria-labelledby={idTitulo}
      className={cx(
        'border-border bg-surface shadow-1 flex flex-col gap-4 rounded-lg border p-4 transition-opacity duration-150',
        !pedido.elegida && 'opacity-60',
      )}
    >
      <header className="flex flex-wrap items-start gap-3">
        <span className="bg-azul-100 text-azul-800 grid size-10 shrink-0 place-items-center rounded-full">
          <Icono aria-hidden className="size-5" strokeWidth={1.75} />
        </span>
        <div className="min-w-0 flex-1 basis-40">
          <h3 id={idTitulo} className="font-display text-lg font-semibold break-words">
            {capa.nombre}
          </h3>
          <p className="text-text-muted text-sm">
            {etiquetaTipo} · {(capa.total ?? 0).toLocaleString('es-BO')} elementos ·{' '}
            {capa.srid ? `EPSG:${capa.srid}` : 'sin sistema de referencia'}
          </p>
        </div>
        <label className="flex min-h-11 basis-full items-center gap-2 text-sm font-medium sm:basis-auto">
          <input
            type="checkbox"
            className="accent-primary size-5"
            checked={pedido.elegida}
            onChange={(e) => onCambiar({ elegida: e.target.checked })}
          />
          Importar esta capa
        </label>
      </header>

      {aviso && (
        <p
          role="status"
          className="bg-aviso/15 text-aviso-fg flex items-start gap-2 rounded-md p-3 text-sm"
        >
          <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          ¿SRID correcto? La capa cae lejos de Santa Cruz. Revisa el sistema de referencia con el
          otro grupo.
        </p>
      )}

      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <MiniMapa extension={capa.extension} />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="text-text-muted mb-1 text-left text-xs">
              Vista previa (5 filas)
            </caption>
            <thead>
              <tr>
                {columnas.map((c) => (
                  <th
                    key={c}
                    scope="col"
                    className="border-border border-b px-2 py-1 font-medium whitespace-nowrap"
                  >
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {capa.muestra.map((fila, i) => (
                <tr key={i} className="border-border border-b last:border-0">
                  {columnas.map((c) => (
                    <td key={c} className="max-w-48 truncate px-2 py-1">
                      {fila[c] ?? <span className="text-text-muted italic">sin dato</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {pedido.elegida && (
        <div className="grid gap-3 sm:grid-cols-2">
          <Field
            label="Nombre de la capa"
            value={pedido.nombre}
            maxLength={120}
            error={errores.nombre}
            onChange={(e) => onCambiar({ nombre: e.target.value })}
          />
          <Field
            label="Grupo de origen"
            placeholder="Grupo 4 · Módulo de Facultades"
            value={pedido.grupoOrigen}
            maxLength={120}
            list={idLista}
            error={errores.grupoOrigen}
            onChange={(e) => onCambiar({ grupoOrigen: e.target.value })}
          />
          <datalist id={idLista}>
            {grupos.map((g) => (
              <option key={g} value={g} />
            ))}
          </datalist>
          <Selector
            label="Campo etiqueta"
            value={pedido.campoEtiqueta}
            onChange={(v) => onCambiar({ campoEtiqueta: v })}
            help="El texto que se verá al tocar un elemento en el mapa."
          >
            <option value="">Sin etiqueta</option>
            {capa.campos.map((c) => (
              <option key={c.nombre} value={c.nombre}>
                {c.alias && c.alias !== c.nombre ? `${c.nombre} (${c.alias})` : c.nombre}
              </option>
            ))}
          </Selector>
          <Selector
            label="Codificación de los textos"
            value={encoding}
            onChange={onEncoding}
            help="¿Tildes rotas en la vista previa? Cambia la codificación y se vuelve a analizar."
          >
            <option value="">Automática (la del archivo)</option>
            {ENCODINGS.map((e) => (
              <option key={e} value={e}>
                {e}
              </option>
            ))}
          </Selector>
          {!capa.srid && (
            <Selector
              label="Sistema de referencia (SRID)"
              value={String(pedido.sridSiFalta)}
              onChange={(v) => onCambiar({ sridSiFalta: Number(v) })}
              help="El archivo no trae .prj. Si es de la UAGRM, casi seguro es UTM 20S."
            >
              {SRIDS.map(([s, t]) => (
                <option key={s} value={s}>
                  {t}
                </option>
              ))}
            </Selector>
          )}
        </div>
      )}
    </article>
  )
}
