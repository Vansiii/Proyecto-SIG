import { useId, useState } from 'react'
import { toast } from 'sonner'
import { PALETA_EXTERNAS, estiloCapa, useActualizarCapa } from '@/features/capas-externas'
import Button from '@/shared/components/ui/Button.jsx'
import { Dialog } from '@/shared/components/ui/Dialog.jsx'
import Field from '@/shared/components/ui/Field.jsx'
import { cx } from '@/shared/lib/cx.js'

// Vista previa en vivo: un polígono con el estilo que se está editando (contorno discontinuo, §9.2).
function Muestra({ estilo }) {
  const e = estiloCapa(estilo)
  return (
    <svg aria-hidden viewBox="0 0 120 56" className="bg-surface-2 h-16 w-full rounded-md">
      <rect
        x="12"
        y="10"
        width="96"
        height="36"
        rx="4"
        fill={e.fillColor}
        fillOpacity={e.fillOpacity}
        stroke={e.color}
        strokeWidth={e.weight}
        strokeDasharray={e.dashArray}
      />
    </svg>
  )
}

// T-073 S2: nombre, grupo, campo de etiqueta y estilo con vista previa. Se monta al abrir (estado fresco).
function Formulario({ capa, onListo }) {
  const guardar = useActualizarCapa()
  const [nombre, setNombre] = useState(capa.nombre)
  const [grupo, setGrupo] = useState(capa.grupoOrigen ?? '')
  const [etiqueta, setEtiqueta] = useState(capa.campoEtiqueta ?? '')
  const [estilo, setEstilo] = useState({
    color: capa.estilo?.color ?? PALETA_EXTERNAS[0],
    opacidad: capa.estilo?.opacidad ?? 0.35,
    grosor: capa.estilo?.grosor ?? 2,
  })
  const [errores, setErrores] = useState({})
  const idEtiqueta = useId()
  const colores = PALETA_EXTERNAS.includes(estilo.color)
    ? PALETA_EXTERNAS
    : [estilo.color, ...PALETA_EXTERNAS]

  const enviar = (e) => {
    e.preventDefault()
    if (!nombre.trim()) return setErrores({ nombre: 'Escribe un nombre' })
    guardar.mutate(
      {
        id: capa.id,
        cambios: { nombre, grupoOrigen: grupo, campoEtiqueta: etiqueta || null, estilo },
      },
      {
        onSuccess: () => {
          toast.success('Capa actualizada')
          onListo()
        },
        onError: (err) => {
          setErrores(err.campos ?? {})
          toast.error(err.mensaje ?? 'No pudimos guardar los cambios.')
        },
      },
    )
  }

  return (
    <form onSubmit={enviar} className="flex flex-col gap-4">
      <Field
        label="Nombre"
        value={nombre}
        onChange={(e) => setNombre(e.target.value)}
        maxLength={120}
        error={errores.nombre}
      />
      <Field
        label="Grupo de origen"
        value={grupo}
        onChange={(e) => setGrupo(e.target.value)}
        maxLength={120}
        error={errores.grupoOrigen}
      />
      <div className="flex flex-col gap-1.5">
        <label htmlFor={idEtiqueta} className="text-sm font-medium">
          Campo que se muestra como nombre
        </label>
        <select
          id={idEtiqueta}
          value={etiqueta}
          onChange={(e) => setEtiqueta(e.target.value)}
          className="border-border bg-surface min-h-11 rounded-md border px-3 text-base"
        >
          <option value="">Ninguno</option>
          {capa.campos.map((c) => (
            <option key={c.nombre} value={c.nombre}>
              {c.nombre}
            </option>
          ))}
        </select>
        {errores.campoEtiqueta && <p className="text-error text-sm">{errores.campoEtiqueta}</p>}
      </div>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 text-sm font-medium">Estilo en el mapa</legend>
        <Muestra estilo={estilo} />
        <div role="radiogroup" aria-label="Color" className="flex flex-wrap gap-2">
          {colores.map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={estilo.color === c}
              aria-label={`Color ${c}`}
              onClick={() => setEstilo((s) => ({ ...s, color: c }))}
              style={{ background: c }}
              className={cx(
                'size-9 rounded-full border-2 border-white outline-offset-2',
                estilo.color === c ? 'outline-text outline-2' : 'outline-transparent',
              )}
            />
          ))}
        </div>
        <label className="flex items-center gap-3 text-sm">
          <span className="w-20">Opacidad</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={estilo.opacidad}
            onChange={(e) => setEstilo((s) => ({ ...s, opacidad: Number(e.target.value) }))}
            className="flex-1"
          />
          <span className="w-10 text-right tabular-nums">
            {Math.round(estilo.opacidad * 100)} %
          </span>
        </label>
        <label className="flex items-center gap-3 text-sm">
          <span className="w-20">Grosor</span>
          <input
            type="range"
            min="1"
            max="8"
            step="1"
            value={estilo.grosor}
            onChange={(e) => setEstilo((s) => ({ ...s, grosor: Number(e.target.value) }))}
            className="flex-1"
          />
          <span className="w-10 text-right tabular-nums">{estilo.grosor} px</span>
        </label>
      </fieldset>

      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onListo}>
          Cancelar
        </Button>
        <Button type="submit" loading={guardar.isPending}>
          Guardar
        </Button>
      </div>
    </form>
  )
}

export default function EditorCapa({ capa, onCerrar }) {
  return (
    <Dialog
      open={!!capa}
      onOpenChange={(abierto) => !abierto && onCerrar()}
      title="Editar capa"
      description="Los cambios se ven en el mapa público si la capa está publicada."
      lateral
    >
      {capa && <Formulario key={capa.id} capa={capa} onListo={onCerrar} />}
    </Dialog>
  )
}
