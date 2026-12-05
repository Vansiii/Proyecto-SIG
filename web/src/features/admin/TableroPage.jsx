import { motion } from 'motion/react'
import { ArrowRight, Landmark, Layers, MapPinned, Route, Ruler, ShieldPlus } from 'lucide-react'
import { Link } from 'react-router'
import { useAuth } from '@/features/auth'
import Button from '@/shared/components/ui/Button.jsx'
import EmptyState from '@/shared/components/ui/EmptyState.jsx'
import Skeleton from '@/shared/components/ui/Skeleton.jsx'
import StatTile from '@/shared/components/ui/StatTile.jsx'
import { SECCIONES } from './secciones.js'
import { useResumen } from './useResumen.js'

const INDICADORES = [
  ['organosActivos', 'Órganos activos', Landmark],
  ['superficieTotalM2', 'Superficie total', Ruler, 'm²', 0],
  ['senderosKm', 'Senderos', Route, 'km', 2],
  ['puntosSeguridad', 'Puntos de seguridad', ShieldPlus],
  ['capasExternas', 'Capas externas', Layers],
]
// Acceso rápido: qué se hace en cada sección, en una línea.
const ACCESOS = {
  '/admin/organos': 'Datos, horarios y contacto de cada órgano.',
  '/admin/digitalizar': 'Dibuja el edificio y calcula su superficie.',
  '/admin/senderos': 'Red de senderos, extintores y centros médicos.',
  '/admin/capas-arcmap': 'Importa y exporta capas de ArcMap.',
}
const lista = { animate: { transition: { staggerChildren: 0.06 } } }
const item = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
}

export default function TableroPage() {
  const { usuario } = useAuth()
  const { data, isPending, isError, refetch, isFetching } = useResumen()
  return (
    <>
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="aurora mb-6 rounded-2xl p-6 text-white md:p-8"
      >
        <p className="text-xs font-semibold tracking-[0.16em] text-white/70 uppercase">
          {new Intl.DateTimeFormat('es-BO', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
          }).format(new Date())}
        </p>
        <h1 className="font-display mt-1 text-[32px] leading-tight font-semibold">
          Hola, {usuario.nombre}
        </h1>
        <p className="mt-1 text-white/80">Así está hoy el SIG de Órganos Especiales.</p>
      </motion.section>

      {isError ? (
        <div role="alert" className="mb-6 flex flex-col items-center gap-3 p-4 text-center">
          <p>No pudimos cargar el resumen. Revisa tu conexión.</p>
          <Button variant="secondary" loading={isFetching} onClick={() => refetch()}>
            Reintentar
          </Button>
        </div>
      ) : (
        <motion.ul
          variants={lista}
          initial="initial"
          animate="animate"
          className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3"
        >
          {INDICADORES.map(([clave, etiqueta, icon, unidad, decimales]) => (
            <motion.li key={clave} variants={item}>
              {isPending ? (
                <Skeleton className="h-[84px]" />
              ) : (
                <StatTile
                  valor={data[clave]}
                  etiqueta={etiqueta}
                  unidad={unidad}
                  icon={icon}
                  decimales={decimales}
                />
              )}
            </motion.li>
          ))}
        </motion.ul>
      )}

      {data?.senderosKm === 0 && (
        <EmptyState
          title="Aún no hay senderos"
          action={
            <Link to="/admin/senderos" aria-label="Dibujar el primer sendero">
              <Button variant="secondary" icon={MapPinned} tabIndex={-1}>
                Dibujar
              </Button>
            </Link>
          }
        >
          Sin senderos no se pueden trazar rutas a pie.
        </EmptyState>
      )}

      <h2 className="mt-8 mb-3 text-lg font-semibold">Accesos rápidos</h2>
      <motion.ul
        variants={lista}
        initial="initial"
        animate="animate"
        className="grid gap-3 sm:grid-cols-2"
      >
        {SECCIONES.filter((s) => ACCESOS[s.ruta]).map(({ ruta, etiqueta, icono: Icono }) => (
          <motion.li key={ruta} variants={item}>
            <Link
              to={ruta}
              className="group border-border bg-surface shadow-1 hover:border-azul-300 flex min-h-11 items-center gap-4 rounded-xl border p-4 transition-[translate,border-color] duration-200 hover:-translate-y-0.5"
            >
              <span className="bg-azul-100 text-azul-800 dark:bg-azul-900 dark:text-azul-200 group-hover:bg-rojo-600 grid size-11 shrink-0 place-items-center rounded-xl transition-colors group-hover:text-white">
                <Icono aria-hidden className="size-5" strokeWidth={1.75} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{etiqueta}</span>
                <span className="text-text-muted block text-sm">{ACCESOS[ruta]}</span>
              </span>
              <ArrowRight
                aria-hidden
                className="text-text-muted size-5 shrink-0 transition-transform group-hover:translate-x-1"
              />
            </Link>
          </motion.li>
        ))}
      </motion.ul>
    </>
  )
}
