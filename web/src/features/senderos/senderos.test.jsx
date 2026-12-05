import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { rutas } from '@/app/router.jsx'
import { AuthProvider } from '@/features/auth'

const json = (cuerpo, status = 200) =>
  status === 204 ? new Response(null, { status }) : new Response(JSON.stringify(cuerpo), { status })
const fc = (features = []) => ({ type: 'FeatureCollection', features })
const linea = (x) => ({
  type: 'LineString',
  coordinates: [
    [x, -17.778],
    [x + 0.0005, -17.778],
  ],
})
const SENDEROS = fc([
  {
    type: 'Feature',
    geometry: linea(-63.193),
    properties: {
      idSendero: 1,
      nombre: 'Av. central',
      tipoVia: 'peatonal',
      longitudM: 53,
      aislado: false,
    },
  },
  {
    type: 'Feature',
    geometry: linea(-63.19),
    properties: { idSendero: 8, nombre: null, tipoVia: 'rampa', longitudM: 41, aislado: true },
  },
])
const nodo = (id, x, aislado) => ({
  type: 'Feature',
  geometry: { type: 'Point', coordinates: [x, -17.778] },
  properties: { idNodo: id, aislado },
})
const SALUD = {
  totalKm: 0.094,
  componentes: 2,
  aislados: [{ idSendero: 8, nombre: null, longitudM: 41 }],
  nodos: fc([
    nodo(1, -63.193, false),
    nodo(2, -63.1925, false),
    nodo(3, -63.19, true),
    nodo(4, -63.1895, true),
  ]),
  limite: fc(),
}
const PUNTOS = fc([
  {
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [-63.1926, -17.7779] },
    properties: { idPunto: 3, tipo: 'extintor', nombre: 'Extintor bloque 1' },
  },
])

let llamadas
let senderosRespuesta
let escritura
let cliente
const montar = () =>
  render(
    <QueryClientProvider
      client={(cliente = new QueryClient({ defaultOptions: { queries: { retry: false } } }))}
    >
      <AuthProvider>
        <RouterProvider
          router={createMemoryRouter(rutas, { initialEntries: ['/admin/senderos'] })}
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
  senderosRespuesta = SENDEROS
  escritura = () => json({})
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url, { method = 'GET', body } = {}) => {
      llamadas.push({ method, url, body: body && JSON.parse(body) })
      if (method !== 'GET') return escritura(method, url)
      if (url === '/api/senderos') return json(senderosRespuesta)
      if (url === '/api/senderos/salud') return json(SALUD)
      if (url === '/api/puntos') return json(PUNTOS)
      return json([])
    }),
  )
})

const elegir = async (texto) =>
  userEvent.selectOptions(
    await screen.findByLabelText('Elegir un elemento existente'),
    screen.getByRole('option', { name: texto }),
  )

describe('red de senderos y seguridad (CU-11)', () => {
  it('S1/S7: muestra la red, sus herramientas y la salud con los tramos aislados', async () => {
    montar()
    expect(
      await screen.findByRole('heading', { name: 'Red de senderos y seguridad' }),
    ).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: 'Dibujar sendero' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Marcar punto' })).toBeInTheDocument()
    const salud = screen.getByRole('region', { name: 'Salud de la red' })
    expect(salud).toHaveTextContent('Componentes conexos2')
    expect(salud).toHaveTextContent('1 tramo aislado')
    expect(screen.getByRole('option', { name: 'Tramo 8 · Rampa · aislado' })).toBeInTheDocument()
    expect(screen.getByRole('note')).toHaveTextContent('Aún no hay límite del campus')
  })

  it('S7/A1: «Ir al tramo» abre el sendero aislado con su aviso', async () => {
    montar()
    await userEvent.click(await screen.findByRole('button', { name: 'Ir al tramo' }))
    const form = screen.getByRole('form', { name: 'Datos del sendero' })
    expect(within(form).getByRole('status')).toHaveTextContent('no podrá usarse en las rutas')
    expect(within(form).getByRole('radio', { name: 'Rampa' })).toBeChecked()
  })

  it('S2/S3: guardar un sendero envía nombre, tipo y la línea en [lng, lat]', async () => {
    escritura = () => json({ ...SENDEROS.features[0], advertencias: [] })
    montar()
    await elegir('Av. central · Peatonal')
    const form = screen.getByRole('form', { name: 'Datos del sendero' })
    await userEvent.click(within(form).getByRole('radio', { name: 'Vehicular' }))
    await userEvent.click(within(form).getByRole('button', { name: 'Guardar cambios' }))
    await waitFor(() => expect(llamadas.some((l) => l.method === 'PUT')).toBe(true))
    const { url, body } = llamadas.find((l) => l.method === 'PUT')
    expect(url).toBe('/api/senderos/1')
    expect(body).toMatchObject({
      nombre: 'Av. central',
      tipoVia: 'vehicular',
      geometry: linea(-63.193),
    })
    // Tras guardar se recarga la red (topología reconstruida en el servidor).
    await waitFor(() =>
      expect(llamadas.filter((l) => l.url === '/api/senderos/salud')).toHaveLength(2),
    )
  })

  it('un refetch mientras se edita no quita el sendero elegido del mapa', async () => {
    const { container } = montar()
    await elegir('Av. central · Peatonal')
    const vertices = () => container.querySelectorAll('.leaflet-editing-icon').length
    expect(vertices()).toBeGreaterThan(0)
    // Otro admin cambió la red: datos distintos (con datos iguales React Query conserva las referencias).
    senderosRespuesta = fc([
      SENDEROS.features[0],
      {
        ...SENDEROS.features[1],
        properties: { ...SENDEROS.features[1].properties, nombre: 'Rampa norte' },
      },
    ])
    await cliente.refetchQueries()
    await waitFor(() => expect(llamadas.filter((l) => l.url === '/api/senderos')).toHaveLength(2))
    expect(vertices()).toBeGreaterThan(0)
  })

  it('A3: fuera del campus se rechaza con el motivo y el formulario sigue abierto', async () => {
    escritura = () =>
      json(
        { error: { codigo: 'FUERA_DEL_CAMPUS', mensaje: 'La geometría queda fuera del campus.' } },
        422,
      )
    montar()
    await elegir('Av. central · Peatonal')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('fuera del campus')
    expect(screen.getByRole('form', { name: 'Datos del sendero' })).toBeInTheDocument()
  })

  it('A2: eliminar pide confirmación y borra', async () => {
    escritura = () => json(null, 204)
    montar()
    await userEvent.click(await screen.findByRole('button', { name: 'Ir al tramo' }))
    await userEvent.click(screen.getByRole('button', { name: 'Eliminar' }))
    await screen.findByRole('dialog', { name: '¿Eliminar este sendero?' })
    expect(llamadas.some((l) => l.method === 'DELETE')).toBe(false)
    // Esc en el diálogo solo cierra el diálogo: el formulario sigue y el foco vuelve a «Eliminar».
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.getByRole('button', { name: 'Eliminar' })).toHaveFocus()
    await userEvent.click(screen.getByRole('button', { name: 'Eliminar' }))
    await userEvent.click(
      within(await screen.findByRole('dialog')).getByRole('button', { name: 'Eliminar' }),
    )
    await waitFor(() =>
      expect(llamadas).toContainEqual({
        method: 'DELETE',
        url: '/api/senderos/8',
        body: undefined,
      }),
    )
  })

  it('paso 4: editar un extintor envía tipo, nombre y punto en [lng, lat]', async () => {
    escritura = () => json(PUNTOS.features[0])
    montar()
    await elegir('Extintor bloque 1 · Extintor')
    const form = screen.getByRole('form', { name: 'Datos del punto de seguridad' })
    const nombre = within(form).getByLabelText('Nombre o referencia')
    await userEvent.clear(nombre)
    await userEvent.type(nombre, 'Enfermería')
    await userEvent.click(within(form).getByRole('radio', { name: 'Centro médico' }))
    await userEvent.click(within(form).getByRole('button', { name: 'Guardar cambios' }))
    await waitFor(() =>
      expect(llamadas).toContainEqual({
        method: 'PUT',
        url: '/api/puntos/3',
        body: {
          nombre: 'Enfermería',
          tipo: 'centro_medico',
          geometry: { type: 'Point', coordinates: [-63.1926, -17.7779] },
        },
      }),
    )
  })

  it('T-088: un punto puede ser entrada del campus', async () => {
    escritura = () => json(PUNTOS.features[0])
    montar()
    await elegir('Extintor bloque 1 · Extintor')
    const form = screen.getByRole('form', { name: 'Datos del punto de seguridad' })
    await userEvent.click(within(form).getByRole('radio', { name: 'Entrada del campus' }))
    await userEvent.click(within(form).getByRole('button', { name: 'Guardar cambios' }))
    await waitFor(() =>
      expect(llamadas).toContainEqual(
        expect.objectContaining({
          url: '/api/puntos/3',
          body: expect.objectContaining({ tipo: 'entrada' }),
        }),
      ),
    )
  })

  it('teclado: el selector muestra lo elegido para seguir con las flechas', async () => {
    montar()
    await elegir('Av. central · Peatonal')
    expect(screen.getByLabelText('Elegir un elemento existente')).toHaveValue('sendero-1')
    await userEvent.keyboard('{Escape}')
    expect(screen.getByLabelText('Elegir un elemento existente')).toHaveValue('')
  })

  it('seguridad: el nombre del sendero en el tooltip es texto, no HTML', async () => {
    SENDEROS.features[0].properties.nombre = '<img src=x onerror="window.__xss=1">'
    montar()
    await screen.findByRole('button', { name: 'Dibujar sendero' })
    const capa = document.querySelector('.leaflet-overlay-pane path.leaflet-interactive')
    capa.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))
    const tooltip = await waitFor(() => {
      const t = document.querySelector('.leaflet-tooltip')
      expect(t).not.toBeNull()
      return t
    })
    expect(tooltip.querySelector('img')).toBeNull()
    expect(tooltip).toHaveTextContent('<img src=x')
    SENDEROS.features[0].properties.nombre = 'Av. central'
  })

  it('error de carga con Reintentar', async () => {
    fetch.mockImplementation(async () => json({ error: {} }, 500))
    montar()
    expect(await screen.findByText(/No pudimos cargar la red/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reintentar' })).toBeInTheDocument()
  })
})
