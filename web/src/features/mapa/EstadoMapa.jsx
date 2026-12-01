import { useMemo, useState } from 'react'
import { MapaContext } from './useMapa.js'

// Estado compartido entre el mapa y el panel: capas ocultas, mapa base elegido,
// fila de la leyenda bajo el cursor (resalta sus elementos) y filtro de la lista.
export default function EstadoMapa({ children }) {
  const [ocultos, setOcultos] = useState(() => new Set())
  const [base, setBase] = useState('auto')
  const [resaltado, setResaltado] = useState(null)
  const [filtro, setFiltro] = useState(null)
  const valor = useMemo(
    () => ({
      ocultos,
      alternar: (clave) =>
        setOcultos((previo) => {
          const nuevo = new Set(previo)
          if (!nuevo.delete(clave)) nuevo.add(clave)
          return nuevo
        }),
      base,
      setBase,
      resaltado,
      setResaltado,
      filtro,
      setFiltro,
    }),
    [ocultos, base, resaltado, filtro],
  )
  return <MapaContext.Provider value={valor}>{children}</MapaContext.Provider>
}
