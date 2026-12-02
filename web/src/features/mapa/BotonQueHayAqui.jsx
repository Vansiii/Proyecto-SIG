import { useEffect, useRef } from 'react'
import { Crosshair, LocateOff } from 'lucide-react'
import { useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import Button from '@/shared/components/ui/Button.jsx'
import IconButton from '@/shared/components/ui/IconButton.jsx'
import { cx } from '@/shared/lib/cx.js'
import { organoEnDireccion } from './api.js'
import { obtenerPosicion, pedirPermisoBrujula } from './dispositivo.js'
import { useMapa } from './useMapa.js'

// Tiempo del barrido de radar (M10): deja juntar lecturas de la brújula antes de preguntar.
const BARRIDO_MS = 1200
const PRECISION_MAX_M = 50 // DESIGN_SYSTEM §16: más que esto, la ubicación es aproximada
const esperar = (ms) => new Promise((r) => setTimeout(r, ms))

export const TEXTOS = {
  sinPermiso: 'No tenemos permiso para tu ubicación. Toca un órgano en el mapa para ver su ficha.',
  sinUbicacion: 'No pudimos obtener tu ubicación. Toca un órgano en el mapa para ver su ficha.',
  aproximada: 'Tu ubicación es aproximada: el resultado puede no ser exacto.',
  sinBrujula: 'Sin brújula disponible: te mostramos el órgano más cercano, en cualquier dirección.',
  nada: 'Gira el celular hacia un edificio o toca un órgano en el mapa.',
}

// CU-08 A1: GPS + brújula → órgano en esa dirección → su ficha (T-012). A2: sin permiso → aviso y
// los botones quedan «sin permiso» (tooltip) hasta que el GPS vuelva a responder.
function useQueHayAqui() {
  const navigate = useNavigate()
  const { id } = useParams()
  const { aqui, setAqui, rumboRef, sinPermiso, setSinPermiso } = useMapa()
  const ocupado = aqui !== null && aqui.fase !== 'hallado'

  // Al cerrar la ficha hallada (o abrir otra) se apagan el cono y mi ubicación. `vista`: la URL
  // llega a /organo/:id después de marcar el hallazgo; antes de eso no hay nada que cerrar.
  const hallado = aqui?.fase === 'hallado' ? String(aqui.idOrgano) : null
  const vista = useRef(false)
  useEffect(() => {
    if (!hallado) vista.current = false
    else if (id === hallado) vista.current = true
    else if (vista.current) setAqui(null)
  }, [hallado, id, setAqui])

  const buscar = async () => {
    if (ocupado) return
    const brujula = pedirPermisoBrujula() // iOS: dentro del gesto, antes de cualquier await
    setAqui({ fase: 'ubicando' })
    try {
      const posicion = await obtenerPosicion()
      setSinPermiso(false)
      const conBrujula = await brujula
      setAqui({ fase: 'buscando', posicion, conBrujula })
      if (posicion.precisionM > PRECISION_MAX_M) toast.warning(TEXTOS.aproximada)
      await esperar(BARRIDO_MS)
      const rumbo = conBrujula ? rumboRef.current : null
      if (rumbo === null) toast.info(TEXTOS.sinBrujula)
      const ficha = await organoEnDireccion(posicion, rumbo)
      navigator.vibrate?.(60)
      setAqui({ fase: 'hallado', posicion, conBrujula, idOrgano: ficha.idOrgano })
      toast.success(`${ficha.nombre} · a ${ficha.distanciaM} m`)
      navigate(`/organo/${ficha.idOrgano}`)
    } catch (e) {
      setAqui(null)
      if (e.message === 'PERMISO_DENEGADO') {
        setSinPermiso(true)
        toast.error(TEXTOS.sinPermiso)
      } else if (e.codigo === 'SIN_ORGANO_CERCANO') toast.info(`${e.mensaje}. ${TEXTOS.nada}`)
      else if (e.status !== undefined) toast.error(e.mensaje)
      else toast.error(TEXTOS.sinUbicacion)
    }
  }

  return { buscar, ocupado, sinPermiso }
}

const ETIQUETA = '¿Qué hay aquí?'
const SIN_PERMISO = `${ETIQUETA} · sin permiso de ubicación`

// Control del mapa (columna derecha).
export default function BotonQueHayAqui() {
  const { buscar, ocupado, sinPermiso } = useQueHayAqui()
  return (
    <IconButton
      glass
      icon={sinPermiso ? LocateOff : Crosshair}
      label={sinPermiso ? SIN_PERMISO : ETIQUETA}
      aria-busy={ocupado}
      onClick={buscar}
      className={cx(
        ocupado && 'text-celeste-500 ring-celeste-400 ring-2',
        sinPermiso && 'text-text-muted',
      )}
    />
  )
}

// Acción rápida de la ficha (P-02, punto 21): el mismo modo de apuntar.
export function BotonQueHayAquiFicha() {
  const { buscar, ocupado, sinPermiso } = useQueHayAqui()
  return (
    <Button
      variant="glass"
      icon={sinPermiso ? LocateOff : Crosshair}
      loading={ocupado}
      title={sinPermiso ? SIN_PERMISO : undefined}
      onClick={buscar}
      className="col-span-2 w-full"
    >
      {ETIQUETA}
    </Button>
  )
}
