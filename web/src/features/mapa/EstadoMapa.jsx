import { useMemo, useRef, useState } from 'react'
import { MapaContext } from './useMapa.js'

// Estado compartido entre el mapa y el panel: capas ocultas, mapa base elegido,
// fila de la leyenda bajo el cursor (resalta sus elementos) y filtro de la lista.
export default function EstadoMapa({ children }) {
  const [ocultos, setOcultos] = useState(() => new Set())
  const [base, setBase] = useState('auto')
  const [resaltado, setResaltado] = useState(null)
  const [filtro, setFiltro] = useState(null)
  // Recorrido guiado: null (apagado) | { indice, pausado }.
  const [recorrido, setRecorrido] = useState(null)
  // «¿Qué hay aquí?» (T-013): null | { fase: 'ubicando'|'buscando'|'hallado', posicion, conBrujula, idOrgano }.
  // El rumbo vivo va en un ref (cambia ~60 veces por segundo): lo escribe la capa y lo lee el botón.
  const [aqui, setAqui] = useState(null)
  const rumboRef = useRef(null)
  const [sinPermiso, setSinPermiso] = useState(false) // CU-08 A2: el GPS fue denegado
  // Ruta (T-041): modo «elegir el inicio tocando el mapa» y paso de las indicaciones al que va la cámara.
  const [eligiendoOrigen, setEligiendoOrigen] = useState(false)
  const [pasoRuta, setPasoRuta] = useState(null)
  // Capas de otros grupos (T-072): ids encendidos (apagadas por defecto) y el elemento tocado.
  const [externas, setExternas] = useState(() => new Set())
  const [entidadExterna, setEntidadExterna] = useState(null)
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
      recorrido,
      setRecorrido,
      aqui,
      setAqui,
      rumboRef,
      sinPermiso,
      setSinPermiso,
      eligiendoOrigen,
      setEligiendoOrigen,
      pasoRuta,
      setPasoRuta,
      externas,
      alternarExterna: (id) =>
        setExternas((previo) => {
          const nuevo = new Set(previo)
          if (!nuevo.delete(id)) nuevo.add(id)
          return nuevo
        }),
      entidadExterna,
      setEntidadExterna,
    }),
    [
      ocultos,
      base,
      resaltado,
      filtro,
      recorrido,
      aqui,
      sinPermiso,
      eligiendoOrigen,
      pasoRuta,
      externas,
      entidadExterna,
    ],
  )
  return <MapaContext.Provider value={valor}>{children}</MapaContext.Provider>
}
