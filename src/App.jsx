import { BrowserRouter as Router, Routes, Route, Link, useLocation, Navigate, Outlet } from 'react-router-dom'
import { LayoutDashboard, Users, DollarSign, Calendar, Settings as SettingsIcon, LogOut, Folder } from 'lucide-react'
import Dashboard from './pages/Dashboard'
import CRM from './pages/CRM'
import Sales from './pages/Sales'
import CalendarPage from './pages/Calendar'
import Login from './pages/Login'
import Register from './pages/Register'
import ProjectSelect from './pages/ProjectSelect'
import SettingsPage from './pages/Settings'
import { AuthProvider, useAuth } from './context/AuthContext'

function NavItem({ to, icon: Icon, label }) {
  const location = useLocation()
  const isActive = location.pathname === to
  
  return (
    <Link 
      to={to} 
      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group relative overflow-hidden ${isActive ? 'bg-primary/10 text-primary font-bold shadow-glow' : 'text-muted hover:text-white hover:bg-white/5'}`}
    >
      {isActive && <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary rounded-r-full" />}
      <Icon size={20} className={`transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`} />
      <span>{label}</span>
    </Link>
  )
}

function ProtectedLayout() {
  const { user, currentProject, logout } = useAuth()
  
  if (!user) return <Navigate to="/login" />
  if (!currentProject) return <Navigate to="/projects" />

  return (
    <div className="flex h-screen bg-bg text-white font-poppins overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-surface border-r border-border p-6 flex flex-col gap-8 z-10 shadow-xl relative">
        <div className="flex items-center gap-3 px-2">
          <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary-light rounded-xl flex items-center justify-center shadow-lg shadow-primary/20 text-black font-bold text-xl overflow-hidden">
             {currentProject.logo ? <img src={currentProject.logo} className="w-full h-full object-cover" /> : (currentProject.name?.[0] || 'B')}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="font-bold text-lg tracking-tight truncate">{currentProject.name}</h1>
            <div className="text-xs text-muted truncate">SaaS Platform</div>
          </div>
        </div>

        <nav className="flex flex-col gap-2 flex-1">
          <div className="text-xs font-bold text-muted uppercase tracking-wider px-3 mb-2">Menu</div>
          <NavItem to="/" icon={LayoutDashboard} label="Tableau de Bord" />
          <NavItem to="/crm" icon={Users} label="CRM & Clients" />
          <NavItem to="/sales" icon={DollarSign} label="Ventes & Finance" />
          <NavItem to="/calendar" icon={Calendar} label="Calendrier" />
          
          <div className="mt-8 text-xs font-bold text-muted uppercase tracking-wider px-3 mb-2">Système</div>
          <NavItem to="/settings" icon={SettingsIcon} label="Paramètres" />
        </nav>

        <div className="mt-auto pt-6 border-t border-border flex items-center justify-between px-2">
            <div className="flex items-center gap-3 overflow-hidden">
                {user.photo ? (
                    <img src={user.photo} className="w-8 h-8 rounded-full object-cover border border-primary/30" />
                ) : (
                    <div className="w-8 h-8 rounded-full bg-surface-hover flex items-center justify-center text-xs font-bold border border-white/10">
                        {user.name.charAt(0)}
                    </div>
                )}
                <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold truncate">{user.name}</div>
                    <Link to="/projects" className="text-xs text-primary hover:underline flex items-center gap-1">
                        <Folder size={10} /> Changer de projet
                    </Link>
                </div>
            </div>
            <button onClick={logout} className="text-muted hover:text-red-400 transition-colors p-1" title="Déconnexion">
                <LogOut size={18} />
            </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto relative">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent pointer-events-none" />
        <div className="p-8 relative z-0 min-h-full">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/projects" element={<ProjectSelect />} />
          
          <Route element={<ProtectedLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/crm" element={<CRM />} />
            <Route path="/sales" element={<Sales />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  )
}
