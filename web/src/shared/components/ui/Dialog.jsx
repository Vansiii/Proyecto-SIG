import * as D from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { useLayoutEffect, useRef } from 'react'
import Button from './Button.jsx'

// Radix atrapa el foco, lo devuelve al cerrar y cierra con Esc. Portales sobre Leaflet: z-[1400].
// `lateral`: cajón a la derecha para formularios largos (CU-02); por defecto, diálogo centrado.
export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  trigger,
  lateral = false,
}) {
  // Sin <Trigger> (diálogo abierto por estado) Radix no sabe a quién devolver el foco: lo guardamos.
  const opener = useRef(null)
  useLayoutEffect(() => {
    if (open) opener.current = document.activeElement
  }, [open])
  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <D.Trigger asChild>{trigger}</D.Trigger>}
      <D.Portal>
        <D.Overlay className="bg-azul-950/50 fixed inset-0 z-[1400] backdrop-blur-sm" />
        <D.Content
          onCloseAutoFocus={(e) => {
            if (trigger) return
            e.preventDefault()
            opener.current?.focus()
          }}
          className={
            lateral
              ? 'border-border bg-surface shadow-3 fixed inset-y-0 right-0 z-[1400] w-full max-w-lg overflow-y-auto border-l p-6'
              : 'border-border bg-surface shadow-3 fixed top-1/2 left-1/2 z-[1400] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border p-6'
          }
        >
          <D.Title className="font-display text-xl font-semibold">{title}</D.Title>
          <D.Description className="text-text-muted mt-2">{description}</D.Description>
          <div className="mt-4">{children}</div>
          <D.Close
            aria-label="Cerrar"
            className="hover:bg-surface-2 absolute top-3 right-3 grid size-11 place-items-center rounded-full"
          >
            <X aria-hidden className="size-5" />
          </D.Close>
        </D.Content>
      </D.Portal>
    </D.Root>
  )
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'Confirmar',
  danger = false,
  loading = false,
  onConfirm,
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={title} description={description}>
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={() => onOpenChange(false)}>
          Cancelar
        </Button>
        <Button variant={danger ? 'danger' : 'primary'} loading={loading} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Dialog>
  )
}
