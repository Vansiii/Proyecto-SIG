import { motion } from 'motion/react'
import { List, Lock, MapPin } from 'lucide-react'
import { flushSync } from 'react-dom'
import { useNavigate } from 'react-router'
import Button from '@/shared/components/ui/Button.jsx'
import { CLAVE_PORTADA } from '@/shared/config/constants.js'
import { fadeUp, stagger } from '@/shared/config/motion.js'
import { revelarDesde } from '@/shared/lib/revelado.js'
import LogoUagrm from '@/shared/components/ui/LogoUagrm.jsx'

// Imagen satelital real del campus (Esri World Imagery); si no carga queda el degradado azul.
const FOTO =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=-63.2015,-17.7795,-63.1905,-17.7710&bboxSR=4326&imageSR=3857&size=1200,900&format=jpg&f=image'

export default function InicioPage() {
  const navigate = useNavigate()
  const ir = (destino) => (e) => {
    sessionStorage.setItem(CLAVE_PORTADA, '1')
    // M1: barrido circular desde el botón pulsado (se omite con movimiento reducido)
    revelarDesde(e.currentTarget, () => flushSync(() => navigate(destino)))
  }
  return (
    <main className="flex min-h-dvh flex-col md:flex-row">
      <section
        aria-hidden
        className="bg-azul-900 relative h-[40vh] overflow-hidden md:h-auto md:flex-1"
      >
        <img
          src={FOTO}
          alt=""
          className="absolute inset-0 size-full animate-[kenburns_20s_ease-out_forwards] object-cover"
          onError={(e) => e.currentTarget.remove()}
        />
        <div className="from-azul-950 absolute inset-0 bg-gradient-to-t via-transparent to-transparent" />
        <p className="font-display absolute bottom-6 left-6 text-2xl font-semibold text-white">
          Ciudad Universitaria
        </p>
      </section>

      <section className="aurora flex flex-1 items-center p-8 text-white md:p-16">
        <motion.div
          variants={stagger(0.08)}
          initial="initial"
          animate="animate"
          className="mx-auto flex w-full max-w-md flex-col gap-4"
        >
          <motion.div variants={fadeUp} className="flex items-center gap-3">
            <LogoUagrm className="px-3 py-1.5 [&>img]:h-10" />
            <span className="text-sm font-semibold tracking-widest uppercase">
              Órganos Especiales · UAGRM
            </span>
          </motion.div>
          <motion.p
            variants={fadeUp}
            className="border-rojo-500 border-l-4 pl-3 text-sm text-white/85"
          >
            Sistema de Información Geográfica
          </motion.p>
          <motion.h1
            variants={fadeUp}
            className="font-display my-2 text-4xl leading-tight font-semibold"
          >
            Encuentra la Corte Electoral, la Defensoría y 4 órganos más, y llega caminando.
          </motion.h1>
          <motion.div variants={fadeUp}>
            <Button size="lg" icon={MapPin} className="w-full" onClick={ir('/')}>
              Explorar el mapa
            </Button>
          </motion.div>
          {/* .dark: el panel es azul en los dos temas; en claro el vidrio salía gris claro con texto blanco (§16, contraste AA). */}
          <motion.div variants={fadeUp} className="dark">
            <Button
              size="lg"
              variant="glass"
              icon={List}
              className="w-full text-white"
              onClick={ir('/')}
            >
              Ver los 6 órganos
            </Button>
          </motion.div>
          <motion.div variants={fadeUp} className="dark">
            <Button
              size="lg"
              variant="glass"
              icon={Lock}
              className="w-full text-white"
              onClick={() => navigate('/admin/login')}
            >
              Ingreso administrativo
            </Button>
          </motion.div>
        </motion.div>
      </section>
    </main>
  )
}
