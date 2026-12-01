import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { AuthProvider } from '@/features/auth'
import { rutas } from '@/app/router.jsx'

const json = (cuerpo, status = 200) => new Response(JSON.stringify(cuerpo), { status })
const fc = (features = []) => ({ type: 'FeatureCollection', features })
const cuadrado = {
  type: 'Polygon',
  coordinates: [
    [
      [-63.1925, -17.7777],
      [-63.1921, -17.7777],
      [-63.1921, -17.7773],
      [-63.1925, -17.7773],
      [-63.1925, -17.7777],
    ],
  ],
}
const GEOMETRIA = {
  ambientes: fc([
    {
      type: 'Feature',
      geometry: cuadrado,
      properties: {
        idAmbiente: 4,
        superficieM2: 120,
        claseSugerida: 'mediano',
        clasificacion: 'mediano',
        clasificacionConfirmada: false,
        tipoAmbiente: null,
      },
    },
  ]),
  puntos: fc([
    {
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [-63.1923, -17.7778] },
      properties: { idPunto: 9, tipo: 'entrada' },
    },
  ]),
  limite: fc(),
}
const ORGANO = {
  idOrgano: 1,
  nombre: 'Canal 11',
  tipoOrgano: 'canal_tv',
  ubicacion: { type: 'Point', coordinates: [-63.1923, -17.7775] },
}
let llamadas
let respuestaPut

const montar = () =>
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <AuthProvider>
        <RouterProvider
          router={createMemoryRouter(rutas, { initialEntries: ['/admin/organos/1/digitalizar'] })}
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
  respuestaPut = () => json({ ...GEOMETRIA, superficieTotalM2: 120 })
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url, { method = 'GET', body } = {}) => {
      llamadas.push({ method, url, body: body && JSON.parse(body) })
      if (url === '/api/organos/1') return json(ORGANO)
      if (url === '/api/organos/1/geometria')
        return method === 'PUT' ? respuestaPut() : json(GEOMETRIA)
      return json([])
    }),
  )
})

describe('editor de geometría (CU-03)', () => {
  it('S1/S6: carga la geometría existente para editarla, con la barra de dibujo en español', async () => {
    montar()
    expect(
      await screen.findByRole('heading', { name: 'Digitalizar: Canal 11' }),
    ).toBeInTheDocument()
    expect(await screen.findByTitle('Dibujar el contorno del edificio')).toBeInTheDocument()
    expect(screen.getByTitle('Marcar un punto')).toBeInTheDocument()
    expect(
      screen.getByRole('complementary', { name: 'Resumen de la geometría' }),
    ).toHaveTextContent('Contornos1')
    expect(screen.getByRole('note')).toHaveTextContent('Aún no hay límite del campus')
  })

  it('S3/S4: guarda enviando ids existentes para actualizar (no duplicar) y muestra la superficie', async () => {
    montar()
    await userEvent.click(await screen.findByRole('button', { name: 'Guardar geometría' }))
    await waitFor(() => expect(llamadas.some((l) => l.method === 'PUT')).toBe(true))
    const { body } = llamadas.find((l) => l.method === 'PUT')
    expect(body.ambientes.features).toHaveLength(1)
    expect(body.ambientes.features[0].properties.idAmbiente).toBe(4)
    expect(body.ambientes.features[0].geometry.type).toBe('Polygon')
    expect(body.puntos.features[0].properties).toMatchObject({ idPunto: 9, tipo: 'entrada' })
    expect(body.puntos.features[0].geometry.coordinates).toEqual([-63.1923, -17.7778]) // [lng, lat]
    expect(await screen.findByText('Superficie calculada')).toBeInTheDocument()
  })

  it('S5 (A1): un 422 se muestra con su mensaje y no se da por guardado', async () => {
    respuestaPut = () =>
      json(
        {
          error: {
            codigo: 'GEOMETRIA_INVALIDA',
            mensaje: 'La geometría no es válida. Revisa que no se cruce consigo misma.',
            campos: { capa: 'ambientes', indice: '0', motivo: 'Self-intersection' },
          },
        },
        422,
      )
    montar()
    await userEvent.click(await screen.findByRole('button', { name: 'Guardar geometría' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('no se cruce consigo misma')
  })

  it('error de carga con Reintentar', async () => {
    fetch.mockImplementation(async (url) =>
      url === '/api/organos/1' ? json(ORGANO) : json({ error: {} }, 500),
    )
    montar()
    expect(await screen.findByText(/No pudimos abrir el editor/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reintentar' })).toBeInTheDocument()
  })

  it('S2: muestra la superficie y marca la clase propuesta por tamaño', async () => {
    montar()
    expect(await screen.findByRole('img', { name: 'Clase propuesta: Mediano' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: /Mediano \(propuesta\)/ })).toBeChecked()
  })

  it('S3: clasificar envía tipo y clase a PUT /ambientes/:id', async () => {
    fetch.mockImplementation(async (url, { method = 'GET', body } = {}) => {
      llamadas.push({ method, url, body: body && JSON.parse(body) })
      if (url === '/api/organos/1') return json(ORGANO)
      if (url === '/api/ambientes/4')
        return json({
          idAmbiente: 4,
          tipoAmbiente: 'oficina',
          clasificacion: 'grande',
          clasificacionConfirmada: true,
          superficieM2: 120,
        })
      return json(GEOMETRIA)
    })
    montar()
    await userEvent.selectOptions(await screen.findByLabelText('Tipo de ambiente'), 'oficina')
    await userEvent.click(screen.getByRole('radio', { name: 'Grande' }))
    await userEvent.click(screen.getByRole('button', { name: 'Guardar clasificación' }))
    await waitFor(() =>
      expect(llamadas).toContainEqual({
        method: 'PUT',
        url: '/api/ambientes/4',
        body: { tipoAmbiente: 'oficina', clasificacion: 'grande' },
      }),
    )
  })

  it('A2: clase confirmada que ya no coincide con el tamaño avisa', async () => {
    const f = GEOMETRIA.ambientes.features[0].properties
    Object.assign(f, { clasificacion: 'pequeno', clasificacionConfirmada: true })
    montar()
    expect(await screen.findByText(/cambió de clase; revisa la clasificación/)).toBeInTheDocument()
    Object.assign(f, { clasificacion: 'mediano', clasificacionConfirmada: false })
  })

  it('A1: sin contornos guardados explica cómo calcular la superficie', async () => {
    fetch.mockImplementation(async (url) =>
      url === '/api/organos/1' ? json(ORGANO) : json({ ...GEOMETRIA, ambientes: fc() }),
    )
    montar()
    expect(await screen.findByText(/Aún no hay contornos guardados/)).toBeInTheDocument()
  })
})
