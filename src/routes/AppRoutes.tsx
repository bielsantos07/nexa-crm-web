import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { Brand } from '../components/Brand'
import { ErrorState, Skeleton } from '../components/ui'
import { AppLayout } from '../layouts/AppLayout'
import { useSession } from '../providers/session-context'
import { ClientesView } from '../views/ClientesView'
import { DashboardView } from '../views/DashboardView'
import { FunilView } from '../views/FunilView'
import { LoginView } from '../views/LoginView'
import { OportunidadesView } from '../views/OportunidadesView'
import { UsuariosView } from '../views/UsuariosView'

function SessionLoading() {
  return <div className="session-loading" role="status" aria-label="Verificando sessão"><Brand /><Skeleton /></div>
}

function PrivateRoute() {
  const { user, isPending, error, refresh } = useSession()
  const location = useLocation()
  if (isPending) return <SessionLoading />
  if (!user && error) return <div className="session-error"><ErrorState error={error} retry={refresh} /><a href="/login">Ir para o login</a></div>
  return user ? <Outlet /> : <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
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
        <Route path="funil" element={<FunilView />} />
        <Route element={<AdminRoute />}><Route path="usuarios" element={<UsuariosView />} /></Route>
      </Route>
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
}
