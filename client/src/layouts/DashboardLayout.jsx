import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard, CreditCard, Flame, CheckSquare, Target,
  Smile, BookOpen, User, LogOut, Menu, X, Zap, Bell, Sparkles, Calendar
} from 'lucide-react'

const NAV = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', color: '#8b5cf6' },
  { to: '/expenses', icon: CreditCard, label: 'Expenses', color: '#f472b6' },
  { to: '/habits', icon: Flame, label: 'Habits', color: '#f59e0b' },
  { to: '/tasks', icon: CheckSquare, label: 'Tasks', color: '#3b82f6' },
  { to: '/goals', icon: Target, label: 'Goals', color: '#ec4899' },
  { to: '/mood', icon: Smile, label: 'Mood', color: '#22c55e' },
  { to: '/learning', icon: BookOpen, label: 'Learning', color: '#14b8a6' },
]

export default function DashboardLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const handleLogout = () => { logout(); navigate('/login') }

  const today = new Date()
  const dateStr = today.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })

  const SidebarContent = () => (
    <div className="flex flex-col h-full relative overflow-hidden 
      backdrop-blur-2xl bg-gradient-to-br from-purple-100/80 via-pink-100/70 to-purple-50/80 
      border-r border-white/50 shadow-2xl shadow-purple-500/10">
      
      {/* Logo */}
      <div className="px-4 py-5 border-b border-white/30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-400 via-purple-400 to-pink-400 
            flex items-center justify-center shadow-lg shadow-purple-300/60 flex-shrink-0
            hover:shadow-xl hover:shadow-purple-400/60 transition-shadow duration-300">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="font-extrabold text-gray-800 text-lg leading-none tracking-tight">
              Life<span className="text-purple-500">Board</span>
            </p>
            <p className="text-[10px] text-gray-500 mt-0.5 font-medium uppercase tracking-widest">Personal OS</p>
          </div>
        </div>
      </div>

      {/* User card – 3D glass */}
      <div className="mx-3 mt-4 mb-2">
        <div className="bg-white/80 backdrop-blur-md rounded-2xl px-3 py-3 border border-white/80 
          shadow-lg shadow-gray-200/50 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-400 to-purple-500 
              flex items-center justify-center text-white font-bold text-sm flex-shrink-0 
              shadow-md shadow-purple-300/60">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-gray-800 truncate">{user?.name}</p>
              <p className="text-[10px] text-gray-400 truncate">{user?.email}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-3 py-1.5 flex items-center gap-1.5">
          <Sparkles className="w-3 h-3 text-amber-400" /> Menu
        </p>
        {NAV.map(({ to, icon: Icon, label, color }) => (
          <NavLink key={to} to={to} onClick={() => setOpen(false)}
            className={({ isActive }) =>
              `sidebar-link group relative block px-3 py-2 rounded-xl transition-all duration-200
              ${isActive 
                ? 'bg-white shadow-lg shadow-purple-500/10 -translate-y-0.5 text-gray-900' 
                : 'hover:bg-white/60 hover:-translate-y-0.5 hover:shadow-lg text-gray-600 hover:text-gray-900'
              }`
            }>
            {({ isActive }) => (
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-all duration-300 
                  ${isActive
                    ? 'bg-gradient-to-br from-indigo-400 to-purple-500 text-white shadow-md shadow-purple-300/50'
                    : 'bg-white/60 border border-gray-100 shadow-sm group-hover:bg-white group-hover:shadow-md'
                  }`}
                >
                  <Icon style={{ width: 16, height: 16, color: isActive ? '#fff' : color }} />
                </div>
                <span className={`flex-1 text-sm font-medium transition-colors`}>
                  {label}
                </span>
                {isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-400 ml-auto shadow-sm shadow-purple-300" />
                )}
              </div>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom links */}
      <div className="px-2 py-3 border-t border-white/30 space-y-0.5">
        <NavLink to="/profile" onClick={() => setOpen(false)}
          className={({ isActive }) =>
            `sidebar-link group relative block px-3 py-2 rounded-xl transition-all duration-200
            ${isActive 
              ? 'bg-white shadow-lg shadow-purple-500/10 -translate-y-0.5 text-gray-900' 
              : 'hover:bg-white/60 hover:-translate-y-0.5 hover:shadow-lg text-gray-600 hover:text-gray-900'
            }`
          }>
          {({ isActive }) => (
            <div className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-all 
                ${isActive 
                  ? 'bg-gradient-to-br from-teal-400 to-emerald-500 text-white shadow-md shadow-teal-300/50' 
                  : 'bg-white/60 border border-gray-100 shadow-sm group-hover:bg-white group-hover:shadow-md'
                }`}>
                <User style={{ width: 16, height: 16 }} className={isActive ? 'text-white' : 'text-gray-500'} />
              </div>
              <span className="flex-1 text-sm font-medium">Profile</span>
            </div>
          )}
        </NavLink>
        <button onClick={handleLogout} className="sidebar-link group w-full text-left block px-3 py-2 rounded-xl 
          hover:bg-white/60 hover:-translate-y-0.5 transition-all duration-200 text-red-400 hover:text-red-600">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-red-50 border border-red-100 flex items-center justify-center 
              flex-shrink-0 shadow-sm group-hover:bg-red-100 group-hover:shadow-md transition-all">
              <LogOut style={{ width: 16, height: 16, color: '#f87171' }} />
            </div>
            <span className="flex-1 text-sm font-medium">Logout</span>
          </div>
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-100 to-white overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 shadow-xl flex-shrink-0 relative">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-50 flex animate-fade-in">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-md" onClick={() => setOpen(false)} />
          <aside className="relative flex flex-col w-72 max-w-[85vw] shadow-2xl z-10 animate-slide-left rounded-r-2xl overflow-hidden">
            <button onClick={() => setOpen(false)} 
              className="absolute top-4 right-3 p-1.5 rounded-xl bg-white/80 backdrop-blur-sm hover:bg-white shadow-lg transition-all z-20">
              <X className="w-5 h-5 text-gray-600" />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* 3D Glass Header */}
        <header className="relative bg-white/70 backdrop-blur-xl border-b border-white/40 flex-shrink-0 sticky top-0 z-10 
          shadow-2xl shadow-gray-200/50 transition-all duration-300">
          <div className="px-4 md:px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button onClick={() => setOpen(true)} 
                className="lg:hidden p-2 rounded-xl bg-white/50 backdrop-blur-sm hover:bg-white shadow-md hover:shadow-lg transition-all">
                <Menu className="w-5 h-5 text-gray-600" />
              </button>

              <div className="hidden sm:flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 shadow-sm shadow-emerald-300"></span>
                </span>
                <span className="text-sm font-medium text-gray-700">Live</span>
              </div>

              <div className="hidden md:flex items-center gap-1.5 text-gray-500 text-sm bg-white/50 px-3 py-1 rounded-full border border-white/60 shadow-sm">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span>{dateStr}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button className="relative p-2 rounded-xl bg-white/60 backdrop-blur-sm hover:bg-white shadow-md hover:shadow-lg transition-all group">
                <Bell className="w-5 h-5 text-gray-500 group-hover:text-gray-700 transition-colors" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-400 ring-2 ring-white shadow-sm" />
              </button>

              <div className="hidden sm:block text-right">
                <p className="text-sm font-bold text-gray-800 leading-none">{user?.name}</p>
                <p className="text-xs text-gray-400 mt-0.5">{user?.email}</p>
              </div>

              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center 
                text-white font-bold text-sm shadow-lg shadow-purple-300/60 hover:shadow-xl hover:scale-105 transition-all cursor-pointer ring-2 ring-white/80">
                {user?.name?.[0]?.toUpperCase()}
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-gradient-to-b from-slate-50/50 to-white/80 backdrop-blur-sm">
          <Outlet />
        </main>
      </div>
    </div>
  )
}