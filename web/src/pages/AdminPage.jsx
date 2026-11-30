import { useAuth } from '@/features/auth'
import Button from '@/shared/components/ui/Button.jsx'

// Placeholder hasta T-034 (shell y tablero de administración).
export default function AdminPage() {
  const { usuario, logout } = useAuth()
  return (
    <main className="p-6">
      <h1 className="font-display text-[28px] font-semibold">Administración</h1>
      <p className="text-text-muted my-3">Sesión de {usuario.nombre}</p>
      <Button variant="secondary" onClick={logout}>
        Cerrar sesión
      </Button>
    </main>
  )
}
