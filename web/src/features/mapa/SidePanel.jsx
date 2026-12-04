import { motion } from 'motion/react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import IconButton from '@/shared/components/ui/IconButton.jsx'
import { springs } from '@/shared/config/motion.js'
import ContenidoPanel from './ContenidoPanel.jsx'
import MarcaPanel from './MarcaPanel.jsx'

// Escritorio (≥768): panel de vidrio que colapsa a 64 px.
export default function SidePanel() {
  const [colapsado, setColapsado] = useState(false)
  return (
    <motion.aside
      aria-label="Panel lateral"
      initial={{ opacity: 0, x: -32 }}
      animate={{ width: colapsado ? 64 : 360, opacity: 1, x: 0 }}
      transition={springs.suave}
      className="glass border-border shadow-3 absolute top-4 bottom-4 left-4 z-[1200] flex flex-col overflow-hidden rounded-xl border"
    >
      <div className="flex items-center justify-between gap-1 p-2">
        {!colapsado && <MarcaPanel />}
        <IconButton
          icon={colapsado ? ChevronRight : ChevronLeft}
          label={colapsado ? 'Expandir panel' : 'Colapsar panel'}
          onClick={() => setColapsado((c) => !c)}
        />
      </div>
      {!colapsado && (
        <div className="flex-1 overflow-y-auto p-3">
          <ContenidoPanel />
        </div>
      )}
    </motion.aside>
  )
}
