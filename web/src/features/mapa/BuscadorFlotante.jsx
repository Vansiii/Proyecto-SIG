import { Search } from 'lucide-react'

// Visual por ahora; la búsqueda real llega con T-011.
export default function BuscadorFlotante({ ref, onAbrirPaleta }) {
  return (
    <div className="glass border-border shadow-2 absolute top-4 right-4 left-4 z-[1300] flex min-h-12 items-center gap-2 rounded-full border px-4 md:left-[392px] md:max-w-md">
      <Search aria-hidden className="text-text-muted size-5" />
      <input
        ref={ref}
        type="search"
        aria-label="Buscar órgano"
        placeholder="Buscar órgano…"
        className="min-h-11 flex-1 bg-transparent outline-none"
      />
      <button
        type="button"
        onClick={onAbrirPaleta}
        aria-label="Abrir paleta de comandos"
        className="text-text-muted border-border hidden rounded-sm border px-2 py-0.5 text-xs md:block"
      >
        Ctrl K
      </button>
    </div>
  )
}
