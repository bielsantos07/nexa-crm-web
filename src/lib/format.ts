import type { Classificacao, Perfil, Status } from '../types/crm'

export const stages = [
  { id: 'NOVO', label: 'Novo', tone: 'blue', color: '#4a79f4' },
  { id: 'EM_CONTATO', label: 'Em contato', tone: 'cyan', color: '#279ac0' },
  { id: 'QUALIFICADO', label: 'Qualificado', tone: 'violet', color: '#8d68e8' },
  { id: 'PROPOSTA', label: 'Proposta', tone: 'indigo', color: '#645bdb' },
  { id: 'NEGOCIACAO', label: 'Negociação', tone: 'amber', color: '#d78625' },
  { id: 'GANHO', label: 'Ganho', tone: 'green', color: '#239d77' },
  { id: 'PERDIDO', label: 'Perdido', tone: 'red', color: '#dc6775' },
] as const satisfies ReadonlyArray<{ id: Status; label: string; tone: string; color: string }>

export const classifications = {
  FRIO: { label: 'Frio', tone: 'blue' },
  MORNO: { label: 'Morno', tone: 'amber' },
  QUENTE: { label: 'Quente', tone: 'red' },
} satisfies Record<Classificacao, { label: string; tone: string }>

export const roles = { ADMINISTRADOR: 'Administrador', VENDEDOR: 'Vendedor' } satisfies Record<Perfil, string>

export const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format
export const number = new Intl.NumberFormat('pt-BR').format

const timestamp = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' })
const calendarDate = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeZone: 'UTC' })

export function date(value: string) {
  const parsed = new Date(value)
  if (Number.isNaN(parsed.valueOf())) return '—'
  return (value.length === 10 ? calendarDate : timestamp).format(parsed)
}

export function initials(name: string) {
  return name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join('')
}

export function bytes(value: number) {
  const units = value >= 1024 * 1024 ? [1024 * 1024, 'MB'] as const : value >= 1024 ? [1024, 'KB'] as const : [1, 'B'] as const
  return `${new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 }).format(value / units[0])} ${units[1]}`
}

export function matches(value: string, search: string) {
  const normalize = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR')
  return normalize(value).includes(normalize(search.trim()))
}
