import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { dashboardAPI, expenseAPI } from '../../api'
import { formatCurrency } from '../../utils/helpers'
import { useAuth } from '../../context/AuthContext'
import Loader from '../../components/common/Loader'
import {
  CreditCard, Flame, CheckSquare, Smile, BookOpen,
  TrendingUp, ArrowUpRight, Zap, Star, Sparkles, Activity, BarChart3, Target
} from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts'

/* ── 3D push button class (identical to all other pages) ── */
const btn3D = "relative select-none active:translate-y-[2px] active:shadow-none transition-all duration-100 ease-out shadow-[0_5px_0_0_rgba(0,0,0,0.15)] hover:shadow-[0_4px_0_0_rgba(0,0,0,0.15)] active:shadow-[0_0px_0_0_rgba(0,0,0,0)]"

/* ═══════════════════════════════════════
   SPEED METER — Arc style radial gauge
   (already had glow, kept as-is)
═══════════════════════════════════════ */
function SpeedMeter({ value, max, color, label, size = 120 }) {
  const r      = 46
  const circ   = 2 * Math.PI * r
  const pct    = Math.min(value / max, 1)
  const arcLen = circ * 0.75
  const filled = arcLen * pct

  const level =
    pct < 0.30 ? { text: 'Critical',  dot: '#ef4444' } :
    pct < 0.60 ? { text: 'Fair',      dot: '#f59e0b' } :
    pct < 0.85 ? { text: 'Good',      dot: '#22c55e' } :
                 { text: 'Excellent', dot: '#8b5cf6' }

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <div className="absolute inset-3 rounded-full blur-lg opacity-15 transition-all duration-700"
          style={{ background: color }} />
        <svg width={size} height={size} viewBox="0 0 110 110"
          style={{ transform: 'rotate(135deg)' }}>
          <circle cx="55" cy="55" r={r} strokeWidth="9" fill="none"
            stroke="#ede9fe" strokeLinecap="round"
            strokeDasharray={`${arcLen} ${circ - arcLen}`} />
          <circle cx="55" cy="55" r={r} strokeWidth="9" fill="none"
            stroke={color} strokeLinecap="round"
            strokeDasharray={`${filled} ${circ - filled}`}
            style={{
              transition: 'stroke-dasharray 1.5s cubic-bezier(0.4,0,0.2,1)',
              filter: `drop-shadow(0 0 4px ${color}90)`
            }} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-black leading-none" style={{ color }}>
            {Math.round(pct * 100)}
          </span>
          <span className="text-[8px] font-black uppercase tracking-widest text-gray-400 mt-0.5">score</span>
        </div>
      </div>
      <div className="flex items-center gap-1">
        {[0.25, 0.5, 0.75, 1].map((mark, i) => (
          <div key={i} className="w-1.5 h-1.5 rounded-full transition-all duration-500"
            style={{ background: pct >= mark ? color : '#e5e7eb', transform: pct >= mark ? 'scale(1.3)' : 'scale(1)' }} />
        ))}
      </div>
      <div className="text-center">
        <p className="text-xs font-black text-gray-700 leading-tight">{label}</p>
        <p className="text-[9px] font-bold uppercase tracking-wider mt-0.5" style={{ color: level.dot }}>
          {level.text}
        </p>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════
   STAT CARD — now 3D glass card
═══════════════════════════════════════ */
function StatCard({ icon: Icon, label, value, sub, g1, g2, shadow, to, delay }) {
  const [hov, setHov] = useState(false)
  return (
    <Link to={to}
      className="group relative bg-white/70 backdrop-blur-xl border border-white/80 rounded-2xl p-5 cursor-pointer overflow-hidden block transition-all duration-300 hover:-translate-y-2"
      style={{
        animationDelay: delay,
        boxShadow: hov
          ? `0 20px 40px -10px ${shadow}40, 0 4px 12px rgba(0,0,0,0.05)`
          : '0 4px 12px rgba(0,0,0,0.03)',
        transform: hov ? 'translateY(-6px) rotateX(2deg)' : 'translateY(0) rotateX(0deg)',
        perspective: '600px'
      }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}>

      {/* BG Blob */}
      <div className="absolute -top-8 -right-8 w-28 h-28 rounded-full transition-all duration-500"
        style={{
          background: `radial-gradient(circle, ${g2}20, transparent 70%)`,
          transform: hov ? 'scale(1.4)' : 'scale(1)'
        }} />

      {/* Icon */}
      <div className="relative w-12 h-12 rounded-2xl flex items-center justify-center mb-4 transition-all duration-300"
        style={{
          background: `linear-gradient(135deg, ${g1}, ${g2})`,
          boxShadow: hov ? `0 8px 20px ${shadow}55` : `0 4px 12px ${shadow}35`,
          transform: hov ? 'scale(1.1) rotate(3deg)' : 'scale(1) rotate(0deg)'
        }}>
        <Icon className="w-6 h-6 text-white drop-shadow" />
      </div>

      <p className="relative text-2xl font-black text-gray-900 mb-1 leading-none">{value}</p>
      <p className="relative text-sm font-semibold text-gray-500 mb-3">{label}</p>

      <div className="relative flex items-center justify-between">
        <span className="text-xs text-gray-400 font-medium">{sub}</span>
        <div className="w-7 h-7 rounded-xl flex items-center justify-center transition-all duration-300"
          style={{
            background: `linear-gradient(135deg, ${g1}, ${g2})`,
            transform: hov ? 'scale(1.15) rotate(-3deg)' : 'scale(1) rotate(0deg)'
          }}>
          <ArrowUpRight className="w-3.5 h-3.5 text-white" />
        </div>
      </div>
    </Link>
  )
}

/* ═══════════════════════════════════════
   CHART TOOLTIP
═══════════════════════════════════════ */
const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-2xl border border-white/80 px-4 py-3">
      <p className="text-xs font-bold text-gray-400 mb-1">{label}</p>
      <p className="text-base font-black" style={{ color: '#8b5cf6' }}>{formatCurrency(payload[0].value)}</p>
    </div>
  )
}

/* ═══════════════════════════════════════
   QUICK ACTION BUTTON — now a 3D push button
═══════════════════════════════════════ */
function QuickBtn({ label, Icon, to, g1, g2 }) {
  return (
    <Link to={to}
      className={`group flex items-center gap-3 bg-white/80 backdrop-blur-sm rounded-2xl px-4 py-3.5 border border-white/80 transition-all duration-200 ${btn3D}`}
      style={{
        boxShadow: `0 5px 0 0 rgba(0,0,0,0.08)`,
        background: `linear-gradient(135deg, ${g1}10, ${g2}10)`,
      }}
      onMouseEnter={e => {
        e.currentTarget.style.boxShadow = `0 4px 0 0 rgba(0,0,0,0.08), 0 15px 30px -8px ${g2}40`
        e.currentTarget.style.background = `linear-gradient(135deg, ${g1}20, ${g2}20)`
      }}
      onMouseLeave={e => {
        e.currentTarget.style.boxShadow = `0 5px 0 0 rgba(0,0,0,0.08)`
        e.currentTarget.style.background = `linear-gradient(135deg, ${g1}10, ${g2}10)`
      }}>
      <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform duration-200 group-hover:scale-110"
        style={{ background: `linear-gradient(135deg, ${g1}, ${g2})`, boxShadow: `0 4px 12px ${g2}40` }}>
        <Icon className="w-4 h-4 text-white drop-shadow" />
      </div>
      <span className="text-sm font-bold text-gray-700">{label}</span>
      <ArrowUpRight className="w-3.5 h-3.5 text-gray-400 ml-auto" />
    </Link>
  )
}

/* ═══════════════════════════════════════
   MAIN DASHBOARD — now 3D glass layout
═══════════════════════════════════════ */
export default function Dashboard() {
  const { user }  = useAuth()
  const [summary, setSummary] = useState(null)
  const [monthly, setMonthly] = useState([])
  const [catData, setCatData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      dashboardAPI.getSummary(),
      expenseAPI.getMonthly(),
      expenseAPI.getCategory()
    ]).then(([s, m, c]) => {
      setSummary(s.data)
      setMonthly(m.data.map(r => ({ month: r.month.slice(5), amount: parseFloat(r.total) })))
      setCatData(c.data.map(r => ({ name: r.category, value: parseFloat(r.total) })))
    }).finally(() => setLoading(false))
  }, [])

  const hr = new Date().getHours()
  const greeting = hr < 12 ? ' Good morning' : hr < 17 ? ' Good afternoon' : ' Good evening'

  const STATS = [
    { icon: CreditCard,  label: 'Monthly Expenses', value: loading ? '—' : formatCurrency(summary?.monthly_expenses || 0), sub: 'This month',        to: '/expenses', delay: '0.05s', g1: '#a78bfa', g2: '#8b5cf6', shadow: '#8b5cf6' },
    { icon: Flame,       label: 'Habits Today',     value: loading ? '—' : `${summary?.habits_today || 0} done`,           sub: 'Keep the streak 🔥', to: '/habits',   delay: '0.10s', g1: '#fcd34d', g2: '#f59e0b', shadow: '#f59e0b' },
    { icon: CheckSquare, label: 'Pending Tasks',    value: loading ? '—' : (summary?.pending_tasks || 0),                  sub: 'Need attention',    to: '/tasks',    delay: '0.15s', g1: '#93c5fd', g2: '#3b82f6', shadow: '#3b82f6' },
    { icon: Smile,       label: 'Mood Score',       value: loading ? '—' : `${summary?.mood_avg || 0}/5`,                  sub: '7-day average',     to: '/mood',     delay: '0.20s', g1: '#6ee7b7', g2: '#22c55e', shadow: '#22c55e' },
    { icon: BookOpen,    label: 'Learning Hours',   value: loading ? '—' : `${summary?.learning_hours || 0}h`,             sub: 'This month',        to: '/learning', delay: '0.25s', g1: '#5eead4', g2: '#14b8a6', shadow: '#14b8a6' },
  ]

  const PIE_COLORS = ['#8b5cf6','#ec4899','#f59e0b','#3b82f6','#22c55e','#14b8a6','#f43f5e','#6366f1']

  const METERS = [
    { label: 'Expense Control', color: '#8b5cf6', value: summary?.monthly_expenses ? Math.max(100 - summary.monthly_expenses / 500, 0)          : 80  },
    { label: 'Habit Streak',    color: '#f59e0b', value: (summary?.habits_today || 0) * 20                                                        },
    { label: 'Task Clarity',    color: '#3b82f6', value: summary?.pending_tasks != null ? Math.max(100 - summary.pending_tasks * 10, 0) : 100     },
    { label: 'Mood Health',     color: '#22c55e', value: ((summary?.mood_avg || 0) / 5) * 100                                                     },
    { label: 'Learning Score',  color: '#14b8a6', value: Math.min((summary?.learning_hours || 0) * 5, 100)                                        },
  ]

  const QUICK = [
    { label: 'Add Expense', Icon: CreditCard,  to: '/expenses', g1: '#a78bfa', g2: '#8b5cf6' },
    { label: 'Log Habit',   Icon: Flame,       to: '/habits',   g1: '#fcd34d', g2: '#f59e0b' },
    { label: 'New Task',    Icon: CheckSquare, to: '/tasks',    g1: '#93c5fd', g2: '#3b82f6' },
    { label: 'Track Mood',  Icon: Smile,       to: '/mood',     g1: '#6ee7b7', g2: '#22c55e' },
  ]

  return (
    <div className="space-y-5 md:space-y-6 pb-20 sm:pb-0">

      {/* ── 3D Glass Header ── */}
      <div className="relative overflow-hidden rounded-2xl bg-white/60 backdrop-blur-xl border border-white/60 shadow-2xl shadow-violet-500/10 p-6 sm:p-8 transition-all duration-300 hover:shadow-violet-500/20 hover:-translate-y-1 [perspective:800px]">
        <div className="absolute top-0 right-0 w-36 h-36 bg-gradient-to-bl from-violet-300/30 to-purple-300/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-pink-200/20 to-transparent rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold bg-gradient-to-r from-gray-900 via-gray-800 to-gray-700 bg-clip-text text-transparent drop-shadow-sm">
              {greeting},{' '}
              <span className="bg-gradient-to-r from-violet-600 to-pink-500 bg-clip-text text-transparent">
                {user?.name?.split(' ')[0]}!
              </span>
            </h1>
            <p className="text-sm text-gray-500 mt-1 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-violet-500 drop-shadow" />
              Your life snapshot — powered by real data
            </p>
          </div>
        </div>
      </div>

      {/* ── 3D Stat Cards ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4">
        {STATS.map((s, i) => <StatCard key={i} {...s} />)}
      </div>

      {/* ── 3D Charts Row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-5">

        {/* Area Chart Card */}
      <div className="lg:col-span-2 bg-gradient-to-br from-white via-red-50 to-red-100 border border-red-200/60 rounded-2xl p-5 md:p-6 shadow-2xl shadow-red-500/10 backdrop-blur-xl transition-all hover:-translate-y-0.5">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-black text-gray-900">Expense Trend</h2>
              <p className="text-xs text-gray-400 font-medium mt-0.5">Last 6 months</p>
            </div>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #a78bfa, #8b5cf6)', boxShadow: '0 4px 12px rgba(139,92,246,0.5)' }}>
              <TrendingUp className="w-5 h-5 text-white drop-shadow" />
            </div>
          </div>
          {loading ? <Loader /> : monthly.length > 0 ? (
            <ResponsiveContainer width="100%" height={210}>
              <AreaChart data={monthly} margin={{ top: 4, right: 4, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#8b5cf6" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f5f3ff" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9ca3af', fontWeight: 600 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#9ca3af', fontWeight: 600 }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="amount" stroke="#8b5cf6" strokeWidth={3}
                  fill="url(#areaGrad)"
                  dot={{ fill: '#8b5cf6', r: 5, stroke: '#fff', strokeWidth: 2.5 }}
                  activeDot={{ r: 7, fill: '#8b5cf6', stroke: '#fff', strokeWidth: 3 }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[210px] flex flex-col items-center justify-center gap-3">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #ede9fe, #f3e8ff)' }}>
                <BarChart3 className="w-8 h-8 text-purple-400" />
              </div>
              <p className="text-sm font-bold text-gray-500">No expense data yet</p>
              <p className="text-xs text-gray-400">Add expenses to see the trend</p>
            </div>
          )}
        </div>

        {/* Pie Chart Card */}
        <div className="bg-white/70 backdrop-blur-xl border border-white/80 rounded-2xl p-5 md:p-6 shadow-2xl shadow-violet-500/5 transition-all hover:-translate-y-0.5 [perspective:600px]">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-black text-gray-900">By Category</h2>
              <p className="text-xs text-gray-400 font-medium mt-0.5">This month</p>
            </div>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #f9a8d4, #ec4899)', boxShadow: '0 4px 12px rgba(236,72,153,0.5)' }}>
              <Zap className="w-5 h-5 text-white drop-shadow" />
            </div>
          </div>
          {catData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={catData} dataKey="value" cx="50%" cy="50%"
                    outerRadius={68} innerRadius={38} paddingAngle={4} strokeWidth={0}>
                    {catData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={v => [formatCurrency(v), 'Amount']}
                    contentStyle={{ borderRadius: 16, border: '1px solid #ede9fe', fontSize: 12, fontWeight: 700, backdropFilter: 'blur(8px)', background: 'rgba(255,255,255,0.7)' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-3">
                {catData.slice(0, 4).map((d, i) => (
                  <div key={d.name} className="flex items-center gap-2.5">
                    <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                    <span className="text-xs text-gray-500 flex-1 truncate font-semibold">{d.name}</span>
                    <span className="text-xs font-black text-gray-800">{formatCurrency(d.value)}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-[200px] flex flex-col items-center justify-center gap-3">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #fce7f3, #f3e8ff)' }}>
                <Target className="w-8 h-8 text-pink-400" />
              </div>
              <p className="text-sm font-bold text-gray-500">No data yet</p>
            </div>
          )}
        </div>
      </div>

      {/* ── 3D Life Performance Meters ── */}
      <div className="bg-white/70 backdrop-blur-xl border border-white/80 rounded-2xl p-5 md:p-6 shadow-2xl shadow-violet-500/5 transition-all hover:-translate-y-0.5 [perspective:600px]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #fcd34d, #f59e0b)', boxShadow: '0 4px 12px rgba(245,158,11,0.5)' }}>
              <Star className="w-5 h-5 text-white drop-shadow" />
            </div>
            <div>
              <h2 className="text-base font-black text-gray-900">Life Performance Meters</h2>
              <p className="text-xs text-gray-400 font-medium">Real-time scores based on your activity</p>
            </div>
          </div>
          <span className="text-xs font-bold px-3 py-1.5 rounded-full self-start sm:self-auto bg-white/50 backdrop-blur-sm border border-white/80 text-violet-600 shadow-sm">
            ✨ Live data
          </span>
        </div>

        {loading ? <Loader /> : (
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-4 md:gap-8">
            {METERS.map((m, i) => (
              <SpeedMeter key={i} value={m.value} max={100} color={m.color} label={m.label} />
            ))}
          </div>
        )}

        <div className="flex items-center justify-center gap-4 md:gap-8 mt-6 pt-5 border-t border-white/40 flex-wrap">
          {[
            { label: 'Critical',  color: '#ef4444', range: '0–30'   },
            { label: 'Fair',      color: '#f59e0b', range: '31–60'  },
            { label: 'Good',      color: '#22c55e', range: '61–85'  },
            { label: 'Excellent', color: '#8b5cf6', range: '86–100' },
          ].map(r => (
            <div key={r.label} className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: r.color }} />
              <span className="text-xs font-semibold text-gray-500">{r.label}</span>
              <span className="text-[10px] text-gray-300">({r.range})</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── 3D Quick Actions ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {QUICK.map((q, i) => <QuickBtn key={i} {...q} />)}
      </div>

    </div>
  )
}