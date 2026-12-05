import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  FileSpreadsheet,
  FileText,
  Landmark,
  Printer,
  RefreshCw,
  Ruler,
  Shapes,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import Button from '@/shared/components/ui/Button.jsx'
import EmptyState from '@/shared/components/ui/EmptyState.jsx'
import Skeleton from '@/shared/components/ui/Skeleton.jsx'
import StatTile, { useContador } from '@/shared/components/ui/StatTile.jsx'
import { CLASES } from '@/shared/config/ambientes.js'
import { TIPOS_ORGANO } from '@/shared/config/tiposOrgano.js'
import { useExportar, useInfraestructura } from './api.js'
import LogoUagrm from '@/shared/components/ui/LogoUagrm.jsx'

const vacio = (v) => v == null || v === '' || (Array.isArray(v) && v.length === 0)
const SinDato = () => <span className="text-text-muted whitespace-nowrap italic">sin dato</span>
const m2 = (n) => n.toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const clases = (f) => f.clasificaciones?.map((c) => CLASES[c]?.etiqueta ?? c).join(', ')

// [clave, título, valor para ordenar]; el orden por defecto es el del servidor (por tipo, S2).
const COLUMNAS = [
  ['nombre', 'Órgano', (f) => f.nombre],
  ['tipo', 'Tipo', (f) => TIPOS_ORGANO[f.tipo]?.etiqueta],
  ['bloque', 'Bloque', (f) => f.bloque],
  ['responsable', 'Responsable', (f) => f.responsable],
  ['horario', 'Horario', (f) => f.horario],
  ['superficieM2', 'Superficie (m²)', (f) => f.superficieM2],
  ['clasificaciones', 'Clasificación', clases],
]

// Sin dato siempre al final, en los dos sentidos.
function ordenar(filas, { col, dir }) {
  const valor = COLUMNAS.find(([c]) => c === col)[2]
  return [...filas].sort((a, b) => {
    const [x, y] = [valor(a), valor(b)]
    if (vacio(x) || vacio(y)) return vacio(x) - vacio(y)
    const r = typeof x === 'number' ? x - y : String(x).localeCompare(String(y), 'es')
    return dir === 'asc' ? r : -r
  })
}

function claseMasComun(filas) {
  const n = {}
  filas.forEach((f) => f.clasificaciones?.forEach((c) => (n[c] = (n[c] ?? 0) + 1)))
  const mejor = Object.keys(CLASES).reduce((m, c) => ((n[c] ?? 0) > (n[m] ?? 0) ? c : m))
  return n[mejor] ? CLASES[mejor].etiqueta : 'sin dato'
}

function Total({ valor }) {
  const texto = useContador(valor, 2)
  return (
    <span aria-label={`${m2(valor)} m²`} className="tabular-nums">
      {texto}
    </span>
  )
}

function Filtro({ etiqueta, valor, onChange, opciones }) {
  return (
    <label className="flex flex-col gap-1 text-sm font-medium">
      {etiqueta}
      <select
        value={valor}
        onChange={(e) => onChange(e.target.value)}
        className="border-border bg-surface min-h-11 rounded-md border px-3"
      >
        <option value="">Todos</option>
        {opciones.map(([v, t]) => (
          <option key={v} value={v}>
            {t}
          </option>
        ))}
      </select>
    </label>
  )
}

export default function TablaInfraestructuraPage() {
  const { data, isPending, isError, refetch, isFetching } = useInfraestructura()
  const [tipo, setTipo] = useState('')
  const [clase, setClase] = useState('')
  const [orden, setOrden] = useState(null) // { col, dir } | null
  const exportar = useExportar()

  const filas = useMemo(() => {
    const f = (data?.filas ?? []).filter(
      (r) => (!tipo || r.tipo === tipo) && (!clase || r.clasificaciones?.includes(clase)),
    )
    return orden ? ordenar(f, orden) : f
  }, [data, tipo, clase, orden])
  const filtrado = tipo || clase
  // ponytail: con filtro, el pie suma las filas visibles; sin filtro, el total que calculó PostGIS.
  const total = filtrado ? filas.reduce((s, f) => s + (f.superficieM2 ?? 0), 0) : data?.totalM2

  const alternar = (col) =>
    setOrden((o) =>
      o?.col === col && o.dir === 'asc' ? { col, dir: 'desc' } : { col, dir: 'asc' },
    )

  return (
    <>
      <div className="mb-1 hidden items-center gap-3 print:flex">
        <LogoUagrm fondo="claro" />
        <div className="border-rojo-600 border-l-2 pl-2 leading-tight">
          <p className="font-display font-semibold">UAGRM · Órganos Especiales</p>
          <p className="text-text-muted text-sm">
            Generado el {new Date().toLocaleDateString('es-BO', { dateStyle: 'long' })}
          </p>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-[28px] font-semibold">Tabla de infraestructura</h1>
        {data?.filas.length > 0 && (
          <div className="ml-auto flex flex-wrap gap-2 print:hidden">
            {[
              ['pdf', 'PDF', FileText],
              ['xlsx', 'Excel', FileSpreadsheet],
            ].map(([f, texto, icono]) => (
              <Button
                key={f}
                variant="secondary"
                icon={icono}
                loading={exportar.isPending && exportar.variables === f}
                disabled={exportar.isPending}
                onClick={() => exportar.mutate(f)}
              >
                {/* Bajo lg, «PDF»/«Excel» a la vista; el nombre accesible es el completo. */}
                <span>
                  <span className="sr-only lg:not-sr-only">Exportar</span> {texto}
                </span>
              </Button>
            ))}
            <Button variant="ghost" icon={Printer} onClick={() => window.print()}>
              <span className="sr-only lg:not-sr-only">Imprimir</span>
            </Button>
          </div>
        )}
      </div>

      {isPending && (
        <div aria-busy className="flex flex-col gap-2">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-12" />
          ))}
        </div>
      )}
      {isError && (
        <div role="alert" className="flex flex-col items-center gap-3 p-6 text-center">
          <p>No pudimos cargar la tabla. Revisa tu conexión.</p>
          <Button
            variant="secondary"
            icon={RefreshCw}
            loading={isFetching}
            onClick={() => refetch()}
          >
            Reintentar
          </Button>
        </div>
      )}
      {data?.filas.length === 0 && (
        <EmptyState
          title="No hay órganos registrados"
          action={
            <Link to="/admin/organos">
              <Button variant="secondary">Registrar un órgano</Button>
            </Link>
          }
        >
          La tabla se genera cuando exista al menos un órgano activo.
        </EmptyState>
      )}

      {data?.filas.length > 0 && (
        <>
          <ul className="mb-4 grid gap-3 xl:grid-cols-3 print:grid-cols-3">
            <li>
              <StatTile valor={data.filas.length} etiqueta="Órganos" icon={Landmark} />
            </li>
            <li>
              <StatTile
                valor={data.totalM2}
                etiqueta="Superficie total"
                unidad="m²"
                icon={Ruler}
                decimales={2}
              />
            </li>
            <li>
              <StatTile
                valor={claseMasComun(data.filas)}
                etiqueta="Clase más común"
                icon={Shapes}
              />
            </li>
          </ul>

          <div className="mb-3 flex flex-wrap items-end gap-3 print:hidden">
            <Filtro
              etiqueta="Tipo de órgano"
              valor={tipo}
              onChange={setTipo}
              opciones={Object.entries(TIPOS_ORGANO).map(([v, t]) => [v, t.etiqueta])}
            />
            <Filtro
              etiqueta="Clasificación"
              valor={clase}
              onChange={setClase}
              opciones={Object.entries(CLASES).map(([v, c]) => [v, c.etiqueta])}
            />
            {filtrado && (
              <Button
                variant="ghost"
                aria-label="Limpiar filtros"
                onClick={() => (setTipo(''), setClase(''))}
              >
                Limpiar
              </Button>
            )}
          </div>

          <div className="border-border bg-surface max-h-[70vh] overflow-auto rounded-lg border print:max-h-none print:overflow-visible">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">
                Órganos especiales con su ubicación, responsable, horario, superficie y
                clasificación
              </caption>
              <thead className="text-text-muted">
                <tr>
                  {COLUMNAS.map(([col, titulo]) => {
                    const activo = orden?.col === col
                    const Flecha = !activo ? ArrowUpDown : orden.dir === 'asc' ? ArrowUp : ArrowDown
                    return (
                      <th
                        key={col}
                        scope="col"
                        aria-sort={
                          activo ? (orden.dir === 'asc' ? 'ascending' : 'descending') : 'none'
                        }
                        className="bg-surface-2 sticky top-0 z-10 px-3 py-2 font-semibold whitespace-nowrap"
                      >
                        <button
                          type="button"
                          onClick={() => alternar(col)}
                          className="hover:text-text inline-flex min-h-9 items-center gap-1"
                        >
                          {titulo}
                          <Flecha aria-hidden className="size-3.5 print:hidden" />
                        </button>
                      </th>
                    )
                  })}
                </tr>
              </thead>
              <tbody>
                {filas.length === 0 && (
                  <tr>
                    <td colSpan={COLUMNAS.length} className="text-text-muted px-3 py-6 text-center">
                      Ningún órgano coincide con los filtros.
                    </td>
                  </tr>
                )}
                {filas.map((f) => {
                  const t = TIPOS_ORGANO[f.tipo]
                  return (
                    <tr key={f.idOrgano} className="border-border hover:bg-surface-2 border-t">
                      <th scope="row" className="px-3 py-2">
                        <span className="flex items-center gap-2 font-medium">
                          <span
                            className="grid size-8 shrink-0 place-items-center rounded-full text-white print:hidden"
                            style={{ background: t?.color }}
                          >
                            {t && <t.Glifo aria-hidden className="size-4" />}
                          </span>
                          {f.nombre}
                        </span>
                      </th>
                      <td className="px-3 py-2">{t?.etiqueta ?? f.tipo}</td>
                      {['bloque', 'responsable', 'horario'].map((c) => (
                        <td key={c} className="px-3 py-2">
                          {vacio(f[c]) ? <SinDato /> : f[c]}
                        </td>
                      ))}
                      <td className="px-3 py-2 text-right tabular-nums">
                        {vacio(f.superficieM2) ? <SinDato /> : m2(f.superficieM2)}
                      </td>
                      <td className="px-3 py-2">
                        {vacio(f.clasificaciones) ? <SinDato /> : clases(f)}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
              <tfoot>
                <tr className="border-azul-800 bg-azul-100 text-azul-950 border-t-2 font-semibold">
                  <th scope="row" colSpan={5} className="px-3 py-3">
                    {filtrado ? `Superficie total (${filas.length} filtrados)` : 'Superficie total'}
                  </th>
                  <td className="px-3 py-3 text-right text-base">
                    <Total valor={total} /> m²
                  </td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        </>
      )}
    </>
  )
}
