import { motion } from 'motion/react'
import { ArrowRight, Footprints, List, Lock, MapPin } from 'lucide-react'
import { flushSync } from 'react-dom'
import { useNavigate } from 'react-router'
import Button from '@/shared/components/ui/Button.jsx'
import LogoUagrm from '@/shared/components/ui/LogoUagrm.jsx'
import { useContador } from '@/shared/components/ui/StatTile.jsx'
import { CLAVE_PORTADA } from '@/shared/config/constants.js'
import { fadeUp, stagger } from '@/shared/config/motion.js'
import { TIPOS_ORGANO } from '@/shared/config/tiposOrgano.js'
import { revelarDesde } from '@/shared/lib/revelado.js'
import { useCampus } from '@/features/mapa/useCampus.js'
import { useCapas } from '@/features/mapa/useCapas.js'

// Satélite del campus (Esri World Imagery) pedido en Web Mercator con una extensión exacta de 4:3: así los
// pines de los órganos caen en su sitio dentro de la imagen. Es solo proyección de pantalla, como hace
// Leaflet; ningún cálculo espacial (regla 7). El campus queda a la derecha (68 %) y arriba (35 %), libre del texto.
const R = 6378137
const mx = (lng) => (lng * Math.PI * R) / 180
const my = (lat) => R * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360))
const ANCHO = mx(0.016)
const ALTO = ANCHO * 0.75
const X0 = mx(-63.1942) - 0.68 * ANCHO
const Y1 = my(-17.7774) + 0.35 * ALTO
const FOTO = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=${[
  X0,
  Y1 - ALTO,
  X0 + ANCHO,
  Y1,
].join(',')}&bboxSR=3857&imageSR=3857&size=1600,1200&format=jpg&f=image`
// Anillos del límite del campus como trazo SVG en el sistema de la imagen (1600 × 1200).
const trazoLimite = (limite) =>
  (limite?.features ?? [])
    .flatMap(({ geometry: g }) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates))
    .map(
      ([anillo]) =>
        anillo
          .map(([lng, lat], i) => {
            const x = ((mx(lng) - X0) / ANCHO) * 1600
            const y = ((Y1 - my(lat)) / ALTO) * 1200
            return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`
          })
          .join('') + 'Z',
    )
    .join('')
const enFoto = ([lng, lat]) => ({
  left: `${((mx(lng) - X0) / ANCHO) * 100}%`,
  top: `${((Y1 - my(lat)) / ALTO) * 100}%`,
})

function Cifra({ valor, etiqueta }) {
  const texto = useContador(valor ?? 0)
  return (
    <div className="border-l border-white/15 pl-4 first:border-l-0 first:pl-0">
      <p className="font-display text-4xl leading-none font-semibold tabular-nums">
        {valor == null ? '—' : texto}
      </p>
      <p className="mt-1 text-xs font-medium tracking-wide text-white/70 uppercase">{etiqueta}</p>
    </div>
  )
}

export default function InicioPage() {
  const navigate = useNavigate()
  const capas = useCapas()
  const campus = useCampus()
  const organos = capas.data?.organos.features ?? []
  const ir = (destino) => (e) => {
    sessionStorage.setItem(CLAVE_PORTADA, '1')
    // M1: barrido circular desde el botón pulsado (se omite con movimiento reducido)
    revelarDesde(e.currentTarget, () => flushSync(() => navigate(destino)))
  }

  return (
    <main className="bg-azul-950 relative isolate min-h-dvh overflow-hidden text-white">
      {/* Caja 4:3 que cubre la pantalla como object-cover; en móvil se corre para que el campus quede a la vista. */}
      <div
        aria-hidden
        className="absolute top-1/2 left-1/2 -z-20 aspect-[4/3] w-[max(100%,calc(100dvh*4/3))] -translate-x-[74%] -translate-y-[64%] md:-translate-x-1/2 md:-translate-y-1/2"
      >
        <div className="size-full animate-[kenburns_24s_ease-out_forwards]">
          <img
            src={FOTO}
            alt=""
            className="size-full object-cover"
            onError={(e) => e.currentTarget.remove()}
          />
          {campus.data && (
            <svg viewBox="0 0 1600 1200" className="absolute inset-0 size-full">
              <path d={trazoLimite(campus.data.limite)} className="limite-portada" pathLength="1" />
            </svg>
          )}
          {organos.map(({ geometry, properties }, i) => {
            const tipo = TIPOS_ORGANO[properties.tipoOrgano]
            if (!tipo) return null
            const { color, Glifo } = tipo
            return (
              <span
                key={properties.idOrgano}
                className="pin-portada grid size-9 place-items-center"
                style={{ ...enFoto(geometry.coordinates), '--i': i, '--c': color }}
              >
                <span
                  className="relative grid size-9 place-items-center rounded-full border-2 border-white shadow-[0_6px_16px_rgb(0_0_0/0.45)]"
                  style={{ backgroundColor: color }}
                >
                  <Glifo className="size-4" strokeWidth={2} />
                </span>
              </span>
            )
          })}
        </div>
      </div>

      {/* Velos: oscurecen bajo el texto y tiñen con la luz de marca. */}
      <div
        aria-hidden
        className="from-azul-950 via-azul-950/85 to-azul-950/5 md:via-azul-950/70 absolute inset-0 -z-10 bg-gradient-to-t md:bg-gradient-to-r md:to-transparent"
      />
      <div
        aria-hidden
        className="aurora absolute inset-0 -z-10 opacity-45 mix-blend-screen [background:transparent]"
      />

      <header className="relative flex items-center justify-between gap-3 p-5 md:px-12 md:py-8">
        <div className="flex items-center gap-3">
          <LogoUagrm className="px-3 py-1.5 [&>img]:h-8" />
          <span className="hidden text-xs font-semibold tracking-[0.2em] uppercase sm:inline">
            Órganos Especiales
          </span>
        </div>
        <span className="dark">
          <Button size="sm" variant="ghost" icon={Lock} onClick={() => navigate('/admin/login')}>
            Ingreso administrativo
          </Button>
        </span>
      </header>

      <section className="relative flex min-h-[calc(100dvh-88px)] items-end px-5 pb-10 md:min-h-[calc(100dvh-112px)] md:items-center md:px-12 md:pb-24">
        <motion.div
          variants={stagger(0.09)}
          initial="initial"
          animate="animate"
          className="flex w-full max-w-xl flex-col gap-6"
        >
          <motion.p
            variants={fadeUp}
            className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold tracking-wide backdrop-blur-sm"
          >
            <span className="bg-rojo-500 shadow-rojo-500 size-1.5 rounded-full shadow-[0_0_10px]" />
            Sistema de Información Geográfica · UAGRM
          </motion.p>
          <motion.h1
            variants={fadeUp}
            className="font-display text-[clamp(2.1rem,5.4vw,4.5rem)] leading-[1.02] font-semibold"
          >
            Encuentra la Corte Electoral, la Defensoría y 4 órganos más, y{' '}
            <em className="texto-degradado font-semibold italic">llega caminando.</em>
          </motion.h1>
          <motion.p variants={fadeUp} className="max-w-md text-base text-white/75 md:text-lg">
            Fichas de atención, horarios y rutas a pie por los senderos de la Ciudad Universitaria,
            con los extintores y centros médicos del camino.
          </motion.p>

          <motion.div variants={fadeUp} className="flex flex-col gap-3 sm:flex-row">
            <Button
              size="lg"
              icon={ArrowRight}
              iconRight
              className="group sm:flex-1 [&>svg]:transition-transform hover:[&>svg]:translate-x-1"
              onClick={ir('/')}
            >
              Explorar el mapa
            </Button>
            {/* .dark: vidrio oscuro también en tema claro (la portada siempre es azul, §16 contraste AA). */}
            <span className="dark sm:flex-1">
              <Button size="lg" variant="glass" icon={List} className="w-full" onClick={ir('/')}>
                Ver los 6 órganos
              </Button>
            </span>
          </motion.div>

          <motion.div
            variants={fadeUp}
            className="mt-2 grid max-w-md grid-cols-3 gap-4 border-t border-white/10 pt-6"
          >
            <Cifra valor={capas.data ? organos.length : null} etiqueta="Órganos" />
            <Cifra valor={campus.data?.modulos.features.length ?? null} etiqueta="Módulos" />
            <div className="border-l border-white/15 pl-4">
              <Footprints aria-hidden className="text-celeste-300 size-9" strokeWidth={1.5} />
              <p className="mt-1 text-xs font-medium tracking-wide text-white/70 uppercase">
                Rutas a pie
              </p>
            </div>
          </motion.div>
        </motion.div>
      </section>

      <p className="absolute right-4 bottom-3 flex items-center gap-1.5 text-[11px] text-white/60">
        <MapPin aria-hidden className="size-3" /> Ciudad Universitaria, Santa Cruz · Imagen © Esri
      </p>
    </main>
  )
}
