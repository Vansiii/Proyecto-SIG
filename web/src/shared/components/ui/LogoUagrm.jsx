import { cx } from '@/shared/lib/cx.js'

// Logo de la UAGRM sobre una pastilla blanca: el azul del escudo no se lee sobre fondos azules ni en modo oscuro.
export default function LogoUagrm({ className }) {
  return (
    <span
      className={cx(
        'shadow-1 inline-grid shrink-0 place-items-center rounded-lg bg-white px-2 py-1',
        className,
      )}
    >
      <img src="/logo-uagrm.png" alt="UAGRM" className="h-7 w-auto" />
    </span>
  )
}
