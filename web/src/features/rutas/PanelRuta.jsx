import { ArrowLeft, RefreshCw, Route, X } from 'lucide-react'
import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { useMapa, useOrgano } from '@/features/mapa'
import Button from '@/shared/components/ui/Button.jsx'
import EmptyState from '@/shared/components/ui/EmptyState.jsx'
import Skeleton from '@/shared/components/ui/Skeleton.jsx'
import ListaPasos from './ListaPasos.jsx'
import ResumenRuta from './ResumenRuta.jsx'
import SelectorOrigen from './SelectorOrigen.jsx'
import { leerDesde, textoListo, urlRuta } from './ruta.js'
import { useRuta } from './useRuta.js'

// CU-09 (P-03): contenido del panel en /ruta?hasta=<idOrgano>&desde=<lng,lat>.
export default function PanelRuta() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const hasta = /^\d{1,9}$/.test(params.get('hasta') ?? '') ? params.get('hasta') : null
  const desde = leerDesde(params.get('desde'))
  const { pasoRuta, setPasoRuta, setEligiendoOrigen } = useMapa()
  const organo = useOrgano(hasta)
  const ruta = useRuta(desde, hasta)
  const clave = `${desde?.lng},${desde?.lat},${hasta}`
  const activo = pasoRuta?.clave === clave ? pasoRuta.n : null

  // Al cambiar de ruta o salir del panel se limpian el paso resaltado y el modo «elegir en el mapa».
  useEffect(
    () => () => {
      setPasoRuta(null)
      setEligiendoOrigen(false)
    },
    [setPasoRuta, setEligiendoOrigen],
  )
  // Vibración corta al quedar lista la ruta (S4).
  const lista = ruta.data
  useEffect(() => {
    if (lista) navigator.vibrate?.(40)
  }, [lista])

  if (!hasta)
    return (
      <EmptyState
        title="Elige un órgano"
        action={
          <Button variant="glass" icon={ArrowLeft} onClick={() => navigate('/')}>
            Ver los órganos
          </Button>
        }
      >
        Abre la ficha de un órgano y toca «Cómo llegar» para trazar tu ruta a pie.
      </EmptyState>
    )

  const nombre = organo.data?.nombre
  const elegirOrigen = (d) => navigate(urlRuta(hasta, d), { replace: !!desde })
  const sinInicio = () => navigate(urlRuta(hasta), { replace: true })
  const error = ruta.error

  return (
    <div className="flex flex-col gap-4">
      <header className="flex items-start justify-between gap-2">
        <div>
          <p className="text-text-muted text-xs font-semibold tracking-wide uppercase">
            Cómo llegar a
          </p>
          <h2 className="font-display text-xl font-semibold">
            {nombre ?? <Skeleton className="mt-1 h-6 w-48" />}
          </h2>
        </div>
        <Button
          variant="ghost"
          size="sm"
          icon={X}
          aria-label="Cerrar ruta"
          onClick={() => navigate(`/organo/${hasta}`)}
        />
      </header>

      {!desde && <SelectorOrigen onElegir={elegirOrigen} />}

      {desde && ruta.isPending && (
        <div aria-busy className="flex flex-col gap-2">
          <Skeleton className="h-20" />
          <Skeleton className="h-11" />
          <Skeleton className="h-11" />
        </div>
      )}

      {desde && error && (
        <div role="alert" className="flex flex-col gap-3">
          <p>
            {error.status === 404 || error.status === 422
              ? error.mensaje
              : 'No pudimos calcular la ruta. Revisa tu conexión e inténtalo de nuevo.'}
          </p>
          {error.status === 404 || error.status === 422 ? (
            <Button variant="glass" icon={Route} onClick={sinInicio}>
              Elegir otro inicio
            </Button>
          ) : (
            <Button variant="glass" icon={RefreshCw} onClick={() => ruta.refetch()}>
              Reintentar
            </Button>
          )}
        </div>
      )}

      {desde && lista && (
        <>
          <p role="status" className="sr-only">
            {textoListo(lista.distanciaM, lista.tiempoMin)}
          </p>
          {lista.avisos.map((a) => (
            <p
              key={a.codigo}
              role="note"
              className="bg-aviso/15 text-aviso-fg rounded-md px-3 py-2 text-sm"
            >
              {a.texto}
            </p>
          ))}
          <ResumenRuta ruta={lista} />
          <ListaPasos
            pasos={lista.pasos}
            activo={activo}
            onElegir={(p) => {
              setPasoRuta({ coordenada: p.coordenada, n: p.indice, clave })
            }}
          />
          <Button variant="ghost" size="sm" onClick={sinInicio}>
            Cambiar punto de inicio
          </Button>
        </>
      )}
    </div>
  )
}
