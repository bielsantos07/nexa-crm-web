import { createContext, useContext } from 'react'
import type { Credenciais, Usuario } from '../types/crm'

export interface Session {
  user: Usuario | null
  signedOut: boolean
  isPending: boolean
  error: unknown
  refresh: () => void
  signIn: (credentials: Credenciais) => Promise<Usuario>
  signOut: () => Promise<void>
}

export const SessionContext = createContext<Session | null>(null)

export function useSession() {
  const session = useContext(SessionContext)
  if (!session) throw new Error('SessionProvider ausente.')
  return session
}
