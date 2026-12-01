import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from './useAuth.js'

// Sin sesión → login, recordando la ruta pedida para volver tras ingresar (CU-01 paso 6).
export default function ProtectedRoute() {
  const { usuario } = useAuth()
  const location = useLocation()
  if (!usuario) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
  return <Outlet />
}
