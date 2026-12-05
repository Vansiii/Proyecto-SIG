import { motion } from 'motion/react'
import { ArrowLeft } from 'lucide-react'
import { Suspense } from 'react'
import { Link } from 'react-router'
import { LoginForm } from '@/features/auth'
import LogoUagrm from '@/shared/components/ui/LogoUagrm.jsx'
import { springs } from '@/shared/config/motion.js'

// Foto real y reciente del campus (Wikimedia Commons, CC BY-SA 4.0: la licencia exige citar autor y licencia).
const FOTO = {
  src: '/img/campus-humanidades-1600.webp',
  srcSet: '/img/campus-humanidades-960.webp 960w, /img/campus-humanidades-1600.webp 1600w',
  credito: 'Facultad de Humanidades, 2025 · Foto: Parallelepiped09, CC BY-SA 4.0',
  fuente: 'https://commons.wikimedia.org/wiki/File:UAGRM,_Bolivia.jpg',
}

export default function LoginPage() {
  return (
    <main className="bg-bg grid min-h-dvh lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      {/* Escritorio: panel de marca con la foto del campus. En celular solo el formulario. */}
      <section className="relative hidden overflow-hidden lg:block">
        <img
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
          <div className="max-w-md">
            <p className="text-rojo-300 text-xs font-semibold tracking-[0.2em] uppercase">
              Sistema de Información Geográfica
            </p>
            <p className="font-display mt-3 text-[44px] leading-[1.05] font-semibold text-balance">
              Órganos Especiales de la UAGRM
            </p>
            <p className="mt-4 text-white/80">
              Digitaliza los edificios, mantén la red de senderos y comparte capas con ArcMap.
            </p>
          </div>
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

      <div className="flex items-center justify-center px-5 py-10 sm:px-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={springs.suave}
          className="w-full max-w-sm"
        >
          <div className="mb-8 lg:hidden">
            <LogoUagrm tamano="lg" />
          </div>
          <p className="text-text-muted text-xs font-semibold tracking-[0.18em] uppercase">
            UAGRM · SIG
          </p>
          <h1 className="font-display mt-1 text-[32px] leading-[38px] font-semibold">
            Ingreso administrativo
          </h1>
          <p className="text-text-muted mt-2 mb-8 text-sm">
            Solo para el personal que administra el mapa de los Órganos Especiales.
          </p>
          <Suspense>
            <LoginForm />
          </Suspense>
          <Link
            to="/"
            aria-label="Volver al mapa"
            className="text-text-muted hover:text-text mt-6 inline-flex min-h-11 items-center gap-1.5 py-2 text-sm transition-colors"
          >
            <ArrowLeft aria-hidden className="size-4" />
            Volver
          </Link>
        </motion.div>
      </div>
    </main>
  )
}
