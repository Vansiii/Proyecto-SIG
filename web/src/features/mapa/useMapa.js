import { createContext, useContext } from 'react'

export const MapaContext = createContext(null)
export const useMapa = () => useContext(MapaContext)
