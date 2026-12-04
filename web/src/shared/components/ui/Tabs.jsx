import * as T from '@radix-ui/react-tabs'
import { motion } from 'motion/react'
import { useId, useState } from 'react'
import { springs } from '@/shared/config/motion.js'

// La pastilla activa se desliza entre pestañas (layoutId por instancia). Con movimiento reducido,
// motion salta al destino sin animar (MotionConfig reducedMotion="user" en App).
export function Tabs({ tabs, value, defaultValue, onValueChange, ...props }) {
  const grupo = useId()
  const [interno, setInterno] = useState(defaultValue ?? tabs[0]?.value)
  const activo = value ?? interno
  const cambiar = (v) => {
    setInterno(v)
    onValueChange?.(v)
  }
  return (
    <T.Root value={activo} onValueChange={cambiar} {...props}>
      <T.List className="bg-surface-2 flex gap-1 rounded-lg p-1">
        {tabs.map(({ value: v, label }) => (
          <T.Trigger
            key={v}
            value={v}
            className="text-text-muted hover:text-text data-[state=active]:text-text relative min-h-9 flex-1 rounded-md px-3 text-sm font-semibold transition-colors duration-150"
          >
            {activo === v && (
              <motion.span
                layoutId={`${grupo}-pastilla`}
                transition={springs.vivo}
                className="bg-surface shadow-1 absolute inset-0 rounded-md"
              />
            )}
            <span className="relative">{label}</span>
          </T.Trigger>
        ))}
      </T.List>
      {tabs.map(({ value: v, content }) => (
        <T.Content key={v} value={v} className="pt-3 outline-none">
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
          >
            {content}
          </motion.div>
        </T.Content>
      ))}
    </T.Root>
  )
}
