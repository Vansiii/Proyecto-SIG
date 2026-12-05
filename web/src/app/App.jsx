import { QueryClientProvider } from '@tanstack/react-query'
import { MotionConfig } from 'motion/react'
import { lazy, Suspense } from 'react'
import { RouterProvider } from 'react-router'
import { AuthProvider } from '@/features/auth'
import Toaster from '@/shared/components/ui/Toaster.jsx'
import { useTema } from '@/shared/hooks/useTema.js'
import { queryClient } from './queryClient.js'
import { crearRouter } from './router.jsx'

const router = crearRouter()
// T-065 S4: título por ruta (ponytail: por prefijo; el nombre del órgano en la pestaña exigiría datos aquí).
const TITULO = 'SIG UAGRM · Órganos Especiales'
const tituloDe = (ruta) =>
  ruta.startsWith('/admin')
    ? `Administración · ${TITULO}`
    : ruta === '/ruta'
      ? `Cómo llegar · ${TITULO}`
      : TITULO
router.subscribe(({ location }) => {
  document.title = tituloDe(location.pathname)
})
// Devtools de React Query ocultas por defecto: se activan con VITE_DEVTOOLS=1 en web/.env (solo en dev).
const Devtools =
  import.meta.env.DEV && import.meta.env.VITE_DEVTOOLS === '1'
    ? lazy(() =>
        import('@tanstack/react-query-devtools').then((m) => ({ default: m.ReactQueryDevtools })),
      )
    : () => null

export default function App() {
  const { tema } = useTema()
  return (
    // §7.3: con movimiento reducido, motion quita desplazamientos y escalas (deja la opacidad).
    <MotionConfig reducedMotion="user">
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <RouterProvider router={router} />
        </AuthProvider>
        <Toaster tema={tema === 'oscuro' ? 'dark' : 'light'} />
        <Suspense>
          <Devtools buttonPosition="bottom-left" />
        </Suspense>
      </QueryClientProvider>
    </MotionConfig>
  )
}
