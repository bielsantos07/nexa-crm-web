import { AlertCircle, ChevronRight, Inbox, LoaderCircle, Search, X } from 'lucide-react'
import { motion } from 'motion/react'
import type { ButtonHTMLAttributes, FormEvent, ReactNode } from 'react'
import { errorMessage, fieldError } from '../lib/api'
import { initials, stages } from '../lib/format'
import type { Status } from '../types/crm'

export function View({ children }: { children: ReactNode }) {
  return <motion.div className="view" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }}>{children}</motion.div>
}

export function PageTitle({ title, description, children }: { title: string; description: string; children?: ReactNode }) {
  return <section className="page-title"><div><h1>{title}</h1><p>{description}</p></div>{children && <div className="page-actions">{children}</div>}</section>
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'quiet'
  loading?: boolean
}

export function Button({ variant = 'primary', loading, children, className = '', type = 'button', disabled, ...props }: ButtonProps) {
  return <button {...props} type={type} disabled={disabled || loading} aria-busy={loading || undefined} className={`button button-${variant} ${className}`}>
    {loading && <LoaderCircle size={16} className="animate-spin" />}{children}
  </button>
}

export function IconButton({ label, children, className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return <button {...props} type="button" className={`icon-button ${className}`} title={label} aria-label={label}>{children}</button>
}

export function SearchInput({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) {
  return (
    <div className="search-input">
      <Search size={17} aria-hidden="true" />
      <input type="search" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} aria-label={placeholder} />
      {value && <IconButton label="Limpar busca" onClick={() => onChange('')}><X size={15} /></IconButton>}
    </div>
  )
}

export function Badge({ label, tone }: { label: string; tone: string }) {
  return <span className={`badge tone-${tone}`}><i aria-hidden="true" />{label}</span>
}

export function StatusBadge({ status }: { status: Status }) {
  const stage = stages.find(({ id }) => id === status)
  return stage ? <Badge {...stage} /> : <span>{status}</span>
}

export function Avatar({ name, photo, className = '' }: { name: string; photo?: string; className?: string }) {
  return <span className={`avatar ${className}`} aria-hidden="true">{photo ? <img src={photo} alt="" /> : initials(name)}</span>
}

export function Empty({ title, description, children }: { title: string; description?: string; children?: ReactNode }) {
  return <div className="empty-state"><span className="empty-icon"><Inbox size={22} /></span><strong>{title}</strong>{description && <p>{description}</p>}{children}</div>
}

export function ErrorState({ error, retry }: { error: unknown; retry?: () => void }) {
  return <div className="empty-state" role="alert"><span className="empty-icon error-icon"><AlertCircle size={22} /></span><strong>Algo deu errado</strong><p>{errorMessage(error)}</p>{retry && <Button variant="secondary" onClick={retry}>Tentar novamente</Button>}</div>
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`skeleton ${className}`} aria-hidden="true" />
}

export function TableSkeleton() {
  return <div className="table-skeleton" role="status" aria-label="Carregando registros">{Array.from({ length: 5 }, (_, index) => <Skeleton key={index} />)}</div>
}

export function Field({ label, name, error, hint, children }: { label: string; name?: string; error?: unknown; hint?: string; children: ReactNode }) {
  const message = name ? fieldError(error, name) : undefined
  return <label className={`field ${message ? 'field-invalid' : ''}`}><span>{label}</span>{children}{message ? <small role="alert">{message}</small> : hint && <small>{hint}</small>}</label>
}

export function FormError({ error }: { error: unknown }) {
  return error ? <div className="form-error" role="alert"><AlertCircle size={17} /><span>{errorMessage(error)}</span></div> : null
}

export function submitForm<T>(callback: (data: FormData) => T) {
  return (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    return callback(new FormData(event.currentTarget))
  }
}

export function textValue(data: FormData, key: string) {
  return String(data.get(key) ?? '')
}

export function TableFooter({ count, singular, plural }: { count: number; singular: string; plural: string }) {
  return <div className="table-footer">{count} {count === 1 ? singular : plural}</div>
}

export function SectionLinkIcon() {
  return <ChevronRight size={16} aria-hidden="true" />
}
