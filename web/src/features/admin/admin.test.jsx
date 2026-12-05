import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { AuthProvider } from '@/features/auth'
import { rutas } from '@/app/router.jsx'

const RESUMEN = {
  organosActivos: 6,
  superficieTotalM2: 0,
  senderosKm: 0,
  puntosSeguridad: 0,
  capasExternas: 0,
}

const montar = (ruta = '/admin') =>
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <AuthProvider>
        <RouterProvider router={createMemoryRouter(rutas, { initialEntries: [ruta] })} />
      </AuthProvider>
    </QueryClientProvider>,
  )

beforeEach(() => {
  sessionStorage.clear()
  sessionStorage.setItem('sig_token', 't')
  sessionStorage.setItem(
    'sig_usuario',
    JSON.stringify({ id: 1, nombre: 'Ana', rol: 'administrador' }),
  )
  vi.stubGlobal(
    'fetch',
    vi.fn(
      async (url) =>
        new Response(JSON.stringify(url.startsWith('/api/organos') ? [] : RESUMEN), {
          status: 200,
        }),
    ),
  )
})

describe('shell de administración', () => {
  it('muestra saludo, los 5 indicadores y la navegación (S1, S2)', async () => {
    montar()
    expect(await screen.findByRole('heading', { name: 'Hola, Ana' })).toBeInTheDocument()
    expect(await screen.findByText('Órganos activos')).toBeInTheDocument()
    for (const e of ['Superficie total', 'Senderos', 'Puntos de seguridad', 'Capas externas'])
      expect(screen.getByText(e)).toBeInTheDocument()
    const nav = within(screen.getByRole('navigation', { name: 'Administración' }))
    expect(nav.getAllByRole('link')).toHaveLength(7)
    expect(nav.getByRole('link', { name: 'Ver mapa público' })).toHaveAttribute('href', '/')
    expect(fetch.mock.calls[0][0]).toBe('/api/admin/resumen')
  })

  it('S4: sin senderos ofrece dibujar el primero', async () => {
    montar()
    expect(await screen.findByRole('link', { name: 'Dibujar el primer sendero' })).toHaveAttribute(
      'href',
      '/admin/senderos',
    )
  })

  it('«Digitalizar» abre el selector de órganos con migas de pan', async () => {
    montar()
    const nav = within(await screen.findByRole('navigation', { name: 'Administración' }))
    await userEvent.click(nav.getByRole('link', { name: 'Digitalizar' }))
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Digitalizar' }),
    ).toBeInTheDocument()
    expect(
      within(screen.getByRole('navigation', { name: 'Migas de pan' })).getByText('Digitalizar'),
    ).toHaveAttribute('aria-current', 'page')
  })

  it('cerrar sesión devuelve al login', async () => {
    montar()
    await userEvent.click(await screen.findByRole('button', { name: 'Cerrar sesión' }))
    expect(
      await screen.findByRole('heading', { name: 'Ingreso administrativo' }),
    ).toBeInTheDocument()
  })
})
