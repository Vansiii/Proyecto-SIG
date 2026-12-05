import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { AuthProvider } from '@/features/auth'
import { rutas } from '@/app/router.jsx'
import Toaster from '@/shared/components/ui/Toaster.jsx'

const fila = (idOrgano, nombre, tipo, extra = {}) => ({
  idOrgano,
  nombre,
  tipo,
  bloque: 'Bloque A',
  responsable: 'Resp.',
  horario: '08:00-16:00',
  superficieM2: null,
  clasificaciones: null,
  ...extra,
})
// Orden del servidor: por tipo.
const REPORTE = {
  filas: [
    fila(3, 'Canal 11', 'canal_tv', { superficieM2: 650, clasificaciones: ['grande'] }),
    fila(5, 'Contraloría', 'contraloria'),
    fila(1, 'Corte Electoral', 'corte_electoral', {
      superficieM2: 180,
      clasificaciones: ['mediano'],
    }),
    fila(2, 'Defensoría', 'defensoria_universitaria', {
      bloque: null,
      responsable: '',
      superficieM2: 312,
      clasificaciones: ['mediano', 'pequeno'],
    }),
    fila(4, 'Guardería', 'guarderia'),
  ],
  totalM2: 1142,
}

// `archivo(url)` responde las descargas (?formato=); el resto, el reporte en JSON.
function montar(respuesta = REPORTE, status = 200, archivo) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url) =>
      archivo && url.includes('formato=')
        ? archivo(url)
        : new Response(JSON.stringify(respuesta), { status }),
    ),
  )
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <Toaster />
      <AuthProvider>
        <RouterProvider
          router={createMemoryRouter(rutas, { initialEntries: ['/admin/infraestructura'] })}
        />
      </AuthProvider>
    </QueryClientProvider>,
  )
}
const nombres = () =>
  within(screen.getByRole('table'))
    .getAllByRole('rowheader')
    .map((c) => c.textContent)
    .filter((t) => !t.startsWith('Superficie total'))

beforeEach(() => {
  sessionStorage.clear()
  sessionStorage.setItem('sig_token', 't')
  sessionStorage.setItem(
    'sig_usuario',
    JSON.stringify({ id: 1, nombre: 'Ana', rol: 'administrador' }),
  )
})

describe('Tabla de infraestructura (CU-10)', () => {
  it('S1/S2: pide el reporte y muestra filas por tipo, indicadores y total al pie', async () => {
    montar()
    expect(await screen.findByRole('table')).toBeInTheDocument()
    expect(fetch.mock.calls[0][0]).toBe('/api/reportes/infraestructura')
    expect(nombres()).toEqual([
      'Canal 11',
      'Contraloría',
      'Corte Electoral',
      'Defensoría',
      'Guardería',
    ])
    expect(within(screen.getByRole('main')).getByText('Órganos')).toBeInTheDocument()
    expect(screen.getByText('Clase más común').previousSibling).toHaveTextContent('Mediano')
    const pie = screen.getByRole('rowheader', { name: 'Superficie total' }).closest('tr')
    expect(within(pie).getByLabelText('1.142,00 m²')).toBeInTheDocument()
  })

  it('A1: los datos que faltan se muestran como «sin dato»', async () => {
    montar()
    const defensoria = (await screen.findByRole('rowheader', { name: 'Defensoría' })).closest('tr')
    expect(within(defensoria).getAllByText('sin dato')).toHaveLength(2) // bloque nulo y responsable vacío
    const guarderia = screen.getByRole('rowheader', { name: 'Guardería' }).closest('tr')
    expect(within(guarderia).getAllByText('sin dato')).toHaveLength(2) // superficie y clasificación
  })

  it('A2: sin órganos muestra un aviso y no genera la tabla', async () => {
    montar({ filas: [], totalM2: 0 })
    expect(await screen.findByText('No hay órganos registrados')).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    expect(screen.queryByText('Clase más común')).not.toBeInTheDocument()
  })

  it('S3: ordena por columna (sin dato al final) y filtra por tipo y clasificación', async () => {
    montar()
    const boton = await screen.findByRole('button', { name: 'Superficie (m²)' })
    await userEvent.click(boton)
    expect(boton.closest('th')).toHaveAttribute('aria-sort', 'ascending')
    expect(nombres()).toEqual([
      'Corte Electoral',
      'Defensoría',
      'Canal 11',
      'Contraloría',
      'Guardería',
    ])
    await userEvent.click(boton)
    expect(nombres()).toEqual([
      'Canal 11',
      'Defensoría',
      'Corte Electoral',
      'Contraloría',
      'Guardería',
    ])

    await userEvent.selectOptions(screen.getByLabelText('Clasificación'), 'mediano')
    expect(nombres()).toEqual(['Defensoría', 'Corte Electoral'])
    expect(screen.getByRole('rowheader', { name: /filtrados/ })).toHaveTextContent('(2 filtrados)')
    await userEvent.selectOptions(screen.getByLabelText('Tipo de órgano'), 'canal_tv')
    expect(screen.getByText('Ningún órgano coincide con los filtros.')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Limpiar filtros' }))
    expect(nombres()).toHaveLength(5)
  })

  it('error de carga ofrece reintentar', async () => {
    montar({ error: { codigo: 'X', mensaje: 'x' } }, 500)
    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos cargar la tabla')
    expect(screen.getByRole('button', { name: 'Reintentar' })).toBeInTheDocument()
  })

  it('T-051 S4: exportar descarga el archivo con su nombre, con carga y toast', async () => {
    let soltar
    montar(REPORTE, 200, (url) => {
      const f = url.split('formato=')[1]
      return new Promise(
        (r) =>
          (soltar = () =>
            r(
              new Response('x', {
                headers: {
                  'Content-Disposition': `attachment; filename="tabla-infraestructura-2026-12-02.${f}"`,
                },
              }),
            )),
      )
    })
    URL.createObjectURL = vi.fn(() => 'blob:x')
    URL.revokeObjectURL = vi.fn()
    const descargas = []
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function () {
      descargas.push(this.download)
    })

    const pdf = await screen.findByRole('button', { name: 'Exportar PDF' })
    await userEvent.click(pdf)
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/reportes/infraestructura?formato=pdf',
      expect.anything(),
    )
    expect(pdf).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByRole('button', { name: 'Exportar Excel' })).toBeDisabled()
    soltar()
    expect(await screen.findByText('Tabla exportada a PDF')).toBeInTheDocument()
    expect(descargas).toEqual(['tabla-infraestructura-2026-12-02.pdf'])
    expect(pdf).not.toHaveAttribute('aria-busy')

    await userEvent.click(screen.getByRole('button', { name: 'Exportar Excel' }))
    soltar()
    expect(await screen.findByText('Tabla exportada a Excel')).toBeInTheDocument()
    expect(descargas.at(-1)).toBe('tabla-infraestructura-2026-12-02.xlsx')
  })

  it('T-051 S4: si falla, toast de error con Reintentar que vuelve a pedir el archivo', async () => {
    montar(
      REPORTE,
      200,
      () => new Response(JSON.stringify({ error: { codigo: 'X', mensaje: 'x' } }), { status: 500 }),
    )
    await userEvent.click(await screen.findByRole('button', { name: 'Exportar Excel' }))
    expect(
      await screen.findByText('No pudimos generar el Excel. Revisa tu conexión.'),
    ).toBeInTheDocument()
    const pedidos = () => fetch.mock.calls.filter(([u]) => u.includes('formato=xlsx')).length
    expect(pedidos()).toBe(1)
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' })) // userEvent: jsdom sin setPointerCapture (sonner)
    await vi.waitFor(() => expect(pedidos()).toBe(2))
  })
})
