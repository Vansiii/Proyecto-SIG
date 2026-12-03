import { Download, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { useCapasExternas } from '@/features/capas-externas'
import { useCapas } from '@/features/mapa'
import Button from '@/shared/components/ui/Button.jsx'
import { Dialog } from '@/shared/components/ui/Dialog.jsx'
import { cx } from '@/shared/lib/cx.js'
import { CAPAS_PROPIAS, descargarExportacion, FORMATOS, SISTEMAS } from './exportar.js'

const Opcion = ({ tipo, nombre, name, checked, onChange, titulo, detalle, disabled }) => (
  <label
    className={cx(
      'border-border flex min-h-11 cursor-pointer items-start gap-3 rounded-md border p-3',
      checked && 'border-primary bg-azul-50',
      disabled && 'cursor-not-allowed opacity-50',
    )}
  >
    <input
      type={tipo}
      name={name}
      checked={checked}
      disabled={disabled}
      onChange={onChange}
      className="mt-1 size-4"
      aria-label={nombre}
    />
    <span>
      <span className="block font-medium">{titulo}</span>
      {detalle && <span className="text-text-muted block text-sm">{detalle}</span>}
    </span>
  </label>
)

// CU-13: elegir capas, formato y sistema de referencia, y bajar el archivo. Se monta al abrir (estado fresco).
function Formulario({ onListo }) {
  const { data: capas } = useCapas()
  const { data: externas } = useCapasExternas()
  const [elegidas, setElegidas] = useState(() => new Set(CAPAS_PROPIAS.map(([id]) => id)))
  const [formato, setFormato] = useState('shp')
  const [srid, setSrid] = useState(4326)
  const [estado, setEstado] = useState('libre') // libre | generando | error
  const [error, setError] = useState(null)

  const conteo = (id) => capas?.[id]?.features.length
  const alternar = (id) =>
    setElegidas((previo) => {
      const nuevo = new Set(previo)
      if (!nuevo.delete(id)) nuevo.add(id)
      return nuevo
    })

  async function bajar() {
    setEstado('generando')
    setError(null)
    try {
      const nombre = await descargarExportacion({ capas: elegidas, formato, srid })
      toast.success(`Descargaste ${nombre}`)
      onListo()
    } catch (e) {
      setError(e.mensaje ?? 'No pudimos generar el archivo.')
      setEstado('error')
    }
  }

  const lista = Array.isArray(externas) ? externas : []
  return (
    <div className="flex flex-col gap-5">
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-medium">Capas</legend>
        {CAPAS_PROPIAS.map(([id, nombre]) => (
          <Opcion
            key={id}
            tipo="checkbox"
            nombre={nombre}
            checked={elegidas.has(id)}
            onChange={() => alternar(id)}
            titulo={nombre}
            detalle={conteo(id) === undefined ? undefined : `${conteo(id)} elementos`}
          />
        ))}
        {lista.map((c) => (
          <Opcion
            key={c.id}
            tipo="checkbox"
            nombre={c.nombre}
            checked={elegidas.has(`ext:${c.id}`)}
            onChange={() => alternar(`ext:${c.id}`)}
            titulo={c.nombre}
            detalle={`${c.grupoOrigen ?? 'Otro grupo'} · ${c.totalEntidades.toLocaleString('es-BO')} elementos`}
          />
        ))}
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-medium">Formato</legend>
        {FORMATOS.map(([id, nombre, detalle]) => (
          <Opcion
            key={id}
            tipo="radio"
            name="formato"
            nombre={nombre}
            checked={formato === id}
            onChange={() => setFormato(id)}
            titulo={nombre}
            detalle={detalle}
          />
        ))}
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-medium">Sistema de referencia</legend>
        {SISTEMAS.map(([id, nombre, detalle]) => (
          <Opcion
            key={id}
            tipo="radio"
            name="srid"
            nombre={nombre}
            checked={(formato === 'kml' ? 4326 : srid) === id}
            disabled={formato === 'kml'}
            onChange={() => setSrid(id)}
            titulo={nombre}
            detalle={detalle}
          />
        ))}
      </fieldset>

      {estado === 'generando' && (
        <div role="status" className="flex flex-col gap-2">
          <p className="text-sm font-medium">Generando el archivo…</p>
          <div
            role="progressbar"
            aria-label="Generando el archivo"
            className="bg-surface-2 h-2 overflow-hidden rounded-full"
          >
            <div className="bg-primary h-full w-1/3 rounded-full motion-safe:animate-pulse" />
          </div>
        </div>
      )}
      {estado === 'error' && (
        <p role="alert" className="text-error text-sm">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onListo}>
          Cancelar
        </Button>
        <Button
          icon={estado === 'error' ? RefreshCw : Download}
          loading={estado === 'generando'}
          disabled={elegidas.size === 0}
          onClick={bajar}
        >
          {estado === 'error' ? 'Reintentar' : 'Descargar'}
        </Button>
      </div>
    </div>
  )
}

export default function ExportarDialog({ open, onOpenChange }) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Descargar datos"
      description="Elige las capas y el formato. Con Shapefile o File Geodatabase se abren directo en ArcMap."
      lateral
    >
      {open && <Formulario onListo={() => onOpenChange(false)} />}
    </Dialog>
  )
}
