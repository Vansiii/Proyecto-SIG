import { cx } from '@/shared/lib/cx.js'

// Alto por contexto: sm barras compactas · md paneles y menú · lg páginas de error · xl login y portada.
const ALTO = { sm: 'h-6', md: 'h-8', lg: 'h-11', xl: 'h-16' }

/**
 * Logo UAGRM sin fondo. `fondo`: «claro» = colores originales; «oscuro» = «UA» en blanco (el azul
 * original no se lee sobre azul oscuro); «auto» = según el tema (`.dark`).
 * @param {{ tamano?: 'sm'|'md'|'lg'|'xl', fondo?: 'claro'|'oscuro'|'auto', className?: string }} props
 */
export default function LogoUagrm({ tamano = 'md', fondo = 'auto', className }) {
  const alto = ALTO[tamano]
  const img = (src, extra) => (
    <img
      src={src}
      alt="UAGRM"
      className={cx(alto, 'w-auto shrink-0 select-none', extra, className)}
    />
  )
  if (fondo === 'claro') return img('/logo-uagrm-color.png')
  if (fondo === 'oscuro') return img('/logo-uagrm-negativo.png')
  return (
    <>
      {img('/logo-uagrm-color.png', 'dark:hidden')}
      {img('/logo-uagrm-negativo.png', 'hidden dark:block')}
    </>
  )
}
