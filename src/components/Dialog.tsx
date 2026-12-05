import { X } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useId, useRef } from 'react'
import type { ReactNode } from 'react'
import { Button, IconButton } from './ui'

export function Dialog({ title, description, children, onClose, drawer = false, busy = false }: {
  title: string
  description?: string
  children: ReactNode
  onClose: () => void
  drawer?: boolean
  busy?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => { dialog?.close() }
  }, [])

  return (
    <dialog ref={ref} className={drawer ? 'dialog drawer' : 'dialog'} aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => { event.preventDefault(); if (!busy) onClose() }}
      onClick={(event) => { if (event.currentTarget === event.target && !busy) onClose() }}>
      <motion.div className="dialog-panel" initial={{ opacity: 0, x: drawer ? 24 : 0, y: drawer ? 0 : 10 }} animate={{ opacity: 1, x: 0, y: 0 }} transition={{ duration: 0.19 }}>
        <header className="dialog-header">
          <div><h2 id={titleId}>{title}</h2>{description && <p id={descriptionId}>{description}</p>}</div>
          <IconButton label="Fechar" onClick={onClose} disabled={busy}><X size={19} /></IconButton>
        </header>
        {children}
      </motion.div>
    </dialog>
  )
}

export function FormActions({ onClose, pending, label = 'Salvar alterações' }: { onClose: () => void; pending: boolean; label?: string }) {
  return <footer className="dialog-footer"><Button variant="secondary" onClick={onClose} disabled={pending}>Cancelar</Button><Button type="submit" loading={pending}>{label}</Button></footer>
}

export function ConfirmDialog({ title, description, onClose, onConfirm, pending, error }: {
  title: string; description: string; onClose: () => void; onConfirm: () => void; pending: boolean; error?: ReactNode
}) {
  return <Dialog title={title} description={description} onClose={onClose} busy={pending}>
    {error && <div className="dialog-confirm-error">{error}</div>}
    <footer className="dialog-footer">
      <Button variant="secondary" onClick={onClose} disabled={pending}>Cancelar</Button>
      <Button variant="danger" onClick={onConfirm} loading={pending}>Excluir</Button>
    </footer>
  </Dialog>
}
