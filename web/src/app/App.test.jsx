import { QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from '@/features/auth'
import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { queryClient } from './queryClient.js'
import { rutas } from './router.jsx'

const renderEn = (ruta) =>
  render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={createMemoryRouter(rutas, { initialEntries: [ruta] })} />
      </AuthProvider>
    </QueryClientProvider>,
  )

beforeEach(() => sessionStorage.clear())

test('la raíz sin portada vista redirige a /inicio', async () => {
  renderEn('/')
  expect(
    await screen.findByRole('button', { name: 'Explorar el mapa del campus' }),
  ).toBeInTheDocument()
})

test('la raíz con portada vista muestra el mapa', async () => {
  sessionStorage.setItem('sig_portada', '1')
  renderEn('/')
  expect(await screen.findByRole('heading', { name: 'Mapa' })).toBeInTheDocument()
})

test('/organo/3 usa la página del mapa', async () => {
  renderEn('/organo/3')
  expect(await screen.findByRole('heading', { name: 'Mapa' })).toBeInTheDocument()
})

test('ruta inexistente muestra 404 con un enlace al mapa', () => {
  renderEn('/nada')
  expect(screen.getByRole('link', { name: /abrir el mapa/i })).toHaveAttribute('href', '/')
})

test('el admin se carga bajo demanda', async () => {
  renderEn('/admin/login')
  expect(await screen.findByRole('heading', { name: 'Ingreso administrativo' })).toBeInTheDocument()
})
