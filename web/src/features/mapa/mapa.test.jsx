import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import MapaPage from '@/pages/MapaPage.jsx'
import MapaBase from '@/features/mapa/MapaBase.jsx'

const punto = (lng, lat) => ({ type: 'Point', coordinates: [lng, lat] })
const vacio = { type: 'FeatureCollection', features: [] }
const CAPAS = {
  organos: {
    type: 'FeatureCollection',
    features: [
      ['Corte Electoral Universitaria', 'corte_electoral'],
      ['Guardería Universitaria', 'guarderia'],
    ].map(([nombre, tipoOrgano], i) => ({
      type: 'Feature',
      geometry: punto(-63.19 - i / 1000, -17.77),
      properties: { idOrgano: i + 1, nombre, tipoOrgano },
    })),
  },
  ambientes: vacio,
  senderos: vacio,
  puntos: vacio,
}
const sinTildes = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const RESUMENES = CAPAS.organos.features.map(({ properties }) => ({
  ...properties,
  horario: null,
}))
const fichaDe = (r) => ({
  ...r,
  descripcion: `Función de ${r.nombre}`,
  responsable: null,
  horario: 'Lun-Vie 08:00-15:00',
  telefono: '3365533',
  superficieTotalM2: 0,
})
const json = (cuerpo, status = 200) => new Response(JSON.stringify(cuerpo), { status })
const responder = (ok) =>
  vi.fn(async (url) => {
    if (!ok) return json({}, 500)
    const u = new URL(url, 'http://x')
    if (u.pathname === '/api/organos/buscar') {
      const q = sinTildes(u.searchParams.get('q') ?? '')
      const tipo = u.searchParams.get('tipo')
      return json(
        RESUMENES.filter(
          (r) => sinTildes(r.nombre).includes(q) && (!tipo || r.tipoOrgano === tipo),
        ),
      )
    }
    const m = u.pathname.match(/^\/api\/organos\/(\d+)$/)
    if (m) {
      const r = RESUMENES.find((x) => x.idOrgano === Number(m[1]))
      return r ? json(fichaDe(r)) : json({ error: { codigo: 'NO_ENCONTRADO' } }, 404)
    }
    return json(CAPAS)
  })

const montar = (ruta = '/') =>
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <RouterProvider
        router={createMemoryRouter(
          [
            { path: '/', element: <MapaPage /> },
            { path: '/organo/:id', element: <MapaPage /> },
          ],
          { initialEntries: [ruta] },
        )}
      />
    </QueryClientProvider>,
  )

beforeEach(() => {
  vi.stubGlobal('fetch', responder(true))
  sessionStorage.setItem('sig_portada', '1')
  localStorage.clear()
})

describe('shell público', () => {
  it('Ctrl+K abre la paleta y Esc la cierra', async () => {
    montar()
    await userEvent.keyboard('{Control>}k{/Control}')
    expect(await screen.findByPlaceholderText('Escribe una acción…')).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByPlaceholderText('Escribe una acción…')).not.toBeInTheDocument()
  })

  it('"?" abre la ayuda de atajos; "/" enfoca el buscador', async () => {
    montar()
    await userEvent.keyboard('/')
    expect(screen.getByLabelText('Buscar órgano')).toHaveFocus()
    await userEvent.tab() // sale del input
    await userEvent.click(document.body)
    await userEvent.keyboard('?')
    expect(await screen.findByRole('dialog', { name: 'Atajos de teclado' })).toBeInTheDocument()
  })

  it('S6: "No mostrar de nuevo" recuerda la decisión', async () => {
    const { unmount } = montar()
    await userEvent.click(screen.getByRole('button', { name: 'No mostrar de nuevo' }))
    expect(screen.queryByText('Para empezar')).not.toBeInTheDocument()
    unmount()
    montar()
    expect(screen.queryByText('Para empezar')).not.toBeInTheDocument()
  })

  it('S8: lista los órganos de la API con chips de filtro y conteo', async () => {
    montar()
    expect(await screen.findByText('Guardería Universitaria')).toBeInTheDocument()
    const lista = within(screen.getByRole('region', { name: 'Órganos especiales' }))
    const chips = within(screen.getByRole('group', { name: 'Filtrar por tipo' }))
    await userEvent.click(chips.getByRole('button', { name: 'Corte Electoral Universitaria' }))
    // En la lista: el mapa abre en zoom 17 y ahí el nombre también está como etiqueta fija (§9.2).
    expect(lista.queryByText('Guardería Universitaria')).not.toBeInTheDocument()
  })

  it('S7 (A2): si la API falla muestra el mensaje y Reintentar vuelve a pedir', async () => {
    vi.stubGlobal('fetch', responder(false))
    montar()
    expect(
      await screen.findByText('No pudimos cargar el mapa. Revisa tu conexión.'),
    ).toBeInTheDocument()
    const llamadas = fetch.mock.calls.length
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
    await vi.waitFor(() => expect(fetch.mock.calls.length).toBeGreaterThan(llamadas))
  })

  it('S5: la pestaña Capas tiene un interruptor por tipo y selector de mapa base', async () => {
    montar()
    await userEvent.click(screen.getByRole('tab', { name: 'Capas' }))
    expect(screen.getByRole('switch', { name: 'Extintores' })).toBeChecked()
    await userEvent.click(screen.getByRole('switch', { name: 'Extintores' }))
    expect(screen.getByRole('switch', { name: 'Extintores' })).not.toBeChecked()
    await userEvent.click(screen.getByRole('radio', { name: 'Satélite' }))
    expect(screen.getByRole('radio', { name: 'Satélite' })).toBeChecked()
  })
})

describe('T-011 buscar', () => {
  it('S1: «guarderia» encuentra «Guardería», con teclado selecciona y abre la ficha (S2)', async () => {
    montar()
    await userEvent.type(screen.getByRole('combobox', { name: 'Buscar órgano' }), 'guarderia')
    // mientras llega la búsqueda se conservan las sugerencias previas (placeholderData)
    await vi.waitFor(() => expect(screen.getAllByRole('option')).toHaveLength(1))
    const opcion = screen.getByRole('option', { name: /Guardería Universitaria/ })
    expect(screen.getByRole('status')).toHaveTextContent('1 resultados')
    await userEvent.keyboard('{ArrowDown}')
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-activedescendant', opcion.id)
    await userEvent.keyboard('{Enter}')
    expect(await screen.findByRole('heading', { name: 'Guardería Universitaria' })).toBeVisible()
  })

  it('S4: sin resultados avisa y ofrece todos los órganos', async () => {
    montar()
    await userEvent.type(screen.getByRole('combobox'), 'zzz')
    expect((await screen.findAllByText(/No se encontraron resultados/)).length).toBeGreaterThan(0)
    expect(await screen.findAllByRole('option')).toHaveLength(2)
  })

  it('S5: el chip de tipo filtra sin escribir', async () => {
    montar()
    await userEvent.click(screen.getByRole('combobox'))
    await userEvent.click(
      within(screen.getByRole('group', { name: 'Filtrar la búsqueda por tipo' })).getByRole(
        'button',
        {
          name: 'Guardería Universitaria',
        },
      ),
    )
    await vi.waitFor(() => expect(screen.getAllByRole('option')).toHaveLength(1))
    expect(screen.getByRole('option')).toHaveTextContent('Guardería Universitaria')
  })

  it('1.5: la paleta lista los órganos y abre su ficha', async () => {
    montar()
    await userEvent.keyboard('{Control>}k{/Control}')
    await userEvent.click(
      await screen.findByRole('option', { name: /Corte Electoral Universitaria/ }),
    )
    expect(
      await screen.findByRole('heading', { name: 'Corte Electoral Universitaria' }),
    ).toBeVisible()
  })
})

describe('T-012 ficha', () => {
  it('S1/S2: /organo/:id muestra la ficha con «(sin dato)» y acciones', async () => {
    montar('/organo/1')
    expect(
      await screen.findByRole('heading', { name: 'Corte Electoral Universitaria' }),
    ).toBeVisible()
    expect(screen.getByText('Función de Corte Electoral Universitaria')).toBeInTheDocument()
    expect(screen.getAllByText('(sin dato)').length).toBeGreaterThan(0)
    expect(screen.getByRole('link', { name: /Llamar/ })).toHaveAttribute('href', 'tel:3365533')
    expect(screen.getByRole('button', { name: 'Cómo llegar' })).toBeEnabled() // T-041
  })

  it('S4: Compartir copia el enlace si no hay Web Share API', async () => {
    const writeText = vi.fn(async () => {})
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    montar('/organo/1')
    await userEvent.click(await screen.findByRole('button', { name: 'Compartir' }))
    expect(writeText).toHaveBeenCalledWith(window.location.href)
  })

  it('404: órgano inexistente', async () => {
    montar('/organo/99')
    expect(await screen.findByText('Ese órgano no existe')).toBeInTheDocument()
  })

  it('S6: error del servidor con Reintentar', async () => {
    vi.stubGlobal('fetch', responder(false))
    montar('/organo/1')
    expect(await screen.findByText(/No pudimos cargar la ficha/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reintentar' })).toBeInTheDocument()
  })

  it('Volver regresa a la lista', async () => {
    montar('/organo/1')
    const volver = await screen.findByRole('button', { name: 'Volver' })
    fireEvent.click(volver) // userEvent: el drag de la hoja (motion) intercepta el puntero en jsdom
    expect(await screen.findByRole('tab', { name: 'Explorar' })).toBeInTheDocument()
    expect(screen.queryByRole('article')).not.toBeInTheDocument()
  })
})

describe('T-014 recorrido guiado', () => {
  const iniciar = async () => {
    montar()
    await userEvent.click(
      await screen.findByRole('button', { name: 'Recorrido por los Órganos Especiales' }),
    )
    return within(await screen.findByRole('region', { name: 'Recorrido guiado' }))
  }

  it('S2/S5: arranca por el órgano más cercano y muestra progreso y función', async () => {
    const tarjeta = await iniciar()
    expect(tarjeta.getByText('Parada 1 de 2')).toBeInTheDocument()
    expect(tarjeta.getByRole('heading', { name: 'Guardería Universitaria' })).toBeInTheDocument()
    expect(await tarjeta.findByText('Función de Guardería Universitaria')).toBeInTheDocument()
    expect(tarjeta.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1')
    expect(tarjeta.getByRole('button', { name: 'Anterior' })).toBeDisabled()
  })

  it('S4: Siguiente y las flechas ← → cambian de parada; Esc sale', async () => {
    const tarjeta = await iniciar()
    await userEvent.click(tarjeta.getByRole('button', { name: 'Siguiente' }))
    expect(tarjeta.getByText('Parada 2 de 2')).toBeInTheDocument()
    expect(tarjeta.getByRole('button', { name: 'Siguiente' })).toBeDisabled()
    await userEvent.keyboard('{ArrowLeft}')
    expect(tarjeta.getByText('Parada 1 de 2')).toBeInTheDocument()
    await userEvent.keyboard('{ArrowRight}')
    expect(tarjeta.getByText('Parada 2 de 2')).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('region', { name: 'Recorrido guiado' })).not.toBeInTheDocument()
  })

  it('S3: autoplay de 6 s avanza solo y se pausa al tocar la tarjeta', async () => {
    const espiar = vi.spyOn(globalThis, 'setTimeout')
    const tarjeta = await iniciar()
    const avanzar = () => {
      const llamada = espiar.mock.calls.findLast(([, ms]) => ms === 6000)
      act(() => llamada[0]())
    }
    avanzar()
    expect(tarjeta.getByText('Parada 2 de 2')).toBeInTheDocument()
    await userEvent.click(tarjeta.getByRole('button', { name: 'Anterior' }))
    await userEvent.hover(tarjeta.getByRole('heading'))
    expect(tarjeta.getByRole('button', { name: 'Reanudar recorrido' })).toBeInTheDocument()
    espiar.mockRestore()
  })

  it('S3: Ver ficha abre el órgano y cierra el recorrido', async () => {
    const tarjeta = await iniciar()
    await userEvent.click(tarjeta.getByRole('button', { name: 'Ver ficha' }))
    expect(
      await screen.findByRole('heading', { name: 'Guardería Universitaria', level: 2 }),
    ).toBeVisible()
    expect(screen.queryByRole('region', { name: 'Recorrido guiado' })).not.toBeInTheDocument()
  })

  it('S1: también está en la paleta ⌘K', async () => {
    montar()
    await userEvent.keyboard('{Control>}k{/Control}')
    await userEvent.click(await screen.findByRole('option', { name: /Recorrido por los Órganos/ }))
    expect(await screen.findByRole('region', { name: 'Recorrido guiado' })).toBeInTheDocument()
  })
})

describe('MapaBase', () => {
  it('S6 (A1): si fallan las teselas avisa que el mapa base no está disponible', async () => {
    const mapaRef = { current: null }
    render(<MapaBase mapaRef={mapaRef} />)
    await vi.waitFor(() => expect(mapaRef.current).toBeTruthy())
    act(() =>
      mapaRef.current.eachLayer((capa) => capa.getTileUrl && capa.fire('tileerror', { tile: {} })),
    )
    expect(await screen.findByRole('status')).toHaveTextContent('mapa base no está disponible')
  })
})
