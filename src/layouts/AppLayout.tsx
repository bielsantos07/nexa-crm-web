import { BriefcaseBusiness, Columns3, LayoutDashboard, LogOut, Menu, ShieldCheck, UsersRound } from 'lucide-react'
import { Suspense, useState } from 'react'
import toast from 'react-hot-toast'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Brand } from '../components/Brand'
import { Dialog } from '../components/Dialog'
import { Avatar, IconButton, TableSkeleton } from '../components/ui'
import { errorMessage } from '../lib/api'
import { roles } from '../lib/format'
import { useSession } from '../providers/session-context'

const links = [
  { to: '/', label: 'Visão geral', icon: LayoutDashboard },
  { to: '/clientes', label: 'Clientes', icon: UsersRound },
  { to: '/oportunidades', label: 'Oportunidades', icon: BriefcaseBusiness },
  { to: '/funil', label: 'Funil de vendas', icon: Columns3 },
]

function Navigation({ admin, onNavigate }: { admin: boolean; onNavigate?: () => void }) {
  return <nav className="side-navigation" aria-label="Menu principal">
    <span className="side-label">Comercial</span>
    {links.map(({ to, label, icon: Icon }) => (
      <NavLink end={to === '/'} key={to} to={to} onClick={onNavigate}><Icon size={18} /><span>{label}</span></NavLink>
    ))}
    {admin && <>
      <span className="side-label admin-label">Administração</span>
      <NavLink to="/usuarios" onClick={onNavigate}><ShieldCheck size={18} /><span>Usuários</span></NavLink>
    </>}
  </nav>
}

export function AppLayout() {
  const { user, signOut } = useSession()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [menu, setMenu] = useState(false)
  const [leaving, setLeaving] = useState(false)
  if (!user) return null

  const isAdmin = user.perfil === 'ADMINISTRADOR'
  const title = pathname === '/usuarios' ? 'Usuários' : links.find(({ to }) => to === pathname)?.label ?? 'Nexa CRM'

  async function logout() {
    setLeaving(true)
    try {
      await signOut()
      navigate('/login', { replace: true })
    }
    catch (error) { toast.error(errorMessage(error)) }
    finally { setLeaving(false) }
  }

  const profile = <div className="side-profile">
    <Avatar name={user.nome} />
    <div className="side-person"><strong>{user.nome}</strong><span>{roles[user.perfil]}</span></div>
    <IconButton label="Sair da conta" onClick={logout} disabled={leaving}><LogOut size={17} /></IconButton>
  </div>

  return (
    <div className="app-layout">
      <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
      <aside className="sidebar">
        <div className="sidebar-brand"><Brand /></div>
        <Navigation admin={isAdmin} />
        {profile}
      </aside>
      {menu && <Dialog title="Menu" onClose={() => setMenu(false)} drawer>
        <div className="mobile-menu"><Navigation admin={isAdmin} onNavigate={() => setMenu(false)} />{profile}</div>
      </Dialog>}
      <div className="main-column">
        <header className="topbar">
          <IconButton className="mobile-trigger" label="Abrir menu" onClick={() => setMenu(true)}><Menu size={21} /></IconButton>
          <div className="breadcrumb"><span>Nexa CRM</span><span aria-hidden="true">/</span><strong>{title}</strong></div>
          <div className="topbar-account"><Avatar name={user.nome} /><span>{user.nome}</span></div>
        </header>
        <main id="conteudo" tabIndex={-1} className="main-content">
          <Suspense fallback={<TableSkeleton />}><Outlet /></Suspense>
        </main>
      </div>
    </div>
  )
}
