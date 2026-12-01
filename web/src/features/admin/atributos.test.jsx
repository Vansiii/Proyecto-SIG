import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { AuthProvider } from '@/features/auth'
import { rutas } from '@/app/router.jsx'

const json = (cuerpo, status = 200) => new Response(JSON.stringify(cuerpo), { status })
const FICHA = {
  idOrgano: 1,
  nombre: 'Canal 11',
  tipoOrgano: 'canal_tv',
  descripcion: 'TV',
  responsable: 'Juan',
  horario: 'Lun-Vie 08:00-15:00',
  telefono: '75341624',
  correo: null,
  servicios: null,
  bloque: null,
  fotoUrl: null,
  superficieTotalM2: 0,
}
let llamadas

const montar = () =>
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <AuthProvider>
        <RouterProvider
          router={createMemoryRouter(rutas, {
            initialEntries: ['/admin/organos', '/admin/organos/1/atributos'],
            initialIndex: 1,
          })}
        />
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
  llamadas = []
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url, { method = 'GET', body, headers } = {}) => {
      llamadas.push({ method, url, body, headers })
      if (url === '/api/organos/1' && method === 'GET') return json(FICHA)
      if (url === '/api/organos/1/foto') return json({ fotoUrl: '/uploads/organo-1.webp?v=1' })
      if (method === 'PUT') return json({ idOrgano: 1 })
      return json([])
    }),
  )
})

const campo = (nombre) => screen.findByRole('textbox', { name: nombre })

describe('editar atributos (CU-04)', () => {
  it('S1: precarga los datos y la vista previa se actualiza en vivo', async () => {
    montar()
    expect(await campo('Responsable')).toHaveValue('Juan')
    const vista = screen.getByRole('complementary', { name: 'Vista previa de la ficha pública' })
    expect(within(vista).getByText('75341624')).toBeInTheDocument()
    await userEvent.clear(screen.getByRole('textbox', { name: 'Teléfono' }))
    await userEvent.type(screen.getByRole('textbox', { name: 'Teléfono' }), '3365533')
    expect(within(vista).getByText('3365533')).toBeInTheDocument()
  })

  it('S2/A1: formato inválido se marca por campo y no se guarda', async () => {
    montar()
    await userEvent.type(await campo('Correo'), 'no-es-correo')
    await userEvent.clear(screen.getByRole('textbox', { name: 'Teléfono' }))
    await userEvent.type(screen.getByRole('textbox', { name: 'Teléfono' }), '123')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))
    expect(await screen.findByText('Correo no válido')).toBeInTheDocument()
    expect(screen.getByText(/Teléfono de 7 u 8 dígitos/, { selector: 'p' })).toBeInTheDocument()
    expect(llamadas.some((l) => l.method === 'PUT')).toBe(false)
  })

  it('S2: un horario no interpretable avisa pero no bloquea', async () => {
    montar()
    const horario = await campo('Horario de atención')
    await userEvent.clear(horario)
    await userEvent.type(horario, 'Mañana 07:30-12:10')
    expect(await screen.findByText(/No se podrá mostrar «Abierto ahora»/)).toBeInTheDocument()
  })

  it('S3: guarda con PUT (nombre y tipo incluidos), vacíos como null, y vuelve a la lista', async () => {
    montar()
    await userEvent.type(await campo('Correo'), 'c11@uagrm.edu.bo')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))
    await waitFor(() => expect(llamadas.some((l) => l.method === 'PUT')).toBe(true))
    expect(JSON.parse(llamadas.find((l) => l.method === 'PUT').body)).toEqual({
      nombre: 'Canal 11',
      tipo: 'canal_tv',
      responsable: 'Juan',
      horario: 'Lun-Vie 08:00-15:00',
      telefono: '75341624',
      correo: 'c11@uagrm.edu.bo',
      servicios: null,
      bloque: null,
    })
    expect(await screen.findByRole('heading', { name: 'Órganos especiales' })).toBeInTheDocument()
  })

  it('A2: cancelar sin cambios vuelve; con cambios pide confirmar', async () => {
    montar()
    await userEvent.type(await campo('Bloque o piso'), 'Piso 2')
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
    const dialogo = within(await screen.findByRole('dialog', { name: '¿Descartar los cambios?' }))
    expect(llamadas.some((l) => l.method === 'PUT')).toBe(false)
    await userEvent.click(dialogo.getByRole('button', { name: 'Descartar' }))
    expect(await screen.findByRole('heading', { name: 'Órganos especiales' })).toBeInTheDocument()
  })

  it('S5: la foto se valida y se sube como archivo crudo', async () => {
    montar()
    const entrada = (await campo('Responsable')).closest('form').querySelector('input[type=file]')
    await userEvent.upload(entrada, new File(['x'], 'foto.png', { type: 'image/png' }), {
      applyAccept: false,
    })
    await waitFor(() => expect(llamadas.some((l) => l.url === '/api/organos/1/foto')).toBe(true))
    const subida = llamadas.find((l) => l.url === '/api/organos/1/foto')
    expect(subida.headers['Content-Type']).toBe('image/png')
    expect(subida.body).toBeInstanceOf(File)

    llamadas.length = 0
    await userEvent.upload(entrada, new File(['x'], 'doc.pdf', { type: 'application/pdf' }), {
      applyAccept: false,
    })
    expect(llamadas.some((l) => l.url === '/api/organos/1/foto')).toBe(false)
  })
})
