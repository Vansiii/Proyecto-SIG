import {
  FileSpreadsheet,
  Globe,
  Landmark,
  LayoutDashboard,
  Layers,
  PenTool,
  Route,
} from 'lucide-react'

// Única fuente de la navegación admin: sidebar, migas de pan y accesos rápidos leen de aquí.
export const SECCIONES = [
  { ruta: '/admin', etiqueta: 'Tablero', icono: LayoutDashboard, fin: true },
  { ruta: '/admin/organos', etiqueta: 'Órganos', icono: Landmark },
  { ruta: '/admin/digitalizar', etiqueta: 'Digitalizar', icono: PenTool },
  { ruta: '/admin/senderos', etiqueta: 'Senderos y seguridad', icono: Route },
  { ruta: '/admin/infraestructura', etiqueta: 'Tabla de infraestructura', icono: FileSpreadsheet },
  { ruta: '/admin/capas-arcmap', etiqueta: 'Capas ArcMap', icono: Layers },
]
export const VER_MAPA = { ruta: '/', etiqueta: 'Ver mapa público', icono: Globe }
