import {
  Baby,
  DoorOpen,
  FileSearch,
  FireExtinguisher,
  HeartPulse,
  Info,
  Scale,
  ShieldCheck,
  Tv,
  University,
  Vote,
} from 'lucide-react'

// Único lugar con los colores de categoría (DESIGN_SYSTEM §2.4); leyenda y capas leen de aquí.
export const TIPOS_ORGANO = {
  corte_electoral: { etiqueta: 'Corte Electoral Universitaria', color: '#2F6FED', Glifo: Vote },
  defensoria_universitaria: {
    etiqueta: 'Defensoría Universitaria',
    color: '#0E9F6E',
    Glifo: ShieldCheck,
  },
  guarderia: { etiqueta: 'Guardería Universitaria', color: '#F59E0B', Glifo: Baby },
  canal_tv: { etiqueta: 'Canal 11 TV Universitaria', color: '#8B5CF6', Glifo: Tv },
  tribunal_justicia: {
    etiqueta: 'Tribunal de Justicia Universitaria',
    color: '#DB2777',
    Glifo: Scale,
  },
  contraloria: { etiqueta: 'Contraloría Universitaria', color: '#0891B2', Glifo: FileSearch },
}

// Puntos de interés y seguridad (DESIGN_SYSTEM §6): color único, glifo propio.
export const TIPOS_PUNTO = {
  entrada: { etiqueta: 'Entradas', color: '#1D327B', Glifo: DoorOpen },
  extintor: { etiqueta: 'Extintores', color: '#D20A18', Glifo: FireExtinguisher },
  centro_medico: { etiqueta: 'Centros médicos', color: '#0E9F6E', Glifo: HeartPulse },
  servicio: { etiqueta: 'Servicios', color: '#6B7489', Glifo: Info },
}

// T-085: sedes provinciales (facultades integrales), solo su ubicación.
export const TIPO_SEDE = { etiqueta: 'Sedes provinciales', color: '#B7791F', Glifo: University }

// Vías de la red de senderos (DESIGN_SYSTEM §2.4): el trazo distingue el tipo también sin color.
export const TIPOS_VIA = {
  peatonal: { etiqueta: 'Peatonal', color: '#959DB2', weight: 3 },
  vehicular: { etiqueta: 'Vehicular', color: '#6B7489', weight: 5 },
  escalera: { etiqueta: 'Escalera', color: '#D97706', weight: 3, dashArray: '2 6' },
  rampa: { etiqueta: 'Rampa', color: '#0E9F6E', weight: 3, dashArray: '10 6' },
}
