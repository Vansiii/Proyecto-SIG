import { BookOpen, Building2, GraduationCap, School, TreePine, Trophy, Wrench } from 'lucide-react'

// Módulos (edificios) de la Ciudad Universitaria. Tonos apagados a propósito: los órganos (pines de color) son
// lo importante y deben destacar sobre el relleno de los edificios.
export const TIPOS_MODULO = {
  Aulas: { etiqueta: 'Aulas', color: '#5B7FD1', Glifo: School },
  Facultad: { etiqueta: 'Facultades', color: '#C7414B', Glifo: GraduationCap },
  Biblioteca: { etiqueta: 'Bibliotecas', color: '#C4962C', Glifo: BookOpen },
  Servicios: { etiqueta: 'Servicios', color: '#7B8497', Glifo: Wrench },
  Deportivo: { etiqueta: 'Deportivo', color: '#2F9E6A', Glifo: Trophy },
  'Area verde': { etiqueta: 'Áreas verdes', color: '#6FB87F', Glifo: TreePine },
  Otro: { etiqueta: 'Otros', color: '#8E96A8', Glifo: Building2 },
}
export const tipoModulo = (t) => TIPOS_MODULO[t] ?? TIPOS_MODULO.Otro
