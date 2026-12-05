import { Check, Download, Upload } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import Button from '@/shared/components/ui/Button.jsx'
import { cx } from '@/shared/lib/cx.js'
import { useQueryClient } from '@tanstack/react-query'
import { invalidarCapasExternas } from '@/features/capas-externas'
import { analizarArchivo, importarCapas } from './api.js'
import CapasImportadas from './CapasImportadas.jsx'
import ExportarDialog from './ExportarDialog.jsx'
import Dropzone from './Dropzone.jsx'
import ResumenImportacion from './ResumenImportacion.jsx'
import { gruposUsados, pedidoInicial, recordarGrupos } from './revision.js'
import TarjetaCapa from './TarjetaCapa.jsx'

const PASOS = ['Subir', 'Analizar', 'Revisar capas', 'Importar']
const INDICE = { subir: 0, analizar: 1, revisar: 2, importar: 3, listo: 4 }

function Stepper({ paso }) {
  const actual = INDICE[paso]
  return (
    <ol
      aria-label="Pasos de la importación"
      className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm"
    >
      {PASOS.map((p, i) => {
        const hecho = i < actual
        return (
          <li
            key={p}
            aria-current={i === actual ? 'step' : undefined}
            className="flex items-center gap-2"
          >
            <span
              className={cx(
                'grid size-7 place-items-center rounded-full text-xs font-semibold transition-colors duration-150',
                hecho
                  ? 'bg-exito text-white'
                  : i === actual
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-2 text-text-muted',
              )}
            >
              {hecho ? <Check aria-hidden className="size-4" /> : i + 1}
            </span>
            <span className={cx(i === actual ? 'font-semibold' : 'text-text-muted')}>
              {p}
              {hecho && <span className="sr-only"> (hecho)</span>}
            </span>
            {i < PASOS.length - 1 && (
              <span aria-hidden className="bg-border mx-1 hidden h-px w-6 sm:block" />
            )}
          </li>
        )
      })}
    </ol>
  )
}

function Progreso({ valor, texto }) {
  return (
    <div className="flex flex-col gap-2" role="status">
      <p className="text-sm font-medium">{texto}</p>
      <div
        role="progressbar"
        aria-label={texto}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={valor == null ? undefined : Math.round(valor * 100)}
        className="bg-surface-2 h-2 overflow-hidden rounded-full"
      >
        <div
          className={cx(
            'bg-primary h-full rounded-full transition-[width] duration-150',
            valor == null && 'w-1/3 motion-safe:animate-pulse',
          )}
          style={valor == null ? undefined : { width: `${Math.round(valor * 100)}%` }}
        />
      </div>
    </div>
  )
}

// `capas[2].nombre` → { 2: { nombre } } para mostrar el error en su tarjeta.
const erroresPorCapa = (campos = {}) =>
  Object.entries(campos).reduce((acc, [k, v]) => {
    const m = /^capas\[(\d+)\]\.(\w+)$/.exec(k)
    if (m) (acc[m[1]] ??= {})[m[2]] = v
    return acc
  }, {})

// CU-12 pasos 1–5 (T-071): Dropzone → stepper Subir → Analizar → Revisar capas → Importar → resumen.
export default function CapasArcmapPage() {
  const [paso, setPaso] = useState('subir')
  const [exportando, setExportando] = useState(false)
  const [archivo, setArchivo] = useState(null)
  const [progreso, setProgreso] = useState(0)
  const [error, setError] = useState(null)
  const [analisis, setAnalisis] = useState(null)
  const [pedidos, setPedidos] = useState({})
  const [encoding, setEncoding] = useState('')
  const [errores, setErrores] = useState({})
  const [resultados, setResultados] = useState(null)
  const [ocupado, setOcupado] = useState(false)
  const cliente = useQueryClient()
  const titulo = useRef(null)
  const revision = useRef(null)

  // Al terminar el análisis la Dropzone desaparece: el foco pasa al resumen del archivo, no se pierde.
  useEffect(() => {
    if (analisis && document.activeElement === document.body) revision.current?.focus()
  }, [analisis])

  async function analizar(f, enc = encoding) {
    setArchivo(f)
    setError(null)
    setPaso('subir')
    setProgreso(0)
    setOcupado(true)
    try {
      const r = await analizarArchivo(f, {
        encoding: enc || undefined,
        onProgreso: (v) => {
          setProgreso(v)
          if (v >= 1) setPaso('analizar')
        },
      })
      setAnalisis(r)
      // Reanalizar (A3) conserva lo que el admin ya escribió en cada capa.
      setPedidos((prev) =>
        Object.fromEntries(r.capas.map((c) => [c.nombre, prev[c.nombre] ?? pedidoInicial(c)])),
      )
      setErrores({})
      setPaso('revisar')
    } catch (e) {
      setAnalisis(null)
      setError(e.mensaje ?? 'No pudimos analizar el archivo.')
      setPaso('subir')
    }
    setOcupado(false)
  }

  const elegidas = analisis?.capas.filter((c) => pedidos[c.nombre]?.elegida) ?? []

  async function importar() {
    const cuerpo = {
      idCarga: analisis.idCarga,
      capas: elegidas.map((c) => {
        const p = pedidos[c.nombre]
        return {
          nombreOrigen: c.nombre,
          nombre: p.nombre.trim(),
          grupoOrigen: p.grupoOrigen.trim() || undefined,
          campoEtiqueta: p.campoEtiqueta || null,
          ...(c.srid ? {} : { sridSiFalta: p.sridSiFalta }),
        }
      }),
    }
    setPaso('importar')
    setOcupado(true)
    try {
      const r = await importarCapas(cuerpo)
      recordarGrupos(cuerpo.capas.map((c) => c.grupoOrigen))
      invalidarCapasExternas(cliente)
      setResultados(r)
      setPaso('listo')
    } catch (e) {
      if (e.codigo === 'IMPORTACION_FALLIDA') {
        setResultados(
          Object.entries(e.campos).map(([nombreOrigen, mensaje]) => ({
            nombreOrigen,
            error: { mensaje },
          })),
        )
        setPaso('listo')
      } else if (e.codigo === 'CARGA_VENCIDA') {
        setAnalisis(null)
        setError(e.mensaje)
        setPaso('subir')
      } else {
        // Los índices de `capas[i]` son los del pedido: se pasan a la capa del análisis.
        const porIndice = erroresPorCapa(e.campos)
        setErrores(
          Object.fromEntries(Object.entries(porIndice).map(([i, v]) => [elegidas[i]?.nombre, v])),
        )
        setPaso('revisar')
        toast.error(e.mensaje ?? 'No pudimos importar las capas.')
      }
    }
    setOcupado(false)
    titulo.current?.focus()
  }

  // Tras una importación parcial: quedan elegidas solo las que fallaron (la carga sigue en el servidor).
  function reintentar() {
    const fallidas = new Set(resultados.filter((r) => r.error).map((r) => r.nombreOrigen))
    setPedidos((p) =>
      Object.fromEntries(
        Object.entries(p).map(([k, v]) => [k, { ...v, elegida: fallidas.has(k) }]),
      ),
    )
    setResultados(null)
    setPaso('revisar')
  }

  function otro() {
    setArchivo(null)
    setAnalisis(null)
    setPedidos({})
    setResultados(null)
    setEncoding('')
    setError(null)
    setPaso('subir')
  }

  const grupos = gruposUsados()

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 p-4 md:p-6">
      <header className="flex flex-col gap-3">
        <h1
          ref={titulo}
          tabIndex={-1}
          className="font-display text-2xl font-semibold outline-none md:text-3xl"
        >
          Capas ArcMap
        </h1>
        <p className="text-text-muted max-w-prose">
          Importa las capas que te pasaron otros grupos (.gdb, shapefile, .mpk, .lpk, KML, GeoJSON o
          CSV). Se reproyectan a WGS 84 y quedan sin publicar hasta que lo decidas.
        </p>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Stepper paso={paso} />
          <Button
            variant="glass"
            size="sm"
            icon={Upload}
            onClick={() => setExportando(true)}
            aria-label="Exportar para ArcMap"
          >
            Exportar
          </Button>
        </div>
        <ExportarDialog open={exportando} onOpenChange={setExportando} />
      </header>

      {paso === 'listo' ? (
        <ResumenImportacion resultados={resultados} onReintentar={reintentar} onOtro={otro} />
      ) : (
        <>
          {!analisis && (
            <Dropzone onArchivo={(f) => analizar(f)} error={error} deshabilitada={ocupado} />
          )}
          {ocupado && paso !== 'importar' && (
            <Progreso
              valor={paso === 'subir' ? progreso : null}
              texto={
                paso === 'subir'
                  ? `Subiendo «${archivo?.name}»…`
                  : 'Analizando las capas del archivo…'
              }
            />
          )}
          {analisis && (
            <section aria-label="Revisar capas" className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p ref={revision} tabIndex={-1} className="outline-none">
                  <strong>{archivo?.name}</strong>: {analisis.capas.length}{' '}
                  {analisis.capas.length === 1 ? 'capa con geometría' : 'capas con geometría'}.
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={otro}
                  disabled={ocupado}
                  aria-label="Cambiar de archivo"
                >
                  Cambiar
                </Button>
              </div>
              {analisis.omitidas.length > 0 && (
                <p className="text-text-muted text-sm">
                  Se omiten: {analisis.omitidas.map((o) => `${o.nombre} (${o.motivo})`).join(', ')}.
                </p>
              )}
              {analisis.capas.map((c) => (
                <TarjetaCapa
                  key={c.nombre}
                  capa={c}
                  pedido={pedidos[c.nombre]}
                  onCambiar={(cambio) =>
                    setPedidos((p) => ({ ...p, [c.nombre]: { ...p[c.nombre], ...cambio } }))
                  }
                  encoding={encoding}
                  onEncoding={(e) => {
                    setEncoding(e)
                    analizar(archivo, e)
                  }}
                  grupos={grupos}
                  errores={errores[c.nombre]}
                />
              ))}
              {paso === 'importar' && (
                <Progreso valor={null} texto="Importando: reproyectando y guardando…" />
              )}
              <div className="bg-bg/90 border-border sticky bottom-0 flex flex-wrap items-center justify-end gap-3 border-t py-3 backdrop-blur">
                <p className="text-text-muted mr-auto text-sm">
                  {elegidas.length} de {analisis.capas.length} capas elegidas
                </p>
                <Button
                  icon={Download}
                  loading={paso === 'importar'}
                  disabled={
                    !elegidas.length ||
                    ocupado ||
                    elegidas.some((c) => !pedidos[c.nombre].nombre.trim())
                  }
                  onClick={importar}
                >
                  {elegidas.length === 1 ? 'Importar 1 capa' : `Importar ${elegidas.length} capas`}
                </Button>
              </div>
            </section>
          )}
        </>
      )}
      <CapasImportadas onImportar={() => titulo.current?.focus()} />
    </div>
  )
}
