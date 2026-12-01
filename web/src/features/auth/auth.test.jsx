import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Suspense } from 'react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { token } from '@/shared/api/client.js'
import { AuthProvider, LoginForm, ProtectedRoute } from './index.js'

const respuesta = (status, cuerpo) => ({ ok: status < 400, status, json: async () => cuerpo })
const OK = {
  token: 'jwt-de-prueba',
  usuario: { id: 1, nombre: 'Ana', correo: 'ana@uagrm.edu.bo', rol: 'administrador' },
}

const montar = (ruta = '/admin/login') =>
  render(
    <AuthProvider>
      <RouterProvider
        router={createMemoryRouter(
          [
            {
              path: '/admin/login',
              element: (
                <Suspense>
                  <LoginForm />
                </Suspense>
              ),
            },
            {
              element: <ProtectedRoute />,
              children: [{ path: '/admin/tablero', element: <h1>Tablero</h1> }],
            },
          ],
          { initialEntries: [ruta] },
        )}
      />
    </AuthProvider>,
  )

beforeEach(() => sessionStorage.clear())
afterEach(() => vi.unstubAllGlobals())

describe('LoginForm', () => {
  it('A2: campos vacíos se marcan y no se llama a la API', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    montar()
    await userEvent.click(await screen.findByRole('button', { name: 'Ingresar' }))
    expect(screen.getByLabelText('Correo')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByLabelText('Contraseña')).toHaveAttribute('aria-invalid', 'true')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('A1: credenciales incorrectas muestran el mensaje y devuelven el foco a la contraseña', async () => {
    const error = { codigo: 'CREDENCIALES_INCORRECTAS', mensaje: 'Credenciales incorrectas' }
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respuesta(401, { error })))
    montar()
    await userEvent.type(await screen.findByLabelText('Correo'), 'ana@uagrm.edu.bo')
    await userEvent.type(screen.getByLabelText('Contraseña'), 'mala')
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Credenciales incorrectas')
    await waitFor(() => expect(screen.getByLabelText('Contraseña')).toHaveFocus())
    expect(screen.getByLabelText('Contraseña')).toHaveValue('')
    expect(token.get()).toBeNull()
  })

  it('éxito: guarda el token y vuelve a la ruta protegida que se intentó abrir', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respuesta(200, OK)))
    montar('/admin/tablero') // sin sesión → redirige al login recordando /admin/tablero
    await userEvent.type(await screen.findByLabelText('Correo'), 'ana@uagrm.edu.bo')
    await userEvent.type(screen.getByLabelText('Contraseña'), 'clave-correcta-1')
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }))
    expect(await screen.findByRole('heading', { name: 'Tablero' })).toBeInTheDocument()
    expect(token.get()).toBe('jwt-de-prueba')
  })
})

describe('ProtectedRoute', () => {
  it('sin sesión redirige al login', async () => {
    montar('/admin/tablero')
    expect(await screen.findByLabelText('Correo')).toBeInTheDocument()
  })

  it('con sesión muestra la ruta; sesion-expirada cierra la sesión y vuelve al login', async () => {
    token.set('jwt')
    sessionStorage.setItem('sig_usuario', JSON.stringify(OK.usuario))
    montar('/admin/tablero')
    expect(await screen.findByRole('heading', { name: 'Tablero' })).toBeInTheDocument()
    act(() => {
      window.dispatchEvent(new Event('sesion-expirada'))
    })
    expect(await screen.findByLabelText('Correo')).toBeInTheDocument()
    expect(token.get()).toBeNull()
  })
})
