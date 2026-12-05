import { motion } from 'motion/react'
import { ArrowLeft, ShieldCheck } from 'lucide-react'
import { Suspense } from 'react'
import { Link } from 'react-router'
import { LoginForm } from '@/features/auth'
import LogoUagrm from '@/shared/components/ui/LogoUagrm.jsx'

// Foto real y reciente del campus (Wikimedia Commons, CC BY-SA 4.0: la licencia exige citar autor y licencia).
const FOTO = {
  src: '/img/campus-humanidades-1600.webp',
  srcSet: '/img/campus-humanidades-960.webp 960w, /img/campus-humanidades-1600.webp 1600w',
  credito: 'Facultad de Humanidades, 2025 · Foto: Parallelepiped09, CC BY-SA 4.0',
  fuente: 'https://commons.wikimedia.org/wiki/File:UAGRM,_Bolivia.jpg',
}

const entra = {
  oculto: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
}

export default function LoginPage() {
  return (
    <main className="bg-bg grid min-h-dvh lg:h-dvh lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:overflow-hidden">
      {/* Escritorio: panel de marca con la foto del campus. En celular solo el formulario. */}
      <section className="relative hidden overflow-hidden lg:block">
        <motion.img
          initial={{ scale: 1.12 }}
          animate={{ scale: 1 }}
          transition={{ duration: 6, ease: 'easeOut' }}
          src={FOTO.src}
          srcSet={FOTO.srcSet}
          sizes="55vw"
          alt=""
          className="absolute inset-0 size-full object-cover"
        />
        <div
          aria-hidden
          className="from-azul-950/95 via-azul-900/70 to-azul-800/10 absolute inset-0 bg-gradient-to-t"
        />
        <div className="relative flex h-full flex-col justify-between p-10 text-white">
          <div>
            <LogoUagrm fondo="oscuro" tamano="xl" />
          </div>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-md"
          >
            <p className="text-rojo-300 text-xs font-semibold tracking-[0.2em] uppercase">
              Sistema de Información Geográfica
            </p>
            <p className="font-display mt-3 text-[44px] leading-[1.05] font-semibold text-balance">
              Órganos Especiales de la UAGRM
            </p>
            <p className="mt-4 text-white/80">
              Digitaliza los edificios, mantén la red de senderos y comparte capas con ArcMap.
            </p>
          </motion.div>
          <a
            href={FOTO.fuente}
            target="_blank"
            rel="noreferrer"
            className="text-xs text-white/65 hover:text-white"
          >
            {FOTO.credito}
          </a>
        </div>
      </section>

      {/* Columna del formulario: trama de puntos del plano, tarjeta y salida clara al mapa público
          (la mayoría de quienes llegan aquí no administra: se les ofrece volver sin buscar). */}
      <div className="relative isolate flex flex-col overflow-hidden px-5 py-6 sm:px-10">
        <div
          aria-hidden
          className="text-azul-800/15 dark:text-azul-300/10 absolute inset-0 -z-10 [background-image:radial-gradient(currentColor_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_center,#000_30%,transparent_75%)] [background-size:22px_22px]"
        />
        <div
          aria-hidden
          className="bg-rojo-600/10 absolute -top-32 -right-32 -z-10 size-96 rounded-full blur-3xl"
        />
        <div
          aria-hidden
          className="bg-celeste-500/10 absolute -bottom-40 -left-24 -z-10 size-96 rounded-full blur-3xl"
        />

        <Link
          to="/"
          aria-label="Volver al mapa"
          title="Volver al mapa"
          className="border-border bg-surface text-text hover:bg-surface-2 shadow-1 absolute top-4 left-4 z-10 grid size-11 place-items-center rounded-full border transition-colors sm:top-6 sm:left-6"
        >
          <ArrowLeft aria-hidden className="size-5" />
        </Link>
        <div className="flex flex-1 items-center justify-center">
          <motion.div
            initial="oculto"
            animate="visible"
            variants={{ visible: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } } }}
            className="w-full max-w-md"
          >
            <motion.div variants={entra} className="mb-6 lg:hidden">
              <LogoUagrm tamano="lg" />
            </motion.div>
            <motion.div
              variants={entra}
              className="border-border bg-surface shadow-3 rounded-2xl border p-6 sm:p-7"
            >
              <span className="bg-azul-100 text-azul-800 dark:bg-azul-900 dark:text-azul-200 grid size-12 place-items-center rounded-xl">
                <ShieldCheck aria-hidden className="size-6" strokeWidth={1.75} />
              </span>
              <p className="text-text-muted mt-5 text-xs font-semibold tracking-[0.18em] uppercase">
                UAGRM · SIG
              </p>
              <h1 className="font-display mt-1 text-[30px] leading-[36px] font-semibold">
                Ingreso administrativo
              </h1>
              <p className="text-text-muted mt-2 text-sm">
                Para el personal que mantiene el mapa de los Órganos Especiales.
              </p>
              <div className="mt-5">
                <Suspense>
                  <LoginForm />
                </Suspense>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </main>
  )
}
