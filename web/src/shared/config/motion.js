export const springs = {
  suave: { type: 'spring', stiffness: 260, damping: 30 },
  vivo: { type: 'spring', stiffness: 500, damping: 28 },
}
export const fadeUp = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 8 },
}
export const stagger = (s = 0.04) => ({ animate: { transition: { staggerChildren: s } } })
