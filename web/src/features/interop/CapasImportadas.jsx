import { Pencil, Trash2, Upload } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { useActualizarCapa, useCapasExternas, useEliminarCapa } from '@/features/capas-externas'
import Button from '@/shared/components/ui/Button.jsx'
import { ConfirmDialog } from '@/shared/components/ui/Dialog.jsx'
import EmptyState from '@/shared/components/ui/EmptyState.jsx'
import Skeleton from '@/shared/components/ui/Skeleton.jsx'
import Switch from '@/shared/components/ui/Switch.jsx'
import EditorCapa from './EditorCapa.jsx'

const FORMATOS = {
  filegdb: 'File Geodatabase',
  shapefile: 'Shapefile',
  mpk: 'Map Package',
  lpk: 'Layer Package',
  kml: 'KML',
  geojson: 'GeoJSON',
  csv: 'CSV',
}
const fecha = (iso) =>
  new Date(iso).toLocaleDateString('es-BO', { day: 'numeric', month: 'short', year: 'numeric' })

function Tarjeta({ capa, onEditar, onEliminar }) {
  const actualizar = useActualizarCapa()
  const color = capa.estilo?.color
  return (
    <li className="border-border bg-surface shadow-1 flex flex-col gap-3 rounded-lg border p-4">
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className="mt-1 size-5 shrink-0 rounded border-2 border-dashed"
          style={{ borderColor: color, background: `${color}33` }}
        />
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold break-words">{capa.nombre}</h3>
          <p className="text-text-muted text-sm">
            {capa.grupoOrigen ?? 'Sin grupo de origen'} · {FORMATOS[capa.formatoOrigen]}
            {capa.sridOrigen ? ` · EPSG:${capa.sridOrigen}` : ''}
          </p>
          <p className="text-text-muted text-sm">
            {capa.totalEntidades.toLocaleString('es-BO')}{' '}
            {capa.totalEntidades === 1 ? 'elemento' : 'elementos'} · importada el{' '}
            {fecha(capa.importadoEn)}
            {capa.importadoPor ? ` por ${capa.importadoPor}` : ''}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Switch
          label="Visible en el mapa público"
          checked={capa.visiblePublico}
          disabled={actualizar.isPending}
          onCheckedChange={(visiblePublico) =>
            actualizar.mutate(
              { id: capa.id, cambios: { visiblePublico } },
              {
                onSuccess: () =>
                  toast.success(visiblePublico ? 'Capa publicada' : 'Capa oculta del mapa público'),
                onError: (e) => toast.error(e.mensaje ?? 'No pudimos cambiar la visibilidad.'),
              },
            )
          }
        />
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="sm"
            icon={Pencil}
            aria-label={`Editar ${capa.nombre}`}
            onClick={() => onEditar(capa)}
          >
            Editar
          </Button>
          <Button
            variant="ghost"
            size="sm"
            icon={Trash2}
            aria-label={`Eliminar ${capa.nombre}`}
            onClick={() => onEliminar(capa)}
          >
            Eliminar
          </Button>
        </div>
      </div>
    </li>
  )
}

// T-073 S1/S3/S4: capas ya importadas con su interruptor, edición y borrado confirmado.
export default function CapasImportadas({ onImportar }) {
  const { data, isPending, isError, refetch } = useCapasExternas()
  const eliminar = useEliminarCapa()
  const [editando, setEditando] = useState(null)
  const [porBorrar, setPorBorrar] = useState(null)

  return (
    <section aria-labelledby="capas-importadas" className="flex flex-col gap-3">
      <h2 id="capas-importadas" className="font-display text-xl font-semibold">
        Capas importadas
      </h2>
      {isPending ? (
        <Skeleton className="h-28" />
      ) : isError ? (
        <div role="alert" className="flex items-center gap-3">
          <p>No pudimos cargar las capas.</p>
          <Button variant="glass" size="sm" onClick={() => refetch()}>
            Reintentar
          </Button>
        </div>
      ) : data.length === 0 ? (
        <EmptyState
          title="Aún no hay capas de otros grupos"
          action={
            <Button icon={Upload} onClick={onImportar} aria-label="Importar desde ArcMap">
              Importar
            </Button>
          }
        >
          Cuando importes un archivo de ArcMap sus capas aparecerán aquí.
        </EmptyState>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {data.map((c) => (
            <Tarjeta key={c.id} capa={c} onEditar={setEditando} onEliminar={setPorBorrar} />
          ))}
        </ul>
      )}

      <EditorCapa capa={editando} onCerrar={() => setEditando(null)} />
      <ConfirmDialog
        open={!!porBorrar}
        onOpenChange={(abierto) => !abierto && setPorBorrar(null)}
        title={`¿Eliminar «${porBorrar?.nombre ?? ''}»?`}
        description={`Se eliminarán ${porBorrar?.totalEntidades.toLocaleString('es-BO')} elementos. Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        danger
        loading={eliminar.isPending}
        onConfirm={() =>
          eliminar.mutate(porBorrar.id, {
            onSuccess: () => {
              toast.success('Capa eliminada')
              setPorBorrar(null)
            },
            onError: (e) => toast.error(e.mensaje ?? 'No pudimos eliminar la capa.'),
          })
        }
      />
    </section>
  )
}
