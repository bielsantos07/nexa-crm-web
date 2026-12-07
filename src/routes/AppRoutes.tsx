import { lazy } from 'react'
import { Link, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { Brand } from '../components/Brand'
import { ErrorState, Skeleton } from '../components/ui'
import { AppLayout } from '../layouts/AppLayout'
import { useSession } from '../providers/session-context'
import { LoginView } from '../views/LoginView'

const DashboardView = lazy(() => import('../views/DashboardView').then(({ DashboardView }) => ({ default: DashboardView })))
const ClientesView = lazy(() => import('../views/ClientesView').then(({ ClientesView }) => ({ default: ClientesView })))
const OportunidadesView = lazy(() => import('../views/OportunidadesView').then(({ OportunidadesView }) => ({ default: OportunidadesView })))
const RetornosView = lazy(() => import('../views/RetornosView').then(({ RetornosView }) => ({ default: RetornosView })))
const FunilView = lazy(() => import('../views/FunilView').then(({ FunilView }) => ({ default: FunilView })))
const UsuariosView = lazy(() => import('../views/UsuariosView').then(({ UsuariosView }) => ({ default: UsuariosView })))

function SessionLoading() {
  return <div className="session-loading" role="status" aria-label="Verificando sessão"><Brand /><Skeleton /></div>
}

function PrivateRoute() {
  const { user, signedOut, isPending, error, refresh } = useSession()
  const location = useLocation()
  if (isPending) return <SessionLoading />
  if (!user && error) return <div className="session-error"><ErrorState error={error} retry={refresh} /><Link to="/login">Ir para o login</Link></div>
  return user ? <Outlet /> : <Navigate to="/login" replace state={signedOut ? undefined : { from: location.pathname + location.search }} />
}

function AdminRoute() {
  return useSession().user?.perfil === 'ADMINISTRADOR' ? <Outlet /> : <Navigate to="/" replace />
}

export function AppRoutes() {
  return <Routes>
    <Route path="/login" element={<LoginView />} />
    <Route element={<PrivateRoute />}>
      <Route element={<AppLayout />}>
        <Route index element={<DashboardView />} />
        <Route path="clientes" element={<ClientesView />} />
        <Route path="oportunidades" element={<OportunidadesView />} />
        <Route path="retornos" element={<RetornosView />} />
        <Route path="funil" element={<FunilView />} />
        <Route element={<AdminRoute />}><Route path="usuarios" element={<UsuariosView />} /></Route>
      </Route>
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
}
