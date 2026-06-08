import { useState, useEffect } from 'react'
import { authAPI } from '../api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import {
  User, Mail, Lock, Save, Shield, Eye, EyeOff,
  Camera, CheckCircle, AlertCircle, LogOut, Sparkles
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'

// 3D push button class (identical to other pages)
const btn3D = "relative select-none active:translate-y-[2px] active:shadow-none transition-all duration-100 ease-out shadow-[0_5px_0_0_rgba(0,0,0,0.15)] hover:shadow-[0_4px_0_0_rgba(0,0,0,0.15)] active:shadow-[0_0px_0_0_rgba(0,0,0,0)]"

function InputField({ label, icon: Icon, type = 'text', value, onChange, placeholder, disabled, hint, rightIcon, onRightClick }) {
  return (
    <div>
      <label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-1.5">{label}</label>
      <div className="relative">
        <div className="absolute left-3.5 top-1/2 -translate-y-1/2">
          <Icon className="w-4 h-4 text-gray-400" />
        </div>
        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          className="w-full bg-white/80 backdrop-blur-sm border border-gray-200 rounded-xl pl-10 pr-10 py-2.5 text-sm font-medium outline-none focus:ring-2 focus:ring-purple-400/40 focus:border-purple-400 shadow-inner transition-all disabled:bg-gray-100/50 disabled:cursor-not-allowed disabled:text-gray-400"
        />
        {rightIcon && (
          <button type="button" onClick={onRightClick}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
            {rightIcon}
          </button>
        )}
      </div>
      {hint && <p className="text-xs text-gray-400 mt-1 font-medium">{hint}</p>}
    </div>
  )
}

function PasswordStrength({ password }) {
  if (!password) return null
  const checks = [
    { label: 'At least 6 characters', pass: password.length >= 6 },
    { label: 'Has a number',           pass: /\d/.test(password) },
    { label: 'Has uppercase letter',   pass: /[A-Z]/.test(password) },
  ]
  const score   = checks.filter(c => c.pass).length
  const colors  = ['#ef4444', '#f97316', '#22c55e']
  const labels  = ['Weak', 'Fair', 'Strong']

  return (
    <div className="mt-2 space-y-1.5">
      <div className="flex gap-1.5">
        {[0, 1, 2].map(i => (
          <div key={i} className="flex-1 h-1.5 rounded-full transition-all duration-300"
            style={{ background: i < score ? colors[score - 1] : '#f3f4f6' }} />
        ))}
      </div>
      <p className="text-xs font-bold" style={{ color: colors[score - 1] || '#9ca3af' }}>
        {score === 0 ? 'Enter password' : labels[score - 1]}
      </p>
      <div className="space-y-1">
        {checks.map(c => (
          <div key={c.label} className="flex items-center gap-1.5">
            {c.pass
              ? <CheckCircle className="w-3 h-3 text-green-500 flex-shrink-0" />
              : <AlertCircle className="w-3 h-3 text-gray-300 flex-shrink-0" />}
            <span className={`text-xs font-medium ${c.pass ? 'text-green-600' : 'text-gray-400'}`}>{c.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function Profile() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [form,       setForm]       = useState({ name: '', currentPassword: '', newPassword: '' })
  const [saving,     setSaving]     = useState(false)
  const [showCurr,   setShowCurr]   = useState(false)
  const [showNew,    setShowNew]    = useState(false)
  const [activeTab,  setActiveTab]  = useState('profile')

  useEffect(() => { setForm(f => ({ ...f, name: user?.name || '' })) }, [user])

  const handleSave = async (e) => {
    e.preventDefault()
    if (activeTab === 'password') {
      if (!form.currentPassword) return toast.error('Enter current password.')
      if (!form.newPassword)     return toast.error('Enter new password.')
      if (form.newPassword.length < 6) return toast.error('New password min 6 chars.')
    }
    setSaving(true)
    try {
      const fd = new FormData()
      if (form.name)            fd.append('name', form.name)
      if (form.currentPassword) fd.append('currentPassword', form.currentPassword)
      if (form.newPassword)     fd.append('newPassword', form.newPassword)
      await authAPI.updateProfile(fd)
      toast.success('Profile updated! ✅')
      setForm(f => ({ ...f, currentPassword: '', newPassword: '' }))
    } catch (err) { toast.error(err.response?.data?.message || 'Update failed.') }
    finally { setSaving(false) }
  }

  const handleLogout = () => { logout(); navigate('/login') }

  const initials  = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  const joinYear  = user?.created_at ? new Date(user.created_at).getFullYear() : '2024'
  const joinMonth = user?.created_at ? new Date(user.created_at).toLocaleString('default', { month: 'long' }) : 'January'

  const TABS = [
    { key: 'profile',  label: 'Profile' },
    { key: 'password', label: 'Security' },
  ]

  const STATS = [
    { icon: '📅', label: 'Member since', value: `${joinMonth} ${joinYear}` },
    { icon: '✅', label: 'Status',        value: 'Active' },
    { icon: '🔒', label: 'Auth',          value: 'JWT Secured' },
  ]

  return (
    <div className="max-w-2xl mx-auto space-y-5 animate-fade-in pb-20 sm:pb-0">

      {/* ── 3D Glass Header ── */}
      <div className="relative overflow-hidden rounded-2xl bg-white/60 backdrop-blur-xl border border-white/60 shadow-2xl shadow-violet-500/10 p-6 sm:p-8 transition-all duration-300 hover:shadow-violet-500/20 hover:-translate-y-1 [perspective:800px]">
        <div className="absolute top-0 right-0 w-36 h-36 bg-gradient-to-bl from-violet-300/30 to-purple-300/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-pink-200/20 to-transparent rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />
        <div className="relative">
          <h1 className="text-3xl sm:text-4xl font-extrabold bg-gradient-to-r from-gray-900 via-gray-800 to-gray-700 bg-clip-text text-transparent drop-shadow-sm flex items-center gap-2">
            Profile <span className="text-2xl">⚙️</span>
          </h1>
          <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
            <Sparkles className="w-4 h-4 text-violet-500 drop-shadow" />
            Manage your account settings
          </p>
        </div>
      </div>

      {/* ── 3D Avatar Hero Card ── */}
      <div className="relative bg-white/70 backdrop-blur-xl border border-white/80 rounded-2xl overflow-hidden shadow-2xl shadow-violet-500/10 transition-all hover:-translate-y-0.5 [perspective:600px]">
        {/* Gradient banner */}
        <div className="h-24 w-full relative"
          style={{ background: 'linear-gradient(135deg, #ede9fe 0%, #fce7f3 50%, #ede9fe 100%)' }}>
          <div className="absolute inset-0 opacity-30"
            style={{ background: 'radial-gradient(circle at 30% 50%, #8b5cf6, transparent 60%), radial-gradient(circle at 70% 50%, #ec4899, transparent 60%)' }} />
          <div className="absolute top-3 right-3">
            <span className="flex items-center gap-1.5 text-[10px] font-black px-2.5 py-1 rounded-full bg-white/80 text-purple-700 backdrop-blur-sm shadow-sm">
              <Sparkles className="w-3 h-3 text-amber-400" /> LifeBoard Pro
            </span>
          </div>
        </div>

        <div className="px-6 pb-6 relative">
          {/* Avatar */}
          <div className="flex items-end justify-between -mt-10 mb-4">
            <div className="relative">
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-white font-black text-2xl border-4 border-white shadow-2xl shadow-purple-300/40"
                style={{ background: 'linear-gradient(135deg, #a78bfa, #8b5cf6)' }}>
                {initials}
              </div>
              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-400 rounded-full border-2 border-white shadow-md" />
            </div>
            <button onClick={handleLogout}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border border-red-200 bg-white/60 backdrop-blur-sm text-red-500 hover:bg-red-50 transition-all text-xs font-bold ${btn3D} shadow-red-200/60 hover:shadow-red-300/60`}>
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>

          <div>
            <h2 className="text-xl font-black text-gray-900 drop-shadow-sm">{user?.name}</h2>
            <p className="text-sm text-gray-500 mt-0.5">{user?.email}</p>
            <div className="flex items-center gap-1.5 mt-2">
              <Shield className="w-3.5 h-3.5 text-purple-500" />
              <span className="text-xs font-bold text-purple-600">Account secured with JWT authentication</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── 3D Stats Row ── */}
      <div className="grid grid-cols-3 gap-3">
        {STATS.map((s, i) => (
          <div key={i}
            className="bg-white/70 backdrop-blur-md border border-white/80 rounded-2xl p-4 text-center transition-all duration-300 hover:-translate-y-2 shadow-xl shadow-violet-500/5 hover:shadow-2xl hover:shadow-violet-500/10 [perspective:400px] hover:[transform:rotateX(2deg)] cursor-default"
          >
            <div className="text-2xl mb-2 drop-shadow-sm">{s.icon}</div>
            <p className="text-xs font-black text-gray-900 leading-tight">{s.value}</p>
            <p className="text-[10px] text-gray-400 font-semibold mt-0.5 uppercase tracking-wide">{s.label}</p>
          </div>
        ))}
      </div>

      {/* ── 3D Tabs & Form Card ── */}
      <div className="bg-white/70 backdrop-blur-xl border border-white/80 rounded-2xl overflow-hidden shadow-2xl shadow-violet-500/10 transition-all hover:-translate-y-0.5 [perspective:600px]">
        {/* Tab Headers */}
        <div className="flex border-b border-white/60" style={{ background: 'linear-gradient(135deg, #f5f3ff, #fdf2f8)' }}>
          {TABS.map(tab => (
            <button key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className="flex-1 py-3.5 text-sm font-black transition-all relative"
              style={{ color: activeTab === tab.key ? '#8b5cf6' : '#9ca3af' }}>
              {tab.label}
              {activeTab === tab.key && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full shadow-sm"
                  style={{ background: 'linear-gradient(90deg, #a78bfa, #8b5cf6)' }} />
              )}
            </button>
          ))}
        </div>

        {/* Form Content */}
        <form onSubmit={handleSave} className="p-6 space-y-4">
          {activeTab === 'profile' ? (
            <>
              <InputField
                label="Full Name"
                icon={User}
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="Your full name"
              />
              <InputField
                label="Email Address"
                icon={Mail}
                type="email"
                value={user?.email || ''}
                onChange={() => {}}
                disabled
                hint="Email cannot be changed for security reasons"
              />
              {form.name && form.name !== user?.name && (
                <div className="rounded-2xl p-3 flex items-center gap-3 border backdrop-blur-sm"
                  style={{ background: '#f5f3ff', borderColor: '#ede9fe' }}>
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-black text-sm flex-shrink-0 shadow-md"
                    style={{ background: 'linear-gradient(135deg, #a78bfa, #8b5cf6)' }}>
                    {form.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                  </div>
                  <div>
                    <p className="text-sm font-black text-purple-700">{form.name}</p>
                    <p className="text-xs text-purple-400 font-medium">New display name preview</p>
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="rounded-2xl p-4 border flex items-start gap-3 backdrop-blur-sm"
                style={{ background: '#fef3c7', borderColor: '#fde68a' }}>
                <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-black text-amber-800">Changing your password</p>
                  <p className="text-xs text-amber-700 mt-0.5">You'll remain logged in after changing your password.</p>
                </div>
              </div>

              <InputField
                label="Current Password"
                icon={Lock}
                type={showCurr ? 'text' : 'password'}
                value={form.currentPassword}
                onChange={e => setForm({ ...form, currentPassword: e.target.value })}
                placeholder="Enter your current password"
                rightIcon={showCurr ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                onRightClick={() => setShowCurr(v => !v)}
              />

              <div>
                <label className="block text-xs font-black text-gray-500 uppercase tracking-wider mb-1.5">New Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type={showNew ? 'text' : 'password'}
                    value={form.newPassword}
                    onChange={e => setForm({ ...form, newPassword: e.target.value })}
                    placeholder="Min 6 characters"
                    className="w-full bg-white/80 backdrop-blur-sm border border-gray-200 rounded-xl pl-10 pr-10 py-2.5 text-sm font-medium outline-none focus:ring-2 focus:ring-purple-400/40 focus:border-purple-400 shadow-inner transition-all"
                  />
                  <button type="button" onClick={() => setShowNew(v => !v)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                    {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <PasswordStrength password={form.newPassword} />
              </div>
            </>
          )}

          {/* 3D Save Button */}
          <button type="submit" disabled={saving}
            className={`w-full py-3 rounded-xl text-white font-black text-sm flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-60 mt-2 bg-gradient-to-b from-purple-400 to-violet-600 ${btn3D} shadow-violet-600/40 hover:shadow-violet-600/50`}
          >
            {saving
              ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving...</>
              : <><Save className="w-4 h-4" /> {activeTab === 'profile' ? 'Save Profile' : 'Update Password'}</>}
          </button>
        </form>
      </div>
    </div>
  )
}