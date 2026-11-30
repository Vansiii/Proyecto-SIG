import { Baby, FileSearch, Scale, ShieldCheck, Tv, Vote } from 'lucide-react'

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
