import { QueryClientProvider } from '@tanstack/react-query'
import { lazy, Suspense } from 'react'
import { RouterProvider } from 'react-router'
import { AuthProvider } from '@/features/auth'
import Toaster from '@/shared/components/ui/Toaster.jsx'
import { useTema } from '@/shared/hooks/useTema.js'
import { queryClient } from './queryClient.js'
import { crearRouter } from './router.jsx'

const router = crearRouter()
const Devtools = import.meta.env.DEV
  ? lazy(() =>
      import('@tanstack/react-query-devtools').then((m) => ({ default: m.ReactQueryDevtools })),
    )
  : () => null

export default function App() {
  const { tema } = useTema()
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
      <Toaster tema={tema === 'oscuro' ? 'dark' : 'light'} />
      <Suspense>
        <Devtools buttonPosition="bottom-left" />
      </Suspense>
    </QueryClientProvider>
  )
}
