import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { token } from '@/shared/api/client.js'
import { iniciarSesion } from './api.js'
import { AuthContext } from './useAuth.js'

const CLAVE_USUARIO = 'sig_usuario'

// Sesión en sessionStorage (D10): se pierde al cerrar la pestaña. Solo contexto para la sesión.
const leerUsuario = () => {
  if (!token.get()) return null
  try {
    return JSON.parse(sessionStorage.getItem(CLAVE_USUARIO))
  } catch {
    return null
  }
}

export default function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(leerUsuario)

  const logout = useCallback(() => {
    token.clear()
    sessionStorage.removeItem(CLAVE_USUARIO)
    setUsuario(null)
  }, [])

  const login = useCallback(async (correo, contrasena) => {
    const { token: jwt, usuario: u } = await iniciarSesion(correo, contrasena)
    token.set(jwt)
    sessionStorage.setItem(CLAVE_USUARIO, JSON.stringify(u))
    setUsuario(u)
  }, [])

  useEffect(() => {
    const alExpirar = () => {
      logout()
      toast.error('Tu sesión expiró. Ingresa de nuevo.')
    }
    window.addEventListener('sesion-expirada', alExpirar)
    return () => window.removeEventListener('sesion-expirada', alExpirar)
  }, [logout])

  const valor = useMemo(() => ({ usuario, login, logout }), [usuario, login, logout])
  return <AuthContext value={valor}>{children}</AuthContext>
}
