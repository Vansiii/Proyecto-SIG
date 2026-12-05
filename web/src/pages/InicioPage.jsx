import { ArrowRight, ChevronRight, Lock, MousePointerClick, RefreshCw } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useNavigate } from 'react-router'
import Button from '@/shared/components/ui/Button.jsx'
import LogoUagrm from '@/shared/components/ui/LogoUagrm.jsx'
import Skeleton from '@/shared/components/ui/Skeleton.jsx'
import { CLAVE_PORTADA } from '@/shared/config/constants.js'
import { TIPOS_ORGANO } from '@/shared/config/tiposOrgano.js'
import { estadoHorario } from '@/shared/lib/horario.js'
import { revelarDesde } from '@/shared/lib/revelado.js'
import { useCampus } from '@/features/mapa/useCampus.js'
import { useCapas } from '@/features/mapa/useCapas.js'
import { useBuscar } from '@/features/mapa/useOrganos.js'
import { useRuta } from '@/features/rutas/useRuta.js'

// Portada como directorio del campus (P-01): a un lado el plano real (módulos y límite de /api/campus),
// al otro el tablero con los 6 órganos. Pasar por una fila enciende su órgano en el plano.
// Web Mercator solo para dibujar en pantalla, como Leaflet (regla 7: ningún cálculo espacial aquí).
const R = 6378137
const aPlano = ([lng, lat]) => [
  (lng * Math.PI * R) / 180,
  -R * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)),
]
const anillos = (g) => (g.type === 'Polygon' ? g.coordinates : g.coordinates.flat())
const trazo = (anillo) =>
  anillo
    .map((c, i) => {
      const [x, y] = aPlano(c)
      return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`
    })
    .join('') + 'Z'

// Líneas (senderos, ruta): como `trazo` pero sin cerrar.
const linea = (coords) =>
  coords
    .map((c, i) => {
      const [x, y] = aPlano(c)
      return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`
    })
    .join('')
const lineas = (g) =>
  g.type === 'LineString' ? linea(g.coordinates) : g.coordinates.map(linea).join('')

const ESTADO = { abierto: 'Abierto ahora', pronto: 'Pronto cierra', cerrado: 'Cerrado' }

function usePlano(campus, senderos) {
  return useMemo(() => {
    if (!campus) return null
    const caminos = (senderos?.features ?? []).map((f) => lineas(f.geometry)).join('')
    const limite = campus.limite.features.flatMap((f) => anillos(f.geometry).map(trazo)).join('')
    const modulos = campus.modulos.features.map((f) => anillos(f.geometry).map(trazo).join(''))
    const pts = campus.limite.features.flatMap((f) => anillos(f.geometry).flat().map(aPlano))
    const xs = pts.map((p) => p[0])
    const ys = pts.map((p) => p[1])
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
    const m = (x1 - x0) * 0.06
    const caja = [x0 - m, y0 - m, x1 - x0 + 2 * m, y1 - y0 + 2 * m]
    // Barra de 100 m: a la latitud del campus 1 m real = 1/cos(φ) unidades de Mercator.
    const lat = -17.777
    const cien = 100 / Math.cos((lat * Math.PI) / 180)
    return { limite, modulos, caminos, caja, cien }
  }, [campus, senderos])
}

function Plano({ plano, organos, activo, onActivo, onElegir, ruta }) {
  const [x, y, w, h] = plano.caja
  // Pines y rótulos con tamaño fijo en pantalla: unidades del plano por píxel (preserveAspectRatio meet).
  const ref = useRef(null)
  const [porPx, setPorPx] = useState(w / 800)
  useEffect(() => {
    if (!window.ResizeObserver) return
    const obs = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect
      if (width && height) setPorPx(Math.max(w / width, h / height))
    })
    obs.observe(ref.current)
    return () => obs.disconnect()
  }, [w, h])
  const r = 13 * porPx
  const recorte = 'limite' + useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <svg
      ref={ref}
      viewBox={plano.caja.join(' ')}
      preserveAspectRatio="xMidYMid meet"
      className={`plano size-full ${activo ? 'plano-enfocado' : ''}`}
      role="img"
      aria-label="Plano de la Ciudad Universitaria con los órganos especiales"
    >
      <path d={plano.limite} className="plano-limite" pathLength="1" />
      {/* Senderos: la red por la que se calculan las rutas, con luz que fluye por ella. */}
      {plano.caminos && (
        <g className="plano-senderos" clipPath={`url(#${recorte})`}>
          <clipPath id={recorte}>
            <path d={plano.limite} />
          </clipPath>
          <path d={plano.caminos} className="plano-sendero" />
          <path d={plano.caminos} className="plano-sendero-luz" pathLength="1" />
        </g>
      )}
      {/* Módulos con volumen: sombra desplazada abajo a la derecha y techo que se eleva al pasar. */}
      {plano.modulos.map((d, i) => (
        <g key={i} className="plano-edificio" style={{ '--i': i, '--alza': `${-2.5 * porPx}px` }}>
          <path
            d={d}
            className="plano-modulo-sombra"
            transform={`translate(${1.5 * porPx} ${2.5 * porPx})`}
          />
          <path d={d} className="plano-modulo" />
        </g>
      ))}
      {/* Ruta a pie real (API de rutas, pgRouting) hasta el órgano que se presenta. */}
      {ruta && (
        <g key={ruta} className="plano-ruta">
          <path d={ruta} className="plano-ruta-borde" pathLength="1" />
          <path d={ruta} className="plano-ruta-linea" pathLength="1" />
        </g>
      )}
      {/* Orden fijo: reordenar los pines reiniciaba su animación de entrada (el pin desaparecía). */}
      {organos.map((o, i) => {
        const [cx, cy] = aPlano(o.coordenadas)
        const { color, Glifo } = TIPOS_ORGANO[o.tipoOrgano]
        return (
          // Solo puntero: el teclado usa las filas del directorio, que hacen lo mismo.
          <g
            key={o.idOrgano}
            transform={`translate(${cx} ${cy})`}
            className="cursor-pointer"
            onMouseEnter={() => onActivo(o.idOrgano)}
            onMouseLeave={() => onActivo(null)}
            onClick={(e) => onElegir(o, e)}
          >
            <g
              className={`plano-pin ${activo === o.idOrgano ? 'plano-pin-on' : ''}`}
              style={{ '--i': i, '--c': color }}
            >
              <circle r={r} className="plano-onda" fill={color} />
              <circle r={r * 2.2} className="plano-halo" fill={color} />
              <circle r={r} fill={color} stroke="#fff" strokeWidth={r * 0.22} />
              <Glifo x={-r * 0.55} y={-r * 0.55} width={r * 1.1} height={r * 1.1} color="#fff" />
            </g>
          </g>
        )
      })}
      {/* El rótulo va aparte y al final: queda encima de los pines vecinos. */}
      {organos
        .filter((o) => o.idOrgano === activo)
        .map((o) => {
          const [cx, cy] = aPlano(o.coordenadas)
          return (
            <text
              key={o.idOrgano}
              x={cx}
              y={cy - r * 1.9}
              textAnchor="middle"
              className="plano-rotulo pointer-events-none"
              style={{ fontSize: 14 * porPx }}
            >
              {o.nombre}
            </text>
          )
        })}
      {/* Escala y norte: el plano es un mapa de verdad, con medida. */}
      <g transform={`translate(${x + w * 0.04} ${y + h * 0.95})`} className="plano-escala">
        <path d={`M0 0H${plano.cien}`} strokeWidth={r * 0.18} />
        <path
          d={`M0 ${-r * 0.4}V${r * 0.4}M${plano.cien} ${-r * 0.4}V${r * 0.4}`}
          strokeWidth={r * 0.14}
        />
        <text x={plano.cien + r * 0.6} y={r * 0.38} style={{ fontSize: 12 * porPx }}>
          100 m
        </text>
      </g>
      <g transform={`translate(${x + w * 0.95} ${y + h * 0.07})`} className="plano-escala">
        <path d={`M0 ${-r * 1.4}L${r * 0.6} ${r * 0.5}L0 0L${-r * 0.6} ${r * 0.5}Z`} />
        <text y={r * 1.9} textAnchor="middle" style={{ fontSize: 12 * porPx }}>
          N
        </text>
      </g>
    </svg>
  )
}

function Directorio({ organos, isPending, isError, refetch, activo, onActivo, onElegir }) {
  if (isPending)
    return (
      <div className="flex flex-col gap-3" aria-busy>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-12 bg-white/10" />
        ))}
      </div>
    )
  if (isError)
    return (
      <div role="alert" className="flex flex-col items-start gap-3 py-4">
        <p>No se pudo cargar la lista de órganos. Revisa tu conexión e inténtalo otra vez.</p>
        <span className="dark">
          <Button variant="glass" icon={RefreshCw} onClick={() => refetch()}>
            Reintentar
          </Button>
        </span>
      </div>
    )
  return (
    <ul className="divide-y divide-white/12 border-y border-white/12">
      {organos.map((o) => {
        const { color, Glifo } = TIPOS_ORGANO[o.tipoOrgano]
        const estado = estadoHorario(o.horario)
        return (
          <li key={o.idOrgano}>
            <button
              type="button"
              onMouseEnter={() => onActivo(o.idOrgano)}
              onMouseLeave={() => onActivo(null)}
              onFocus={() => onActivo(o.idOrgano)}
              onBlur={() => onActivo(null)}
              onClick={(e) => onElegir(o, e)}
              className={`group flex min-h-14 w-full items-center gap-3 py-2 text-left transition-[color,padding] duration-200 hover:pl-1.5 focus-visible:outline-offset-[-2px] md:min-h-12 [@media(max-height:700px)]:md:min-h-10 [@media(max-height:700px)]:md:py-1 ${activo && activo !== o.idOrgano ? 'text-white/55' : ''}`}
            >
              <span
                className="grid size-9 shrink-0 place-items-center rounded-[10px] text-white transition-transform duration-200 group-hover:scale-110 group-focus-visible:scale-110"
                style={{ background: color }}
              >
                <Glifo aria-hidden className="size-5" strokeWidth={1.75} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] leading-5 font-semibold">{o.nombre}</span>
                <span className="block text-[13px] text-white/65">
                  {estado ? ESTADO[estado] : 'Horario sin publicar'}
                </span>
              </span>
              <ChevronRight
                aria-hidden
                className="size-5 shrink-0 text-white/50 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-white"
              />
            </button>
          </li>
        )
      })}
    </ul>
  )
}

// Línea de tablero: la fecha de hoy y cuántos órganos atienden en este momento.
function Pulso({ organos }) {
  const hoy = new Intl.DateTimeFormat('es-BO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date())
  const abiertos = organos.filter((o) => estadoHorario(o.horario) === 'abierto').length
  return (
    <p className="mb-3 flex flex-wrap items-center gap-x-2 text-xs font-semibold tracking-[0.14em] text-white/70 uppercase [@media(max-height:700px)]:mb-1.5">
      <span>{hoy}</span>
      {organos.length > 0 && (
        <span className="flex items-center gap-2 text-white">
          <span aria-hidden className="bg-rojo-500 size-1.5 rounded-full" />
          {abiertos} de {organos.length} atienden ahora
        </span>
      )}
    </p>
  )
}

export default function InicioPage() {
  const navigate = useNavigate()
  const capas = useCapas()
  const campus = useCampus()
  const lista = useBuscar()
  const plano = usePlano(campus.data, capas.data?.senderos)
  const [activo, setActivo] = useState(null)
  const [auto, setAuto] = useState(-1)
  const [quieto, setQuieto] = useState(true)

  // Posición de /api/capas + horario de /api/organos/buscar, en el orden alfabético del buscador.
  const organos = useMemo(() => {
    const pos = new Map(
      (capas.data?.organos.features ?? []).map((f) => [
        f.properties.idOrgano,
        f.geometry.coordinates,
      ]),
    )
    return (lista.data ?? [])
      .filter((o) => TIPOS_ORGANO[o.tipoOrgano])
      .map((o) => ({ ...o, coordenadas: pos.get(o.idOrgano) }))
  }, [capas.data, lista.data])

  // Mientras nadie toca nada, el plano presenta un órgano tras otro (con su rótulo). Se detiene al
  // interactuar y con movimiento reducido.
  const conPin = organos.filter((o) => o.coordenadas)
  useEffect(() => {
    if (!quieto || !conPin.length) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setAuto((i) => (i + 1) % conPin.length), 2600)
    return () => clearInterval(t)
  }, [quieto, conPin.length])
  const enPlano = activo ?? (quieto ? conPin[auto]?.idOrgano : null) ?? null
  const destacado = conPin.find((o) => o.idOrgano === enPlano)
  // Origen de la ruta de ejemplo: el órgano que se presentó antes (el primero espera al segundo).
  const [origen, setOrigen] = useState(null)
  const ultimo = useRef(null)
  useEffect(() => {
    if (!destacado) return
    const previo = ultimo.current
    if (previo && previo.idOrgano !== destacado.idOrgano)
      setOrigen({
        lng: previo.coordenadas[0],
        lat: previo.coordenadas[1],
        hacia: destacado.idOrgano,
      })
    ultimo.current = destacado
  }, [destacado])
  const camino = useRuta(
    origen?.hacia === destacado?.idOrgano ? origen : null,
    origen?.hacia === destacado?.idOrgano ? destacado?.idOrgano : null,
  )
  const ruta =
    camino.data && origen?.hacia === destacado?.idOrgano ? lineas(camino.data.ruta.geometry) : null
  const marcar = (id) => {
    setQuieto(false)
    setActivo(id)
  }

  const ir = (destino, e) => {
    sessionStorage.setItem(CLAVE_PORTADA, '1')
    // M1: barrido circular desde lo pulsado (se omite con movimiento reducido)
    revelarDesde(e.currentTarget, () => flushSync(() => navigate(destino)))
  }
  const elegir = (o, e) => ir(`/organo/${o.idOrgano}`, e)

  return (
    <main className="bg-niebla-100 text-azul-950 flex min-h-dvh flex-col md:h-dvh md:flex-row md:overflow-hidden">
      <section className="relative isolate flex h-[42dvh] flex-col overflow-hidden md:h-auto md:flex-1">
        <div
          aria-hidden
          className="text-azul-800/15 absolute inset-0 -z-10 [background-image:radial-gradient(currentColor_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_center,#000_35%,transparent_80%)] [background-size:22px_22px]"
        />
        <div
          aria-hidden
          className="bg-celeste-400/25 animate-deriva absolute -top-24 -left-24 -z-10 size-[28rem] rounded-full blur-3xl"
        />
        <div
          aria-hidden
          className="bg-rojo-500/15 animate-deriva absolute -right-20 -bottom-32 -z-10 size-[26rem] rounded-full blur-3xl [animation-delay:-9s]"
        />
        <header className="flex items-center gap-3 p-5 md:p-8">
          <LogoUagrm fondo="claro" tamano="lg" />
          <span className="text-sm leading-tight font-semibold">
            Órganos Especiales
            <span className="text-niebla-600 block font-normal">Ciudad Universitaria</span>
          </span>
        </header>
        <div className="min-h-0 flex-1 px-3 pb-3 md:px-8 md:pb-8">
          {plano ? (
            <Plano
              plano={plano}
              organos={conPin}
              activo={enPlano}
              onActivo={marcar}
              onElegir={elegir}
              ruta={ruta}
            />
          ) : (
            <div className="size-full animate-pulse rounded-2xl bg-white/60" />
          )}
        </div>
        {/* Tarjeta del órgano que se presenta (o que señala el usuario): invita a abrirlo. */}
        <div className="pointer-events-none absolute bottom-10 left-8 hidden md:block">
          <AnimatePresence mode="wait">
            {destacado ? (
              <motion.button
                key={destacado.idOrgano}
                type="button"
                tabIndex={-1}
                initial={{ opacity: 0, y: 12, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.97 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                onPointerEnter={() => marcar(destacado.idOrgano)}
                onPointerLeave={() => setActivo(null)}
                onClick={(e) => elegir(destacado, e)}
                className="group pointer-events-auto flex w-80 items-center gap-3 rounded-2xl border border-white/70 bg-white/85 p-3 pr-4 text-left shadow-[0_18px_40px_-16px_rgb(27_46_116/0.45)] backdrop-blur-md"
              >
                <span
                  className="grid size-11 shrink-0 place-items-center rounded-xl text-white"
                  style={{ background: TIPOS_ORGANO[destacado.tipoOrgano].color }}
                >
                  {(() => {
                    const G = TIPOS_ORGANO[destacado.tipoOrgano].Glifo
                    return <G aria-hidden className="size-5" strokeWidth={1.75} />
                  })()}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{destacado.nombre}</span>
                  <span className="text-niebla-600 block text-xs">
                    {ESTADO[estadoHorario(destacado.horario)] ?? 'Horario sin publicar'} · Ver ficha
                  </span>
                </span>
                <ArrowRight
                  aria-hidden
                  className="text-azul-800 size-5 shrink-0 transition-transform group-hover:translate-x-1"
                />
              </motion.button>
            ) : (
              <motion.p
                key="pista"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-niebla-600 flex items-center gap-2 text-sm"
              >
                <MousePointerClick aria-hidden className="size-4" /> Toca un órgano del plano
              </motion.p>
            )}
          </AnimatePresence>
        </div>
        <p className="text-niebla-600 absolute right-5 bottom-3 hidden text-xs md:block">
          Plano: módulos UAGRM y OpenStreetMap
        </p>
      </section>

      {/* En escritorio la columna ocupa el alto de la ventana: el botón principal nunca queda bajo el pliegue. */}
      <section className="bg-azul-800 relative flex flex-col px-6 pt-8 pb-6 text-white md:w-[400px] md:overflow-y-auto md:px-8 md:pt-8 md:pb-5 lg:w-[420px] [@media(max-height:700px)]:md:pt-5 [@media(max-height:700px)]:md:pb-3">
        <span aria-hidden className="bg-rojo-600 absolute inset-x-0 top-0 h-1.5" />
        <Pulso organos={organos} />
        <h1 className="font-display text-[40px] leading-[1.05] font-semibold md:text-[44px] [@media(max-height:640px)]:mb-3 [@media(max-height:700px)]:md:text-[32px]">
          ¿A qué órgano vas?
        </h1>
        <p className="mt-2 mb-4 max-w-sm text-white/75 [@media(max-height:640px)]:hidden">
          Elige uno para ver dónde atiende, a qué hora y cómo llegar a pie.
        </p>
        <Directorio
          organos={organos}
          isPending={lista.isPending}
          isError={lista.isError}
          refetch={lista.refetch}
          activo={activo}
          onActivo={marcar}
          onElegir={elegir}
        />
        <div className="mt-auto flex items-center gap-2 pt-5 [@media(max-height:700px)]:pt-3">
          <Button
            size="lg"
            className="flex-1"
            aria-label="Explorar el mapa del campus"
            onClick={(e) => ir('/', e)}
          >
            Explorar
          </Button>
          <span className="dark">
            <Button
              variant="ghost"
              icon={Lock}
              className="text-sm"
              onClick={() => navigate('/admin/login')}
              aria-label="Ingresar a la administración"
            >
              Ingresar
            </Button>
          </span>
        </div>
      </section>
    </main>
  )
}
