import { Toaster as Sonner } from 'sonner'

// z 1500 (sobre diálogos). Arriba-derecha en escritorio; sonner lo adapta en móvil.
export default function Toaster({ tema = 'dark' }) {
  return <Sonner theme={tema} richColors closeButton style={{ zIndex: 1500 }} />
}
