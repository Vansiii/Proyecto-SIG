import { lazy } from 'react'

export { default as AuthProvider } from './AuthProvider.jsx'
export { default as ProtectedRoute } from './ProtectedRoute.jsx'
export { useAuth } from './useAuth.js'
// Con lazy el formulario (motion, Radix Switch) no entra en el bundle público.
export const LoginForm = lazy(() => import('./LoginForm.jsx'))
