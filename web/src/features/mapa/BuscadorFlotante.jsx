import { Search, X } from 'lucide-react'
import { useId, useState } from 'react'
import { useNavigate } from 'react-router'
import Badge from '@/shared/components/ui/Badge.jsx'
import Chip from '@/shared/components/ui/Chip.jsx'
import { TIPOS_ORGANO } from '@/shared/config/tiposOrgano.js'
import { useDebounce } from '@/shared/hooks/useDebounce.js'
import { estadoHorario } from '@/shared/lib/horario.js'
import { useBuscar } from './useOrganos.js'

function Opcion({ organo, id, activa, onElegir }) {
  const { color, Glifo } = TIPOS_ORGANO[organo.tipoOrgano]
  const estado = estadoHorario(organo.horario)
  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events -- el teclado vive en el input (aria-activedescendant)
    <li
      id={id}
      role="option"
      aria-selected={activa}
      onClick={() => onElegir(organo)}
      className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-2 ${activa ? 'bg-surface-2' : ''}`}
    >
      <span
        className="grid size-8 shrink-0 place-items-center rounded-full text-white"
        style={{ background: color }}
      >
        <Glifo aria-hidden className="size-4" />
      </span>
      <span className="flex-1 text-sm font-medium">{organo.nombre}</span>
      {estado && <Badge variant={estado} />}
    </li>
  )
}

// CU-07: combobox accesible (WAI-ARIA) con sugerencias en vivo, chips por tipo y alternativa sin resultados.
export default function BuscadorFlotante({ ref, onAbrirPaleta }) {
  const navigate = useNavigate()
  const listaId = useId()
  const [texto, setTexto] = useState('')
  const [tipo, setTipo] = useState(null)
  const [abierto, setAbierto] = useState(false)
  const [activo, setActivo] = useState(-1)
  const q = useDebounce(texto.trim(), 200)
  const busqueda = useBuscar(q, tipo)
  const todos = useBuscar()
  const resultados = busqueda.data ?? []
  const sinResultados = busqueda.isSuccess && resultados.length === 0
  const opciones = sinResultados ? (todos.data ?? []) : resultados

  const elegir = (organo) => {
    setTexto(organo.nombre)
    setAbierto(false)
    setActivo(-1)
    navigate(`/organo/${organo.idOrgano}`)
  }
  const alTeclear = (e) => {
    if (e.key === 'Escape') {
      setAbierto(false)
      setActivo(-1)
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      setAbierto(true)
      const paso = e.key === 'ArrowDown' ? 1 : -1
      setActivo((a) => (a + paso + opciones.length) % (opciones.length || 1))
    } else if (e.key === 'Enter' && opciones[activo]) {
      e.preventDefault()
      elegir(opciones[activo])
    }
  }
  const opcionId = (i) => `${listaId}-${i}`

  return (
    <div
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setAbierto(false)}
      className="absolute top-4 right-4 left-4 z-[1300] md:right-20 md:left-[392px] md:mx-auto md:max-w-md xl:inset-x-0"
    >
      <div className="glass border-border shadow-2 flex min-h-12 items-center gap-2 rounded-full border px-4">
        <Search aria-hidden className="text-text-muted size-5" />
        <input
          ref={ref}
          type="search"
          role="combobox"
          aria-label="Buscar órgano"
          aria-expanded={abierto}
          aria-controls={listaId}
          aria-autocomplete="list"
          aria-activedescendant={activo >= 0 ? opcionId(activo) : undefined}
          placeholder="Buscar órgano…"
          value={texto}
          onChange={(e) => {
            setTexto(e.target.value)
            setActivo(-1)
            setAbierto(true)
          }}
          onFocus={() => setAbierto(true)}
          onKeyDown={alTeclear}
          className="min-h-11 flex-1 bg-transparent outline-none [&::-webkit-search-cancel-button]:appearance-none"
        />
        {texto && (
          <button
            type="button"
            aria-label="Limpiar búsqueda"
            onClick={() => {
              setTexto('')
              setTipo(null)
              setAbierto(false)
              navigate('/')
            }}
            className="text-text-muted"
          >
            <X aria-hidden className="size-5" />
          </button>
        )}
        <button
          type="button"
          onClick={onAbrirPaleta}
          aria-label="Abrir paleta de comandos"
          className="text-text-muted border-border hidden rounded-sm border px-2 py-0.5 text-xs md:block"
        >
          Ctrl K
        </button>
      </div>
      <p role="status" className="sr-only">
        {abierto && busqueda.isSuccess
          ? sinResultados
            ? 'No se encontraron resultados'
            : `${resultados.length} resultados`
          : ''}
      </p>
      {abierto && (
        // mousedown no debe quitar el foco del input: si no, la lista se cierra antes del clic.
        // eslint-disable-next-line jsx-a11y/no-static-element-interactions -- solo evita perder el foco
        <div
          onMouseDown={(e) => e.preventDefault()}
          className="glass border-border shadow-3 mt-2 rounded-xl border p-2"
        >
          <div
            className="mb-2 flex flex-wrap gap-2"
            role="group"
            aria-label="Filtrar la búsqueda por tipo"
          >
            {Object.entries(TIPOS_ORGANO).map(([id, { etiqueta, color, Glifo }]) => (
              <Chip
                key={id}
                icon={Glifo}
                color={color}
                selected={tipo === id}
                aria-label={etiqueta}
                title={etiqueta}
                onClick={() => setTipo(tipo === id ? null : id)}
              />
            ))}
          </div>
          {busqueda.isError && (
            <p role="alert" className="text-text-muted p-2 text-sm">
              No pudimos buscar. Revisa tu conexión.
            </p>
          )}
          {sinResultados && (
            <p className="text-text-muted p-2 text-sm">
              No se encontraron resultados. Estos son los órganos disponibles:
            </p>
          )}
          <ul id={listaId} role="listbox" aria-label="Órganos" className="max-h-64 overflow-y-auto">
            {opciones.map((o, i) => (
              <Opcion
                key={o.idOrgano}
                organo={o}
                id={opcionId(i)}
                activa={i === activo}
                onElegir={elegir}
              />
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
