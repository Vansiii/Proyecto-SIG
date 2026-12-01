import { useState } from 'react'
import { toast } from 'sonner'
import { Dialog } from '@/shared/components/ui/Dialog.jsx'
import Button from '@/shared/components/ui/Button.jsx'
import Field from '@/shared/components/ui/Field.jsx'
import { TIPOS_ORGANO } from '@/shared/config/tiposOrgano.js'
import { cx } from '@/shared/lib/cx.js'
import { useGuardarOrgano } from './useOrganosAdmin.js'

// Validación del cliente: la misma regla que la API, para no viajar con datos obviamente malos.
const validar = ({ nombre, tipo }) => ({
  ...(nombre.trim() ? {} : { nombre: 'Escribe el nombre del órgano' }),
  ...(tipo ? {} : { tipo: 'Elige un tipo de órgano' }),
})

function Formulario({ organo, onClose }) {
  const guardar = useGuardarOrgano()
  const [datos, setDatos] = useState({
    nombre: organo?.nombre ?? '',
    tipo: organo?.tipoOrgano ?? '',
    descripcion: organo?.descripcion ?? '',
  })
  const [errores, setErrores] = useState({})
  const cambiar = (campo) => (e) => setDatos((d) => ({ ...d, [campo]: e.target.value }))

  const enviar = (e) => {
    e.preventDefault()
    const locales = validar(datos)
    setErrores(locales)
    if (Object.keys(locales).length) return
    guardar.mutate(
      { id: organo?.idOrgano, datos: { ...datos, estado: organo?.estado } },
      {
        onSuccess: () => {
          toast.success(organo ? 'Cambios guardados' : 'Órgano creado')
          onClose()
        },
        // 409 (duplicado) y 422 llegan con el mensaje por campo (CU-02 A1).
        onError: (err) => {
          setErrores(err.campos ?? {})
          if (!Object.keys(err.campos ?? {}).length) toast.error(err.mensaje)
        },
      },
    )
  }

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-4">
      <Field
        label="Nombre"
        value={datos.nombre}
        onChange={cambiar('nombre')}
        error={errores.nombre}
        maxLength={120}
      />
      <fieldset aria-describedby={errores.tipo ? 'error-tipo' : undefined}>
        <legend className="mb-1.5 text-sm font-medium">Tipo de órgano</legend>
        <div role="radiogroup" aria-label="Tipo de órgano" className="grid grid-cols-2 gap-2">
          {Object.entries(TIPOS_ORGANO).map(([id, { etiqueta, color, Glifo }]) => {
            const activo = datos.tipo === id
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={activo}
                onClick={() => setDatos((d) => ({ ...d, tipo: id }))}
                style={activo ? { borderColor: color } : undefined}
                className={cx(
                  'flex min-h-14 items-center gap-2 rounded-lg border-2 p-2 text-left text-sm font-medium',
                  activo ? 'bg-surface-2' : 'border-border hover:bg-surface-2',
                )}
              >
                <span
                  className="grid size-8 shrink-0 place-items-center rounded-full text-white"
                  style={{ background: color }}
                >
                  <Glifo aria-hidden className="size-4" />
                </span>
                {etiqueta}
              </button>
            )
          })}
        </div>
        {errores.tipo && (
          <p id="error-tipo" className="text-error mt-1.5 text-sm">
            {errores.tipo}
          </p>
        )}
      </fieldset>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="descripcion-organo" className="text-sm font-medium">
          Descripción
        </label>
        <textarea
          id="descripcion-organo"
          rows={4}
          value={datos.descripcion}
          onChange={cambiar('descripcion')}
          className="bg-surface border-border rounded-md border p-3 text-base"
        />
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" loading={guardar.isPending}>
          Guardar
        </Button>
      </div>
    </form>
  )
}

// S2: cajón lateral. `organo` nulo = nuevo. El formulario se monta solo al abrir: estado limpio cada vez.
export default function FormOrgano({ abierto, organo, onClose }) {
  return (
    <Dialog
      lateral
      open={abierto}
      onOpenChange={(o) => !o && onClose()}
      title={organo ? 'Editar órgano' : 'Nuevo órgano'}
      description="Nombre, tipo y descripción. Los datos de contacto se editan aparte."
    >
      {abierto && <Formulario organo={organo} onClose={onClose} />}
    </Dialog>
  )
}
