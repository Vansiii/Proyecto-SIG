import { createBrowserRouter } from 'react-router'
import { ProtectedRoute } from '@/features/auth'
import InicioPage from '@/pages/InicioPage.jsx'
import NoEncontradoPage, { ErrorRuta } from '@/pages/NoEncontradoPage.jsx'

// El mapa (Leaflet) va en su propio chunk: la portada y el login no lo descargan.
const mapa = { lazy: async () => ({ Component: (await import('@/pages/MapaPage.jsx')).default }) }

// /organo/:id y /ruta son estados del mapa (enlaces compartibles): usan la misma página.
// Admin va en chunks aparte: el público no descarga ese código.
export const rutas = [
  { path: '/inicio', element: <InicioPage /> },
  { path: '/', ...mapa },
  { path: '/organo/:id', ...mapa },
  { path: '/modulo/:id', ...mapa },
  { path: '/sede/:id', ...mapa },
  { path: '/ruta', ...mapa },
  {
    path: '/admin/login',
    lazy: async () => ({ Component: (await import('@/pages/LoginPage.jsx')).default }),
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/admin',
        lazy: async () => ({
          Component: (await import('@/features/admin/AdminLayout.jsx')).default,
        }),
        children: [
          {
            index: true,
            lazy: async () => ({
              Component: (await import('@/features/admin/TableroPage.jsx')).default,
            }),
          },
          {
            path: 'organos',
            lazy: async () => ({
              Component: (await import('@/features/admin/OrganosPage.jsx')).default,
            }),
          },
          {
            path: 'organos/:id/atributos',
            lazy: async () => ({
              Component: (await import('@/features/admin/AtributosPage.jsx')).default,
            }),
          },
          {
            path: 'digitalizar',
            lazy: async () => ({
              Component: (await import('@/features/admin/DigitalizarPage.jsx')).default,
            }),
          },
          {
            path: 'organos/:id/digitalizar',
            // Mapa a pantalla completa: AdminLayout quita el relleno y el scroll de la página.
            handle: { pantallaCompleta: true },
            lazy: async () => ({
              Component: (await import('@/features/digitalizacion/EditorMapa.jsx')).default,
            }),
          },
          {
            path: 'senderos',
            // Mapa a pantalla completa: AdminLayout quita el relleno y el scroll de la página.
            handle: { pantallaCompleta: true },
            lazy: async () => ({
              Component: (await import('@/features/senderos/EditorSenderos.jsx')).default,
            }),
          },
          {
            path: 'infraestructura',
            lazy: async () => ({
              Component: (await import('@/features/reportes/TablaInfraestructuraPage.jsx')).default,
            }),
          },
          {
            path: 'capas-arcmap',
            lazy: async () => ({
              Component: (await import('@/features/interop/CapasArcmapPage.jsx')).default,
            }),
          },
          {
            path: '*',
            lazy: async () => ({
              Component: (await import('@/features/admin/ProximamentePage.jsx')).default,
            }),
          },
        ],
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

// Un fallo al renderizar o al bajar un chunk muestra una pantalla propia, no la del router.
export const crearRouter = () =>
  createBrowserRouter([{ errorElement: <ErrorRuta />, children: rutas }])
