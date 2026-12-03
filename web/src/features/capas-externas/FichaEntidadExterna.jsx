import { ArrowLeft } from 'lucide-react'
import Button from '@/shared/components/ui/Button.jsx'
import { claveLegible, nombreEntidad, valorLegible } from './estilo.js'

// T-072 S4: ficha genérica de un elemento de otra capa: nombre, capa, grupo y tabla de atributos.
export default function FichaEntidadExterna({ entidad, onCerrar }) {
  const { capa, propiedades } = entidad
  const nombre = nombreEntidad(propiedades, capa.campoEtiqueta)
  const filas = Object.entries(propiedades ?? {})
  return (
    <article aria-labelledby="ficha-externa-titulo">
      <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={onCerrar} className="mb-2">
        Volver
      </Button>
      <p className="text-text-muted text-xs font-semibold tracking-wide uppercase">
        Capa de otro grupo
      </p>
      <h2 id="ficha-externa-titulo" className="font-display text-xl font-semibold">
        {nombre ?? 'Elemento sin nombre'}
      </h2>
      <p className="text-text-muted mb-3 text-sm">
        {capa.nombre}
        {capa.grupoOrigen ? ` · ${capa.grupoOrigen}` : ''}
      </p>
      {filas.length === 0 ? (
        <p className="text-text-muted text-sm">Este elemento no trae atributos.</p>
      ) : (
        <table className="w-full text-sm">
          <caption className="sr-only">Atributos del elemento</caption>
          <tbody>
            {filas.map(([k, v]) => (
              <tr key={k} className="border-border border-b last:border-0">
                <th
                  scope="row"
                  className="text-text-muted py-1.5 pr-3 text-left align-top font-medium"
                >
                  {claveLegible(k)}
                </th>
                <td className="py-1.5 break-words">
                  {v === null || v === undefined || v === '' ? (
                    <span className="text-text-muted">{valorLegible(v)}</span>
                  ) : (
                    valorLegible(v)
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </article>
  )
}
