import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { AuthProvider } from '@/features/auth'
import { rutas } from '@/app/router.jsx'

const json = (cuerpo, status = 200) => new Response(JSON.stringify(cuerpo), { status })
let organos
let llamadas

const montar = () => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={qc}>
      <AuthProvider>
        <RouterProvider
          router={createMemoryRouter(rutas, { initialEntries: ['/admin/organos'] })}
        />
      </AuthProvider>
    </QueryClientProvider>,
  )
  return qc
}

beforeEach(() => {
  sessionStorage.clear()
  sessionStorage.setItem('sig_token', 't')
  sessionStorage.setItem(
    'sig_usuario',
    JSON.stringify({ id: 1, nombre: 'Ana', rol: 'administrador' }),
  )
  organos = [
    {
      idOrgano: 1,
      nombre: 'Canal 11',
      tipoOrgano: 'canal_tv',
      descripcion: 'TV',
      estado: 'activo',
    },
    {
      idOrgano: 2,
      nombre: 'Contraloría',
      tipoOrgano: 'contraloria',
      descripcion: null,
      estado: 'inactivo',
    },
  ]
  llamadas = []
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url, { method = 'GET', body } = {}) => {
      llamadas.push([method, url, body && JSON.parse(body)])
      if (url === '/api/organos?todos=1') return json(organos)
      if (method === 'DELETE') return new Response(null, { status: 204 })
      const datos = JSON.parse(body)
      if (datos.nombre === 'Repetido')
        return json(
          {
            error: {
              codigo: 'NOMBRE_DUPLICADO',
              mensaje: 'dup',
              campos: { nombre: 'Ya existe un órgano con ese nombre' },
            },
          },
          409,
        )
      return json({ idOrgano: 9, ...datos }, method === 'POST' ? 201 : 200)
    }),
  )
})

describe('gestión de órganos (CU-02)', () => {
  it('S1: lista activos y oculta inactivos hasta marcar «Mostrar inactivos»', async () => {
    montar()
    expect(await screen.findByText('Canal 11')).toBeInTheDocument()
    expect(screen.queryByText('Contraloría')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('checkbox', { name: 'Mostrar inactivos' }))
    expect(screen.getByText('Contraloría')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reactivar Contraloría' })).toBeInTheDocument()
  })

  it('S3: crea un órgano, invalida la capa del mapa y avisa', async () => {
    const qc = montar()
    const invalidar = vi.spyOn(qc, 'invalidateQueries')
    await userEvent.click(await screen.findByRole('button', { name: 'Nuevo' }))
    const form = within(await screen.findByRole('dialog', { name: 'Nuevo órgano' }))
    await userEvent.type(form.getByLabelText('Nombre'), 'Guardería')
    await userEvent.click(form.getByRole('radio', { name: 'Guardería Universitaria' }))
    await userEvent.click(form.getByRole('button', { name: 'Guardar' }))
    await waitFor(() =>
      expect(llamadas).toContainEqual([
        'POST',
        '/api/organos',
        { nombre: 'Guardería', tipo: 'guarderia', descripcion: '' },
      ]),
    )
    await waitFor(() => expect(invalidar).toHaveBeenCalledWith({ queryKey: ['capas'] }))
  })

  it('campos obligatorios se marcan y no se llama a la API', async () => {
    montar()
    await userEvent.click(await screen.findByRole('button', { name: 'Nuevo' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Guardar' }))
    expect(await screen.findByText('Escribe el nombre del órgano')).toBeInTheDocument()
    expect(screen.getByText('Elige un tipo de órgano')).toBeInTheDocument()
    expect(llamadas.filter(([m]) => m === 'POST')).toHaveLength(0)
  })

  it('S4 (A1): nombre duplicado se muestra en el campo y el cajón sigue abierto', async () => {
    montar()
    await userEvent.click(await screen.findByRole('button', { name: 'Nuevo' }))
    const form = within(await screen.findByRole('dialog', { name: 'Nuevo órgano' }))
    await userEvent.type(form.getByLabelText('Nombre'), 'Repetido')
    await userEvent.click(form.getByRole('radio', { name: 'Canal 11 TV Universitaria' }))
    await userEvent.click(form.getByRole('button', { name: 'Guardar' }))
    expect(await form.findByText('Ya existe un órgano con ese nombre')).toBeInTheDocument()
    expect(screen.getByRole('dialog', { name: 'Nuevo órgano' })).toBeInTheDocument()
  })

  it('editar precarga los datos y envía PUT conservando el estado', async () => {
    montar()
    await userEvent.click(await screen.findByRole('button', { name: 'Editar Canal 11' }))
    const form = within(await screen.findByRole('dialog', { name: 'Editar órgano' }))
    expect(form.getByLabelText('Nombre')).toHaveValue('Canal 11')
    await userEvent.type(form.getByLabelText('Nombre'), ' TV')
    await userEvent.click(form.getByRole('button', { name: 'Guardar' }))
    await waitFor(() =>
      expect(llamadas).toContainEqual([
        'PUT',
        '/api/organos/1',
        { nombre: 'Canal 11 TV', tipo: 'canal_tv', descripcion: 'TV', estado: 'activo' },
      ]),
    )
  })

  it('S5 (A2): dar de baja pide confirmación y envía DELETE', async () => {
    montar()
    await userEvent.click(await screen.findByRole('button', { name: 'Dar de baja Canal 11' }))
    const dialogo = within(await screen.findByRole('dialog', { name: '¿Dar de baja «Canal 11»?' }))
    expect(dialogo.getByText(/Su historial se conserva/)).toBeInTheDocument()
    expect(llamadas.some(([m]) => m === 'DELETE')).toBe(false)
    await userEvent.click(dialogo.getByRole('button', { name: 'Dar de baja' }))
    await waitFor(() => expect(llamadas).toContainEqual(['DELETE', '/api/organos/1', undefined]))
  })

  it('S5: reactivar envía PUT con estado activo', async () => {
    montar()
    await userEvent.click(await screen.findByRole('checkbox', { name: 'Mostrar inactivos' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Reactivar Contraloría' }))
    await waitFor(() =>
      expect(llamadas.find(([m]) => m === 'PUT')?.[2]).toMatchObject({ estado: 'activo' }),
    )
  })
})
