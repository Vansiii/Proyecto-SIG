import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { useLocation, useParams } from 'react-router'
import { springs } from '@/shared/config/motion.js'
import ContenidoPanel from './ContenidoPanel.jsx'
import { useCapas } from './useCapas.js'

// Anclajes: 96 px (asomada), 50 % y 92 % de la altura de la ventana.
const anclas = (alto) => [96, alto * 0.5, alto * 0.92]

// Móvil (<768): hoja arrastrable que se ancla; Esc la baja al primer anclaje.
// vaul se descartó: su Dialog es modal siempre (oculta el mapa a lectores y atrapa el foco).
export default function HojaInferior() {
  const [alto, setAlto] = useState(window.innerHeight)
  const { id } = useParams()
  // Ficha o ruta abiertas: la hoja sube a la mitad.
  const { pathname } = useLocation()
  const abierta = id ?? (pathname === '/ruta' ? 'ruta' : undefined)
  const [indice, setIndice] = useState(abierta ? 1 : 0)
  const [idPrevio, setIdPrevio] = useState(abierta)
  const puntos = anclas(alto)
  const cantidad = useCapas().data?.organos.features.length
  const total = puntos[2]

  useEffect(() => {
    const redimensionar = () => setAlto(window.innerHeight)
    const alTeclear = (e) => e.key === 'Escape' && setIndice(0)
    window.addEventListener('resize', redimensionar)
    window.addEventListener('keydown', alTeclear)
    return () => {
      window.removeEventListener('resize', redimensionar)
      window.removeEventListener('keydown', alTeclear)
    }
  }, [])

  // Al abrir una ficha la hoja sube a la mitad (M5); al cerrarla vuelve a asomar.
  if (abierta !== idPrevio) {
    setIdPrevio(abierta)
    setIndice(abierta ? 1 : 0)
  }

  // Al soltar: ancla más cercana a la posición proyectada con la velocidad.
  const soltar = (_, { offset, velocity }) => {
    const visible = puntos[indice] - offset.y - velocity.y * 0.2
    const cercano = puntos.reduce(
      (mejor, p, i) => (Math.abs(p - visible) < Math.abs(puntos[mejor] - visible) ? i : mejor),
      0,
    )
    setIndice(cercano)
  }

  return (
    <motion.section
      aria-label="Órganos especiales"
      drag="y"
      dragConstraints={{ top: total - puntos[2], bottom: total - puntos[0] }}
      dragElastic={0.1}
      dragMomentum={false}
      onDragEnd={soltar}
      initial={false}
      animate={{ y: total - puntos[indice] }}
      transition={springs.suave}
      style={{ height: total }}
      className="glass border-border shadow-3 fixed inset-x-0 bottom-0 z-[1200] flex flex-col rounded-t-xl border"
    >
      <div
        aria-hidden
        className="bg-border mx-auto my-2 h-1.5 w-10 shrink-0 cursor-grab rounded-full"
        onDoubleClick={() => setIndice((i) => (i + 1) % 3)}
      />
      {/* Título solo sobre la lista: con una ficha o una ruta abiertas, el contenido trae el suyo. */}
      {!abierta && (
        <h2 className="px-4 text-sm font-semibold">
          {cantidad ? `${cantidad} órganos especiales` : 'Órganos especiales'}
        </h2>
      )}
      <div className="flex-1 overflow-y-auto p-3">
        <ContenidoPanel />
      </div>
    </motion.section>
  )
}
