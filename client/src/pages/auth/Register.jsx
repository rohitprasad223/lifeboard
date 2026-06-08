import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authAPI } from '../../api'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'
import { Zap, User, Mail, Lock, Eye, EyeOff, ArrowRight, Check } from 'lucide-react'

export default function Register() {
  const [form, setForm] = useState({ name:'', email:'', password:'' })
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const strength = form.password.length === 0 ? 0 : form.password.length < 4 ? 1 : form.password.length < 7 ? 2 : 3
  const strengthInfo = [null,{label:'Weak',color:'#ef4444'},{label:'Fair',color:'#f59e0b'},{label:'Strong',color:'#22c55e'}][strength]

  const handle = async (e) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.password) return toast.error('All fields required.')
    if (form.password.length < 6) return toast.error('Password min 6 characters.')
    setLoading(true)
    try {
      const { data } = await authAPI.register(form)
      login(data.user, data.token)
      toast.success('Account created! Welcome 🎉')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed.')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen auth-bg flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">

        {/* Form */}
        <div className="animate-scale-in order-2 lg:order-1">
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="w-11 h-11 rounded-2xl gradient-purple flex items-center justify-center animate-glow">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="text-2xl font-extrabold text-gray-900">LifeBoard</span>
          </div>
          <div className="bg-white rounded-3xl border border-gray-100 p-6 md:p-8" style={{boxShadow:'0 20px 60px rgba(99,102,241,0.12)'}}>
            <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Create account</h1>
            <p className="text-sm text-gray-500 mb-7">Free forever. No credit card needed.</p>
            <form onSubmit={handle} className="space-y-4">
              <div>
                <label className="label">Full name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input className="input pl-10" placeholder="John Doe"
                    value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
                </div>
              </div>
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
                  <input type={show ? 'text' : 'password'} className="input pl-10 pr-10" placeholder="Min 6 characters"
                    value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
                  <button type="button" onClick={() => setShow(!show)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {form.password && (
                  <div className="mt-2 animate-fade-in">
                    <div className="flex gap-1 mb-1">
                      {[1,2,3].map(i => (
                        <div key={i} className="flex-1 h-1.5 rounded-full transition-all duration-300"
                          style={{background: i <= strength ? strengthInfo.color : '#f1f5f9'}} />
                      ))}
                    </div>
                    <p className="text-xs font-semibold" style={{color: strengthInfo.color}}>{strengthInfo.label}</p>
                  </div>
                )}
              </div>
              <button type="submit" className="btn-primary w-full py-3 text-base flex items-center justify-center gap-2 group mt-2" disabled={loading}>
                {loading
                  ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Creating...</>
                  : <><span>Create account</span><ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></>}
              </button>
            </form>
            <div className="flex items-center gap-3 my-5">
              <div className="flex-1 h-px bg-gray-100" /><span className="text-xs text-gray-400">or</span><div className="flex-1 h-px bg-gray-100" />
            </div>
            <p className="text-center text-sm text-gray-500">
              Already have an account?{' '}
              <Link to="/login" className="text-primary-600 font-bold hover:underline">Sign in →</Link>
            </p>
          </div>
        </div>

        {/* Right info */}
        <div className="hidden lg:flex flex-col gap-6 order-1 lg:order-2 animate-slide-left">
          <div>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-12 h-12 rounded-2xl gradient-purple flex items-center justify-center animate-glow">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-extrabold text-gray-900">LifeBoard</span>
            </div>
            <h2 className="text-4xl font-extrabold text-gray-900 leading-tight mb-3">
              Everything you need<br /><span className="gradient-text">in one place</span>
            </h2>
          </div>
          <div className="space-y-3">
            {[['📊','Expense tracking with charts'],['🔥','Habit streaks & calendar'],['🎯','Goal progress speed meters'],['😊','Mood & learning analytics']].map(([icon, text], i) => (
              <div key={i} className="flex items-center gap-3 bg-white rounded-2xl px-4 py-3.5 border border-gray-100 hover-lift animate-fade-up" style={{animationDelay:`${i*0.08}s`}}>
                <div className="w-9 h-9 rounded-xl bg-primary-50 flex items-center justify-center text-lg flex-shrink-0">{icon}</div>
                <span className="text-sm font-semibold text-gray-700 flex-1">{text}</span>
                <Check className="w-4 h-4 text-primary-500 flex-shrink-0" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
