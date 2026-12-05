import { motion } from 'motion/react'
import { ArrowLeft } from 'lucide-react'
import { Suspense } from 'react'
import { Link } from 'react-router'
import { LoginForm } from '@/features/auth'
import LogoUagrm from '@/shared/components/ui/LogoUagrm.jsx'
import { springs } from '@/shared/config/motion.js'

export default function LoginPage() {
  return (
    <main className="aurora grid min-h-screen place-items-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={springs.suave}
        className="relative w-full max-w-sm"
      >
        {/* Borde de luz: degradado de marca detrás de la tarjeta, visible como filo de 1 px. */}
        <div
          aria-hidden
          className="from-rojo-500/70 to-celeste-400/60 absolute -inset-px rounded-[25px] bg-gradient-to-br via-white/10"
        />
        <div className="glass shadow-3 relative rounded-xl p-7">
          <LogoUagrm className="mb-6 px-3 py-1.5" />
          <p className="text-text-muted text-xs font-semibold tracking-[0.18em] uppercase">
            UAGRM · SIG
          </p>
          <h1 className="font-display mt-1 mb-6 text-[32px] leading-[38px] font-semibold">
            Ingreso administrativo
          </h1>
          <Suspense>
            <LoginForm />
          </Suspense>
          <Link
            to="/"
            aria-label="Volver al mapa"
            className="text-text-muted hover:text-text mt-5 inline-flex min-h-11 items-center gap-1.5 py-2 text-sm transition-colors"
          >
            <ArrowLeft aria-hidden className="size-4" />
            Volver
          </Link>
        </div>
      </motion.div>
    </main>
  )
}
