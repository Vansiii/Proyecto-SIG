import { createBrowserRouter } from 'react-router'
import { ProtectedRoute } from '@/features/auth'
import InicioPage from '@/pages/InicioPage.jsx'
import MapaPage from '@/pages/MapaPage.jsx'
import NoEncontradoPage from '@/pages/NoEncontradoPage.jsx'

// /organo/:id y /ruta son estados del mapa (enlaces compartibles): usan la misma página.
// Admin va en chunks aparte: el público no descarga ese código.
export const rutas = [
  { path: '/inicio', element: <InicioPage /> },
  { path: '/', element: <MapaPage /> },
  { path: '/organo/:id', element: <MapaPage /> },
  { path: '/ruta', element: <MapaPage /> },
  {
    path: '/admin/login',
    lazy: async () => ({ Component: (await import('@/pages/LoginPage.jsx')).default }),
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/admin/*',
        lazy: async () => ({ Component: (await import('@/pages/AdminPage.jsx')).default }),
      },
    ],
  },
  ...(import.meta.env.DEV
    ? [
        {
          path: '/diseno',
          lazy: async () => ({ Component: (await import('@/pages/DisenoPage.jsx')).default }),
        },
      ]
    : []),
  { path: '*', element: <NoEncontradoPage /> },
]

export const crearRouter = () => createBrowserRouter(rutas)
