import { QueryClient, QueryClientProvider, useQuery, useQueryClient } from '@tanstack/react-query'
import { MotionConfig } from 'motion/react'
import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Toaster } from 'react-hot-toast'
import { BrowserRouter } from 'react-router-dom'
import { clearCsrf, httpStatus, observeSessionExpiration, prepareCsrf, read, write } from '../lib/api'
import type { Credenciais, Usuario } from '../types/crm'
import { SessionContext } from './session-context'

const sessionKey = ['sessao'] as const
const client = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: (attempt, error) => attempt < 1 && (httpStatus(error) ?? 503) >= 500,
    },
  },
})

function SessionProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [signedOut, setSignedOut] = useState(false)
  const session = useQuery({
    queryKey: sessionKey,
    queryFn: async ({ signal }) => {
      try {
        return await read<Usuario>('/auth/me', { signal })
      } catch (error) {
        if (httpStatus(error) === 401) return null
        throw error
      }
    },
    retry: false,
    staleTime: 0,
  })

  useEffect(() => observeSessionExpiration(() => {
    void queryClient.cancelQueries({ queryKey: sessionKey }).then(() => {
      queryClient.setQueryData(sessionKey, null)
    })
  }), [queryClient])

  useEffect(() => {
    if (session.data === null) {
      clearCsrf()
      queryClient.removeQueries({ predicate: ({ queryKey }) => queryKey[0] !== sessionKey[0] })
    }
  }, [queryClient, session.data])

  async function signIn(credentials: Credenciais) {
    await queryClient.cancelQueries({ queryKey: sessionKey })
    clearCsrf()
    const user = await write<Usuario>('post', '/auth/login', credentials)
    clearCsrf()
    void prepareCsrf().catch(() => { /* The next mutation will request a new token. */ })
    setSignedOut(false)
    queryClient.setQueryData(sessionKey, user)
    return user
  }

  async function signOut() {
    await write('post', '/auth/logout')
    await queryClient.cancelQueries({ queryKey: sessionKey })
    setSignedOut(true)
    queryClient.setQueryData(sessionKey, null)
  }

  return (
    <SessionContext.Provider value={{
      user: session.data ?? null,
      signedOut,
      isPending: session.isPending && session.isFetching,
      error: session.error,
      refresh: () => { void session.refetch() },
      signIn,
      signOut,
    }}>
      {children}
    </SessionContext.Provider>
  )
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={client}>
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <SessionProvider>{children}</SessionProvider>
        </BrowserRouter>
        <Toaster position="bottom-right" toastOptions={{ duration: 3300, className: 'app-toast' }} />
      </MotionConfig>
    </QueryClientProvider>
  )
}
