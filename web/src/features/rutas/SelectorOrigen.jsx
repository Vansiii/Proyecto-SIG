import { DoorOpen, LocateFixed, MapPin } from 'lucide-react'
import { useState } from 'react'
import { obtenerPosicion, useMapa } from '@/features/mapa'
import Button from '@/shared/components/ui/Button.jsx'
import Skeleton from '@/shared/components/ui/Skeleton.jsx'
import { useEntradas } from './useRuta.js'

// S1: tres formas de elegir el inicio. A3: sin GPS se pasa al modo «elegir en el mapa».
export default function SelectorOrigen({ onElegir }) {
  const { eligiendoOrigen, setEligiendoOrigen } = useMapa()
  const entradas = useEntradas()
  const [ubicando, setUbicando] = useState(false)
  const [aviso, setAviso] = useState(null)

  const miUbicacion = async () => {
    setUbicando(true)
    setAviso(null)
    try {
      const { lng, lat } = await obtenerPosicion()
      setEligiendoOrigen(false)
      onElegir({ lng, lat })
    } catch (e) {
      setAviso(
        e.message === 'PERMISO_DENEGADO'
          ? 'No tenemos permiso para tu ubicación. Toca el mapa para elegir dónde estás.'
          : 'No pudimos obtener tu ubicación. Toca el mapa para elegir dónde estás.',
      )
      setEligiendoOrigen(true)
    } finally {
      setUbicando(false)
    }
  }

  const lista = entradas.data?.features ?? []
  return (
    <section aria-labelledby="origen-titulo" className="flex flex-col gap-3">
      <h3 id="origen-titulo" className="font-semibold">
        ¿Desde dónde sales?
      </h3>
      <Button icon={LocateFixed} loading={ubicando} onClick={miUbicacion} className="w-full">
        Mi ubicación
      </Button>
      <Button
        variant={eligiendoOrigen ? 'secondary' : 'glass'}
        icon={MapPin}
        aria-pressed={eligiendoOrigen}
        onClick={() => setEligiendoOrigen(!eligiendoOrigen)}
        className="w-full"
        aria-label={eligiendoOrigen ? 'Cancelar: Toca el mapa para elegir' : 'Elegir en el mapa'}
      >
        {eligiendoOrigen ? 'Cancelar' : 'En el mapa'}
      </Button>
      {aviso && (
        <p role="status" className="text-aviso-fg text-sm">
          {aviso}
        </p>
      )}
      <div>
        <h4 className="text-text-muted mb-1 text-xs font-semibold tracking-wide uppercase">
          Entradas del campus
        </h4>
        {entradas.isPending ? (
          <Skeleton className="h-11" />
        ) : lista.length === 0 ? (
          <p className="text-text-muted text-sm">Aún no hay entradas registradas.</p>
        ) : (
          <ul className="flex flex-col gap-1">
            {lista.map((f) => (
              <li key={f.properties.idPunto}>
                <button
                  type="button"
                  onClick={() => {
                    setEligiendoOrigen(false)
                    const [lng, lat] = f.geometry.coordinates
                    onElegir({ lng, lat })
                  }}
                  className="border-border hover:bg-surface-2 flex min-h-11 w-full items-center gap-2 rounded-md border px-3 text-left"
                >
                  <DoorOpen aria-hidden className="text-azul-700 size-5 shrink-0" />
                  {f.properties.nombre ?? 'Entrada sin nombre'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
