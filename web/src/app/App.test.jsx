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

test('la raíz muestra el mapa', () => {
  renderEn('/')
  expect(screen.getByRole('heading', { name: 'Mapa' })).toBeInTheDocument()
})

test('/organo/3 usa la página del mapa', () => {
  renderEn('/organo/3')
  expect(screen.getByRole('heading', { name: 'Mapa' })).toBeInTheDocument()
})

test('ruta inexistente muestra 404 con "Volver al mapa"', () => {
  renderEn('/nada')
  expect(screen.getByRole('link', { name: /volver al mapa/i })).toHaveAttribute('href', '/')
})

test('el admin se carga bajo demanda', async () => {
  renderEn('/admin/login')
  expect(await screen.findByRole('heading', { name: 'Ingreso administrativo' })).toBeInTheDocument()
})
