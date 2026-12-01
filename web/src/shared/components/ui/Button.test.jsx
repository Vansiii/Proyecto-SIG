import * as React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MapPin } from 'lucide-react'
import Button from './Button.jsx'
import { ConfirmDialog } from './Dialog.jsx'

describe('Button', () => {
  it('aplica la variante y llama onClick', async () => {
    const onClick = vi.fn()
    render(
      <Button variant="danger" onClick={onClick}>
        Borrar
      </Button>,
    )
    const b = screen.getByRole('button', { name: 'Borrar' })
    expect(b.className).toContain('bg-error')
    await userEvent.click(b)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('loading conserva el texto, deshabilita y marca aria-busy', async () => {
    const onClick = vi.fn()
    render(
      <Button loading onClick={onClick} icon={MapPin}>
        Guardando
      </Button>,
    )
    const b = screen.getByRole('button', { name: 'Guardando' })
    expect(b).toBeDisabled()
    expect(b).toHaveAttribute('aria-busy', 'true')
    await userEvent.click(b)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('disabled no dispara onClick', async () => {
    const onClick = vi.fn()
    render(
      <Button disabled onClick={onClick}>
        X
      </Button>,
    )
    await userEvent.click(screen.getByRole('button'))
    expect(onClick).not.toHaveBeenCalled()
  })
})

describe('ConfirmDialog', () => {
  it('atrapa el foco, cierra con Esc y devuelve el foco al disparador', async () => {
    const user = userEvent.setup()
    function Demo() {
      const [open, setOpen] = React.useState(false)
      return (
        <>
          <button onClick={() => setOpen(true)}>Abrir</button>
          <ConfirmDialog
            open={open}
            onOpenChange={setOpen}
            title="¿Seguro?"
            description="Detalle"
            onConfirm={() => {}}
          />
        </>
      )
    }
    render(<Demo />)
    const abrir = screen.getByRole('button', { name: 'Abrir' })
    await user.click(abrir)
    const dialogo = await screen.findByRole('dialog', { name: '¿Seguro?' })
    expect(dialogo).toContainElement(document.activeElement)
    await user.tab()
    await user.tab()
    await user.tab()
    expect(dialogo).toContainElement(document.activeElement)
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await waitFor(() => expect(abrir).toHaveFocus())
  })
})
