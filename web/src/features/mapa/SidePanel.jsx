import { AnimatePresence, motion } from 'motion/react'
import { ChevronLeft, PanelLeftOpen } from 'lucide-react'
import { useState } from 'react'
import IconButton from '@/shared/components/ui/IconButton.jsx'
import LogoUagrm from '@/shared/components/ui/LogoUagrm.jsx'
import { springs } from '@/shared/config/motion.js'
import ContenidoPanel from './ContenidoPanel.jsx'
import MarcaPanel from './MarcaPanel.jsx'

// Escritorio (≥768): panel de vidrio. Plegado no deja una franja vacía: queda un botón con el logo
// que lo vuelve a abrir.
export default function SidePanel() {
  const [colapsado, setColapsado] = useState(false)
  return (
    <AnimatePresence initial={false} mode="popLayout">
      {colapsado ? (
        <motion.button
          key="boton"
          type="button"
          aria-label="Abrir el panel"
          onClick={() => setColapsado(false)}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={springs.vivo}
          className="glass border-border shadow-3 absolute top-4 left-4 z-[1200] flex min-h-14 items-center gap-2.5 rounded-xl border py-2.5 pr-3.5 pl-3 transition-transform hover:-translate-y-0.5"
        >
          <LogoUagrm />
          <PanelLeftOpen aria-hidden className="text-text-muted size-5" />
        </motion.button>
      ) : (
        <motion.aside
          key="panel"
          aria-label="Panel lateral"
          initial={{ opacity: 0, x: -32 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -32 }}
          transition={springs.suave}
          className="glass border-border shadow-3 absolute top-4 bottom-4 left-4 z-[1200] flex w-[360px] flex-col overflow-hidden rounded-xl border"
        >
          <div className="flex items-center justify-between gap-1 p-2">
            <MarcaPanel />
            <IconButton
              icon={ChevronLeft}
              label="Plegar el panel"
              onClick={() => setColapsado(true)}
            />
          </div>
          <div className="flex-1 overflow-y-auto p-3">
            <ContenidoPanel />
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
