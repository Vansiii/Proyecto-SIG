import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import MapaPage from '@/pages/MapaPage.jsx'

const montar = () =>
  render(<RouterProvider router={createMemoryRouter([{ path: '/', element: <MapaPage /> }])} />)

beforeEach(() => {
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

  it('en móvil muestra la hoja inferior con los tipos de órgano', () => {
    montar()
    expect(screen.getByRole('region', { name: 'Órganos especiales' })).toBeInTheDocument()
    expect(screen.getByText('Corte Electoral Universitaria')).toBeInTheDocument()
  })
})
