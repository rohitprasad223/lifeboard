import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authAPI } from '../../api'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'
import { Zap, Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react'

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handle = async (e) => {
    e.preventDefault()
    if (!form.email || !form.password) return toast.error('Fill all fields.')
    setLoading(true)
    try {
      const { data } = await authAPI.login(form)
      login(data.user, data.token)
      toast.success(`Welcome back, ${data.user.name}! 🎉`)
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed.')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen auth-bg flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">

        {/* Left brand */}
        <div className="hidden lg:flex flex-col gap-7 animate-slide-left">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-2xl gradient-purple flex items-center justify-center animate-glow">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-extrabold text-gray-900">LifeBoard</span>
            </div>
            <h2 className="text-4xl font-extrabold text-gray-900 leading-tight mb-3">
              Your personal<br /><span className="gradient-text">life operating system</span>
            </h2>
            <p className="text-gray-500 leading-relaxed">Track expenses, habits, tasks, goals, mood, and learning — all in one beautiful place.</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {['📊 Expense Tracker','🔥 Habit Streaks','🎯 Goal Meters','😊 Mood Tracker'].map((f, i) => (
              <div key={i} className="bg-white rounded-2xl px-4 py-3 border border-gray-100 text-sm font-semibold text-gray-700 hover-lift animate-fade-up"
                style={{ animationDelay: `${i * 0.08}s` }}>{f}</div>
            ))}
          </div>
          {/* Mini progress preview */}
          <div className="bg-white rounded-2xl p-5 border border-gray-100 hover-lift">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Live preview</p>
            {[['Habits','#f59e0b',78],['Goals','#6366f1',54],['Learning','#14b8a6',90]].map(([l,c,p]) => (
              <div key={l} className="mb-3">
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>{l}</span><span className="font-bold" style={{color:c}}>{p}%</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full rounded-full progress-fill" style={{width:`${p}%`,background:c}} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right form */}
        <div className="animate-scale-in">
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="w-11 h-11 rounded-2xl gradient-purple flex items-center justify-center animate-glow">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="text-2xl font-extrabold text-gray-900">LifeBoard</span>
          </div>
          <div className="bg-white rounded-3xl border border-gray-100 p-6 md:p-8" style={{boxShadow:'0 20px 60px rgba(99,102,241,0.12)'}}>
            <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Welcome back 👋</h1>
            <p className="text-sm text-gray-500 mb-7">Sign in to your Life Dashboard</p>
            <form onSubmit={handle} className="space-y-4">
              <div>
                <label className="label">Email address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input type="email" className="input pl-10" placeholder="you@example.com"
                    value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="label">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input type={show ? 'text' : 'password'} className="input pl-10 pr-10" placeholder="••••••••"
                    value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
                  <button type="button" onClick={() => setShow(!show)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <button type="submit" className="btn-primary w-full py-3 text-base flex items-center justify-center gap-2 group mt-2" disabled={loading}>
                {loading
                  ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Signing in...</>
                  : <><span>Sign in</span><ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></>}
              </button>
            </form>
            <div className="flex items-center gap-3 my-5">
              <div className="flex-1 h-px bg-gray-100" /><span className="text-xs text-gray-400">or</span><div className="flex-1 h-px bg-gray-100" />
            </div>
            <p className="text-center text-sm text-gray-500">
              New to LifeBoard?{' '}
              <Link to="/register" className="text-primary-600 font-bold hover:underline">Create free account →</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
