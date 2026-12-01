import { Pencil, Plus, RefreshCw, RotateCcw, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import Badge from '@/shared/components/ui/Badge.jsx'
import Button from '@/shared/components/ui/Button.jsx'
import { ConfirmDialog } from '@/shared/components/ui/Dialog.jsx'
import EmptyState from '@/shared/components/ui/EmptyState.jsx'
import Skeleton from '@/shared/components/ui/Skeleton.jsx'
import { TIPOS_ORGANO } from '@/shared/config/tiposOrgano.js'
import FormOrgano from './FormOrgano.jsx'
import { useDarDeBaja, useGuardarOrgano, useOrganosAdmin } from './useOrganosAdmin.js'

const fecha = (iso) => (iso ? new Date(iso).toLocaleDateString('es-BO') : '—')
export default function OrganosPage() {
  const { data, isPending, isError, refetch, isFetching } = useOrganosAdmin()
  const baja = useDarDeBaja()
  const reactivar = useGuardarOrgano()
  const [verInactivos, setVerInactivos] = useState(false)
  const [formulario, setFormulario] = useState(null) // { organo } | null
  const [aBajar, setABajar] = useState(null)

  const filas = (data ?? []).filter((o) => verInactivos || o.estado === 'activo')

  const confirmarBaja = () =>
    baja.mutate(aBajar.idOrgano, {
      onSuccess: () => {
        toast.success('Órgano dado de baja')
        setABajar(null)
      },
      onError: (e) => toast.error(e.mensaje),
    })
  const volverAActivar = (o) =>
    reactivar.mutate(
      {
        id: o.idOrgano,
        datos: {
          nombre: o.nombre,
          tipo: o.tipoOrgano,
          descripcion: o.descripcion,
          estado: 'activo',
        },
      },
      {
        onSuccess: () => toast.success('Órgano reactivado'),
        onError: (e) => toast.error(e.mensaje),
      },
    )

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-[28px] font-semibold">Órganos especiales</h1>
        <label className="ml-auto flex min-h-11 items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={verInactivos}
            onChange={(e) => setVerInactivos(e.target.checked)}
            className="size-4"
          />
          Mostrar inactivos
        </label>
        <Button icon={Plus} onClick={() => setFormulario({ organo: null })}>
          Nuevo
        </Button>
      </div>

      {isPending && (
        <div aria-busy className="flex flex-col gap-2">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-14" />
          ))}
        </div>
      )}
      {isError && (
        <div role="alert" className="flex flex-col items-center gap-3 p-6 text-center">
          <p>No pudimos cargar los órganos. Revisa tu conexión.</p>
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
      {data && filas.length === 0 && (
        <EmptyState
          title="Aún no hay órganos"
          action={<Button onClick={() => setFormulario({ organo: null })}>Crear el primero</Button>}
        />
      )}
      {filas.length > 0 && (
        <div className="border-border bg-surface overflow-x-auto rounded-lg border">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-2 text-text-muted">
              <tr>
                {['Órgano', 'Tipo', 'Estado', 'Actualizado', 'Acciones'].map((t) => (
                  <th key={t} scope="col" className="px-3 py-2 font-semibold">
                    {t}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filas.map((o) => {
                const tipo = TIPOS_ORGANO[o.tipoOrgano]
                const activo = o.estado === 'activo'
                return (
                  <tr key={o.idOrgano} className="border-border border-t">
                    <th scope="row" className="px-3 py-2">
                      <span className="flex items-center gap-2 font-medium">
                        <span
                          className="grid size-8 shrink-0 place-items-center rounded-full text-white"
                          style={{ background: tipo.color }}
                        >
                          <tipo.Glifo aria-hidden className="size-4" />
                        </span>
                        {o.nombre}
                      </span>
                    </th>
                    <td className="px-3 py-2">{tipo.etiqueta}</td>
                    <td className="px-3 py-2">
                      <Badge variant={activo ? 'abierto' : 'cerrado'}>
                        {activo ? 'Activo' : 'Inactivo'}
                      </Badge>
                    </td>
                    <td className="px-3 py-2">{fecha(o.fechaActualizacion)}</td>
                    <td className="px-3 py-2">
                      <div className="flex flex-wrap gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          icon={Pencil}
                          aria-label={`Editar ${o.nombre}`}
                          onClick={() => setFormulario({ organo: o })}
                        >
                          Editar
                        </Button>
                        {activo ? (
                          <Button
                            size="sm"
                            variant="ghost"
                            icon={Trash2}
                            aria-label={`Dar de baja ${o.nombre}`}
                            onClick={() => setABajar(o)}
                          >
                            Dar de baja
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="ghost"
                            icon={RotateCcw}
                            aria-label={`Reactivar ${o.nombre}`}
                            loading={reactivar.isPending && reactivar.variables?.id === o.idOrgano}
                            onClick={() => volverAActivar(o)}
                          >
                            Reactivar
                          </Button>
                        )}
                        {activo && (
                          <Link
                            to={`/admin/organos/${o.idOrgano}/digitalizar`}
                            className="hover:bg-surface-2 inline-flex min-h-9 items-center rounded-md px-3 text-sm font-semibold"
                          >
                            Digitalizar
                          </Link>
                        )}
                        {activo && (
                          <Link
                            to={`/admin/organos/${o.idOrgano}/atributos`}
                            className="hover:bg-surface-2 inline-flex min-h-9 items-center rounded-md px-3 text-sm font-semibold"
                          >
                            Atributos
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      <FormOrgano
        abierto={!!formulario}
        organo={formulario?.organo}
        onClose={() => setFormulario(null)}
      />
      <ConfirmDialog
        open={!!aBajar}
        onOpenChange={(o) => !o && setABajar(null)}
        title={`¿Dar de baja «${aBajar?.nombre}»?`}
        description="Dejará de verse en el mapa público. Su historial se conserva."
        confirmLabel="Dar de baja"
        danger
        loading={baja.isPending}
        onConfirm={confirmarBaja}
      />
    </>
  )
}
