import { Navigation } from 'lucide-react'
import { useNavigate } from 'react-router'
import { useCapas } from '@/features/mapa'
import Skeleton from '@/shared/components/ui/Skeleton.jsx'
import { TIPOS_ORGANO } from '@/shared/config/tiposOrgano.js'
import { urlRuta } from './ruta.js'

// Paso 1 de la ruta (CU-09) sin pasar por la ficha: elegir a qué órgano ir. El paso 2 es el inicio.
export default function ElegirDestino() {
  const { data } = useCapas()
  const navigate = useNavigate()
  if (!data)
    return (
      <div aria-busy className="flex flex-col gap-2">
        <Skeleton className="h-12" />
        <Skeleton className="h-12" />
      </div>
    )
  return (
    <section aria-labelledby="destino-titulo">
      <h2 id="destino-titulo" className="font-display text-xl font-semibold">
        ¿A dónde vas?
      </h2>
      <p className="text-text-muted mb-3 text-sm">
        Elige el órgano y después desde dónde sales. Te guiamos a pie por los senderos del campus.
      </p>
      <ul className="flex flex-col gap-1">
        {data.organos.features.map(({ properties: { idOrgano, nombre, tipoOrgano } }) => {
          const { color, Glifo } = TIPOS_ORGANO[tipoOrgano]
          return (
            <li key={idOrgano}>
              <button
                type="button"
                onClick={() => navigate(urlRuta(idOrgano))}
                className="group border-border hover:bg-surface-2 flex min-h-12 w-full items-center gap-3 rounded-lg border px-3 text-left text-sm font-medium transition"
              >
                <span
                  className="grid size-8 shrink-0 place-items-center rounded-lg text-white"
                  style={{ background: color }}
                >
                  <Glifo aria-hidden className="size-4" />
                </span>
                <span className="flex-1">{nombre}</span>
                <Navigation
                  aria-hidden
                  className="text-text-muted group-hover:text-primary size-4 shrink-0 transition group-hover:rotate-12"
                />
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
