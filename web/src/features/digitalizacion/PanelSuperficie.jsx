import { useMutation, useQueryClient } from '@tanstack/react-query'
import { TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import Button from '@/shared/components/ui/Button.jsx'
import StatTile from '@/shared/components/ui/StatTile.jsx'
import { CLASES, TIPOS_AMBIENTE } from '@/shared/config/ambientes.js'
import { cx } from '@/shared/lib/cx.js'
import { clasificarAmbiente } from './api.js'

// Tres tramos; el de la clase propuesta se resalta. El texto repite el estado: no depende solo del color.
function Medidor({ clase }) {
  return (
    <div
      role="img"
      aria-label={`Clase propuesta: ${CLASES[clase].etiqueta}`}
      className="flex gap-1"
    >
      {Object.entries(CLASES).map(([id, { etiqueta, rango }]) => (
        <div
          key={id}
          className={cx(
            'flex-1 rounded-md px-2 py-1 text-center text-xs',
            id === clase
              ? 'bg-secondary text-on-secondary font-semibold'
              : 'bg-surface-2 text-text-muted',
          )}
        >
          {etiqueta}
          <span className="block opacity-80">{rango}</span>
        </div>
      ))}
    </div>
  )
}

function Ambiente({ numero, a, onGuardado }) {
  const qc = useQueryClient()
  const [tipo, setTipo] = useState(a.tipoAmbiente ?? '')
  const [clase, setClase] = useState(a.clasificacion ?? a.claseSugerida)
  const [error, setError] = useState(null)
  // A2: la clase confirmada se conserva aunque el polígono cambie; si ya no coincide con el tamaño, se avisa.
  const cambioDeClase = a.clasificacionConfirmada && a.clasificacion !== a.claseSugerida

  const guardar = useMutation({
    mutationFn: () =>
      clasificarAmbiente(a.idAmbiente, { tipoAmbiente: tipo, clasificacion: clase }),
    onSuccess: (r) => {
      toast.success('Ambiente clasificado')
      qc.invalidateQueries({ queryKey: ['organo'] })
      onGuardado({ ...a, ...r, claseSugerida: a.claseSugerida })
    },
    onError: (e) => setError(e.campos?.tipoAmbiente ?? e.campos?.clasificacion ?? e.mensaje),
  })

  return (
    <section
      aria-label={`Contorno ${numero}`}
      className="border-border flex flex-col gap-3 rounded-lg border p-3"
    >
      <h3 className="font-semibold">Contorno {numero}</h3>
      <StatTile valor={a.superficieM2} etiqueta="Superficie calculada" unidad="m²" decimales={1} />
      <Medidor clase={a.claseSugerida} />
      {cambioDeClase && (
        <p role="alert" className="bg-aviso/15 text-aviso-fg flex gap-2 rounded-md p-2 text-sm">
          <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          La superficie cambió de clase; revisa la clasificación.
        </p>
      )}
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`tipo-${a.idAmbiente}`} className="text-sm font-medium">
          Tipo de ambiente
        </label>
        <select
          id={`tipo-${a.idAmbiente}`}
          value={tipo}
          onChange={(e) => setTipo(e.target.value)}
          className="bg-surface border-border min-h-11 rounded-md border px-3 text-base"
        >
          <option value="">Elige un tipo…</option>
          {Object.entries(TIPOS_AMBIENTE).map(([id, etiqueta]) => (
            <option key={id} value={id}>
              {etiqueta}
            </option>
          ))}
        </select>
      </div>
      <div role="radiogroup" aria-label="Clasificación" className="flex flex-wrap gap-2">
        {Object.entries(CLASES).map(([id, { etiqueta }]) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={clase === id}
            onClick={() => setClase(id)}
            className={cx(
              'min-h-9 rounded-full border px-3 text-sm font-medium',
              clase === id
                ? 'bg-secondary text-on-secondary border-transparent'
                : 'border-border hover:bg-surface-2',
            )}
          >
            {etiqueta}
            {id === a.claseSugerida && ' (propuesta)'}
          </button>
        ))}
      </div>
      {error && (
        <p role="alert" className="text-error text-sm">
          {error}
        </p>
      )}
      <Button
        variant="secondary"
        loading={guardar.isPending}
        onClick={() => {
          setError(null)
          guardar.mutate()
        }}
        aria-label="Guardar clasificación"
      >
        Guardar
      </Button>
    </section>
  )
}

// CU-05. `ambientes` son las propiedades de los ambientes ya guardados en el servidor.
export default function PanelSuperficie({ ambientes, onActualizado }) {
  if (ambientes.length === 0)
    return (
      <p className="text-text-muted text-sm">
        Aún no hay contornos guardados. Dibuja el contorno del edificio y guarda la geometría para
        calcular su superficie.
      </p>
    )
  return (
    <div className="flex flex-col gap-3">
      {ambientes.map((a, i) => (
        // key con la superficie: si el polígono cambia, el formulario se reinicia con la clase nueva.
        <Ambiente
          key={`${a.idAmbiente}-${a.superficieM2}`}
          numero={i + 1}
          a={a}
          onGuardado={onActualizado}
        />
      ))}
    </div>
  )
}
