import { Search } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import Chip from '@/shared/components/ui/Chip.jsx'
import EmptyState from '@/shared/components/ui/EmptyState.jsx'
import Skeleton from '@/shared/components/ui/Skeleton.jsx'
import { TIPOS_MODULO } from '@/shared/config/modulos.js'
import { useCampus } from './useCampus.js'

const plano = (s) =>
  s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
const nf = new Intl.NumberFormat('es-BO', { maximumFractionDigits: 0 })

// Los módulos del campus como lista con búsqueda y filtro por tipo (alternativa accesible al mapa).
export default function ListaModulos() {
  const { data, isPending } = useCampus()
  const [q, setQ] = useState('')
  const [tipo, setTipo] = useState(null)
  const navigate = useNavigate()
  if (isPending)
    return (
      <div aria-busy className="flex flex-col gap-2">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-11" />
        ))}
      </div>
    )
  const todos = data?.modulos?.features.map((f) => f.properties) ?? []
  const conteo = (t) => todos.filter((m) => m.tipo === t).length
  const visibles = todos.filter(
    (m) =>
      (!tipo || m.tipo === tipo) &&
      plano(`${m.nombre} ${m.codigo ?? ''} ${m.facultad ?? ''}`).includes(plano(q)),
  )
  return (
    <>
      <label className="border-border bg-surface focus-within:border-focus mb-3 flex min-h-11 items-center gap-2 rounded-md border px-3">
        <Search aria-hidden className="text-text-muted size-4" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar módulo o facultad"
          aria-label="Buscar módulo"
          className="min-w-0 flex-1 bg-transparent text-sm outline-none"
        />
      </label>
      <div role="group" aria-label="Filtrar módulos por tipo" className="mb-3 flex flex-wrap gap-2">
        {Object.entries(TIPOS_MODULO)
          .filter(([t]) => conteo(t) > 0)
          .map(([t, { etiqueta, color, Glifo }]) => (
            <Chip
              key={t}
              icon={Glifo}
              color={color}
              count={conteo(t)}
              selected={tipo === t}
              aria-label={etiqueta}
              onClick={() => setTipo(tipo === t ? null : t)}
            />
          ))}
      </div>
      {visibles.length === 0 ? (
        <EmptyState title="Ningún módulo coincide" />
      ) : (
        <ul className="flex flex-col gap-1">
          {visibles.map((m, i) => {
            const { color, Glifo } = TIPOS_MODULO[m.tipo] ?? TIPOS_MODULO.Otro
            return (
              <li key={m.idModulo} className="entra" style={{ '--i': Math.min(i, 12) }}>
                <button
                  type="button"
                  onClick={() => navigate(`/modulo/${m.idModulo}`)}
                  className="hover:bg-surface-2 flex min-h-11 w-full items-center gap-3 rounded-md px-2 text-left transition"
                >
                  <span
                    className="grid size-8 shrink-0 place-items-center rounded-full text-white"
                    style={{ background: color }}
                  >
                    <Glifo aria-hidden className="size-4" />
                  </span>
                  <span className="flex-1 text-sm font-medium">{m.nombre}</span>
                  <span className="text-text-muted text-xs tabular-nums">
                    {nf.format(m.areaM2)} m²
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
