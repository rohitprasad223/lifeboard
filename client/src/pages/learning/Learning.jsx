import { useEffect, useState } from 'react'
import { learningAPI } from '../../api'
import { formatDate } from '../../utils/helpers'
import toast from 'react-hot-toast'
import Modal from '../../components/common/Modal'
import Loader from '../../components/common/Loader'
import EmptyState from '../../components/common/EmptyState'
import {
  Plus, Trash2, Pencil, BookOpen, Clock, TrendingUp,
  AlertTriangle, Award, BarChart2, Target, Sparkles
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Cell
} from 'recharts'

const TOPIC_COLORS = ['#8b5cf6','#ec4899','#f59e0b','#22c55e','#3b82f6','#14b8a6','#f43f5e','#6366f1']

/* ── 3D button class (identical to other pages) ── */
const btn3D = "relative select-none active:translate-y-[2px] active:shadow-none transition-all duration-100 ease-out shadow-[0_5px_0_0_rgba(0,0,0,0.15)] hover:shadow-[0_4px_0_0_rgba(0,0,0,0.15)] active:shadow-[0_0px_0_0_rgba(0,0,0,0)]"

/* ── Skill Progress Meter ──────────────────────────── */
function SkillMeter({ progress, color, size = 80 }) {
  const r    = 32
  const circ = 2 * Math.PI * r
  const fill = circ - (progress / 100) * circ
  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 80 80" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx="40" cy="40" r={r} strokeWidth="7" fill="none" stroke="#f3f4f6" />
        <circle cx="40" cy="40" r={r} strokeWidth="7" fill="none"
          stroke={color} strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={fill}
          style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)', filter: `drop-shadow(0 0 4px ${color}80)` }} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xs font-black" style={{ color }}>{progress}%</span>
      </div>
    </div>
  )
}

/* ── Delete Confirm ────────────────────────────────── */
function DeleteConfirm({ open, onClose, onConfirm, topic }) {
  return (
    <Modal open={open} onClose={onClose} title="Delete Session">
      <div className="text-center py-2">
        <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
          style={{ background: 'linear-gradient(135deg, #fee2e2, #fecaca)' }}>
          <AlertTriangle className="w-7 h-7 text-red-500" />
        </div>
        <h3 className="text-base font-black text-gray-900 mb-2">Delete this session?</h3>
        <p className="text-sm text-gray-500 mb-5">
          This learning session for <span className="font-bold text-gray-700">"{topic}"</span> will be permanently removed.
        </p>
        <div className="flex gap-3">
          <button onClick={onClose}
            className={`flex-1 py-2.5 bg-gray-100 border border-gray-200 rounded-xl text-gray-700 font-semibold hover:bg-gray-200 transition-colors ${btn3D}`}>
            Cancel
          </button>
          <button onClick={onConfirm}
            className={`flex-1 py-2.5 bg-gradient-to-b from-red-400 to-red-600 text-white rounded-xl font-bold text-sm ${btn3D} shadow-red-600/40`}>
            Yes, Delete
          </button>
        </div>
      </div>
    </Modal>
  )
}

/* ── Bar Chart Tooltip ─────────────────────────────── */
const BarTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white/90 backdrop-blur-md rounded-xl shadow-2xl border border-white/80 px-3 py-2.5">
      <p className="text-xs font-black text-gray-700">{label}</p>
      <p className="text-sm font-black mt-0.5" style={{ color: payload[0]?.fill }}>
        {parseFloat(payload[0]?.value).toFixed(1)}h
      </p>
    </div>
  )
}

const EMPTY = { topic: '', hours: '', progress: 0, notes: '', date: new Date().toISOString().split('T')[0] }

export default function Learning() {
  const [logs,         setLogs]         = useState([])
  const [stats,        setStats]        = useState([])
  const [loading,      setLoading]      = useState(true)
  const [modal,        setModal]        = useState(false)
  const [editing,      setEditing]      = useState(null)
  const [form,         setForm]         = useState(EMPTY)
  const [saving,       setSaving]       = useState(false)
  const [deleteModal,  setDeleteModal]  = useState({ open: false, id: null, topic: '' })

  const load = () => {
    setLoading(true)
    Promise.all([learningAPI.getAll(), learningAPI.getStats()])
      .then(([l, s]) => { setLogs(l.data); setStats(s.data) })
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  const openEdit = (l) => {
    setEditing(l)
    setForm({ topic: l.topic, hours: l.hours, progress: l.progress, notes: l.notes || '', date: l.date?.split('T')[0] })
    setModal(true)
  }

  const openDelete = (l) => setDeleteModal({ open: true, id: l.id, topic: l.topic })

  const handleDelete = async () => {
    try {
      await learningAPI.remove(deleteModal.id)
      toast.success('Session deleted.')
      setDeleteModal({ open: false, id: null, topic: '' })
      load()
    } catch { toast.error('Failed.') }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.topic || !form.hours) return toast.error('Topic and hours required.')
    setSaving(true)
    try {
      if (editing) { await learningAPI.update(editing.id, form); toast.success('Session updated! 📚') }
      else         { await learningAPI.create(form);              toast.success('Session logged! 📚') }
      setModal(false); setEditing(null); setForm(EMPTY); load()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed.') }
    finally { setSaving(false) }
  }

  const totalHours  = stats.reduce((s, i) => s + parseFloat(i.total_hours || 0), 0)
  const totalTopics = stats.length
  const avgProgress = stats.length ? Math.round(stats.reduce((s, i) => s + i.progress, 0) / stats.length) : 0

  const SUMMARY = [
    { label: 'Total Hours',   value: `${totalHours.toFixed(1)}h`, icon: Clock,     g1: '#a78bfa', g2: '#8b5cf6' },
    { label: 'Topics',        value: totalTopics,                  icon: BookOpen,  g1: '#5eead4', g2: '#14b8a6' },
    { label: 'Sessions',      value: logs.length,                  icon: BarChart2, g1: '#93c5fd', g2: '#3b82f6' },
    { label: 'Avg Progress',  value: `${avgProgress}%`,            icon: TrendingUp,g1: '#fcd34d', g2: '#f59e0b' },
  ]

  return (
    <div className="space-y-5 animate-fade-in pb-20 sm:pb-0">

      {/* ── 3D Glass Header ── */}
      <div className="relative overflow-hidden rounded-2xl bg-white/60 backdrop-blur-xl border border-white/60 shadow-2xl shadow-teal-500/10 p-6 sm:p-8 transition-all duration-300 hover:shadow-teal-500/20 hover:-translate-y-1 [perspective:800px]">
        <div className="absolute top-0 right-0 w-36 h-36 bg-gradient-to-bl from-teal-300/30 to-emerald-300/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-cyan-200/20 to-transparent rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold bg-gradient-to-r from-gray-900 via-gray-800 to-gray-700 bg-clip-text text-transparent drop-shadow-sm">
              Learning Tracker
            </h1>
            <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
              <Sparkles className="w-4 h-4 text-teal-500 drop-shadow" />
              {totalHours > 0
                ? <><strong className="text-gray-600">{totalHours.toFixed(1)}h</strong> logged across <strong className="text-gray-600">{totalTopics}</strong> topics</>
                : 'Track your learning journey'}
            </p>
          </div>
          <button onClick={() => { setEditing(null); setForm(EMPTY); setModal(true) }}
            className={`group inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-b from-teal-400 to-teal-600 text-white rounded-xl font-semibold ${btn3D} shadow-teal-600/40 hover:shadow-teal-600/50`}>
            <Plus className="w-4 h-4 transition-transform group-hover:rotate-90 duration-200" />
            Log Session
          </button>
        </div>
      </div>

      {/* ── 3D Summary Cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {SUMMARY.map((s, i) => (
          <div key={i}
            className="bg-white/70 backdrop-blur-md border border-white/80 rounded-2xl p-4 shadow-xl shadow-teal-500/5 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-teal-500/10 animate-fade-up [perspective:400px] hover:[transform:rotateX(2deg)] cursor-default"
            style={{animationDelay: `${i * 0.05}s`}}
            onMouseEnter={e => e.currentTarget.style.boxShadow = `0 20px 35px -10px ${s.g2}30`}
            onMouseLeave={e => e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.03)'}>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
              style={{ background: `linear-gradient(135deg, ${s.g1}, ${s.g2})`, boxShadow: `0 4px 14px ${s.g2}50` }}>
              <s.icon className="w-5 h-5 text-white drop-shadow" />
            </div>
            <p className="text-2xl font-black text-gray-900 drop-shadow-sm">{s.value}</p>
            <p className="text-xs text-gray-400 font-semibold mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* ── 3D Charts Row ── */}
      {stats.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

          {/* Bar Chart Card */}
          <div className="lg:col-span-2 bg-white/70 backdrop-blur-xl border border-white/80 rounded-2xl p-5 md:p-6 shadow-2xl shadow-teal-500/5 transition-all hover:-translate-y-0.5 [perspective:600px]">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-base font-black text-gray-900">Hours by Topic</h2>
                <p className="text-xs text-gray-400 font-medium mt-0.5">All time breakdown</p>
              </div>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #5eead4, #14b8a6)', boxShadow: '0 4px 12px rgba(20,184,166,0.5)' }}>
                <TrendingUp className="w-5 h-5 text-white drop-shadow" />
              </div>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={stats} barSize={32} margin={{ top: 4, right: 4, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="topic" tick={{ fontSize: 11, fill: '#9ca3af', fontWeight: 600 }}
                  axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#9ca3af', fontWeight: 600 }}
                  axisLine={false} tickLine={false} />
                <Tooltip content={<BarTooltip />} cursor={{ fill: 'rgba(20,184,166,0.05)', radius: 8 }} />
                <Bar dataKey="total_hours" radius={[8, 8, 0, 0]}>
                  {stats.map((_, i) => (
                    <Cell key={i} fill={TOPIC_COLORS[i % TOPIC_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Skill Meters Card */}
          <div className="bg-white/70 backdrop-blur-xl border border-white/80 rounded-2xl p-5 shadow-2xl shadow-teal-500/5 transition-all hover:-translate-y-0.5 [perspective:600px]">
            <h2 className="text-base font-black text-gray-900 mb-4">Skill Progress</h2>
            <div className="space-y-3 overflow-y-auto max-h-[220px]">
              {stats.map((s, i) => (
                <div key={s.topic} className="flex items-center gap-3">
                  <SkillMeter progress={s.progress} color={TOPIC_COLORS[i % TOPIC_COLORS.length]} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-black text-gray-900 truncate">{s.topic}</p>
                    <p className="text-xs text-gray-400 font-semibold">{parseFloat(s.total_hours).toFixed(1)}h total</p>
                    <div className="h-1.5 bg-gray-100 rounded-full mt-1.5 overflow-hidden shadow-inner">
                      <div className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${s.progress}%`, background: TOPIC_COLORS[i % TOPIC_COLORS.length], boxShadow: `0 0 6px ${TOPIC_COLORS[i % TOPIC_COLORS.length]}60` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── 3D Topic Cards ── */}
      {stats.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {stats.map((s, i) => {
            const color = TOPIC_COLORS[i % TOPIC_COLORS.length]
            return (
              <div key={s.topic}
                className="bg-white/70 backdrop-blur-md border border-white/80 rounded-2xl p-4 shadow-lg transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl [perspective:400px] hover:[transform:rotateX(2deg)]"
                style={{ animationDelay: `${i * 0.07}s` }}
                onMouseEnter={e => e.currentTarget.style.boxShadow = `0 20px 35px -10px ${color}30`}
                onMouseLeave={e => e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.03)'}>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: color + '20', boxShadow: `0 4px 10px ${color}30` }}>
                    <BookOpen className="w-4 h-4" style={{ color }} />
                  </div>
                  <p className="text-sm font-black text-gray-800 truncate">{s.topic}</p>
                </div>
                <p className="text-2xl font-black text-gray-900 mb-1 drop-shadow-sm">
                  {parseFloat(s.total_hours).toFixed(1)}<span className="text-sm text-gray-400 font-semibold">h</span>
                </p>
                <div className="h-2 bg-gray-100 rounded-full mb-1.5 overflow-hidden shadow-inner">
                  <div className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${s.progress}%`, background: color, boxShadow: `0 0 8px ${color}60` }} />
                </div>
                <p className="text-xs font-bold" style={{ color }}>{s.progress}% progress</p>
              </div>
            )
          })}
        </div>
      )}

      {/* ── Logs Table (3D) ── */}
      {loading ? <Loader /> : logs.length === 0 ? (
        <EmptyState icon="📚" title="No sessions logged"
          subtitle="Start tracking your learning journey — every hour counts!"
          action={
            <button onClick={() => { setEditing(null); setForm(EMPTY); setModal(true) }}
              className={`px-5 py-2.5 bg-gradient-to-b from-teal-400 to-teal-600 text-white rounded-xl font-bold text-sm ${btn3D} shadow-teal-600/40`}>
              Log First Session
            </button>
          } />
      ) : (
        <div className="bg-white/70 backdrop-blur-xl border border-white/80 rounded-2xl shadow-2xl shadow-teal-500/5 overflow-hidden transition-all hover:-translate-y-0.5 [perspective:600px]">
          {/* Table Header */}
          <div className="px-5 py-4 border-b border-gray-100/80 flex items-center justify-between"
            style={{ background: 'linear-gradient(135deg, #f0fdfa, #ecfdf5)' }}>
            <h2 className="text-sm font-black text-gray-800">All Sessions</h2>
            <span className="text-xs font-bold bg-white/80 backdrop-blur-sm px-2.5 py-1 rounded-full border border-teal-100 text-teal-600 shadow-sm">
              {logs.length} sessions
            </span>
          </div>

          {/* Mobile cards – always visible edit/delete */}
          <div className="divide-y divide-gray-100/60 sm:hidden">
            {logs.map((l) => {
              const idx   = stats.findIndex(s => s.topic === l.topic)
              const color = TOPIC_COLORS[idx >= 0 ? idx % TOPIC_COLORS.length : 0]
              return (
                <div key={l.id} className="p-4 hover:bg-teal-50/20 transition-colors">
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-md"
                      style={{ background: color + '20' }}>
                      <BookOpen className="w-5 h-5" style={{ color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start">
                        <p className="text-sm font-black text-gray-900">{l.topic}</p>
                        <div className="flex gap-1.5 ml-2">
                          <button onClick={() => openEdit(l)}
                            className={`p-1.5 rounded-xl bg-gray-100 border border-gray-200 shadow-sm hover:bg-teal-50 text-gray-500 hover:text-teal-600 transition-colors ${btn3D}`}>
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => openDelete(l)}
                            className={`p-1.5 rounded-xl bg-gray-100 border border-gray-200 shadow-sm hover:bg-red-50 text-gray-500 hover:text-red-600 transition-colors ${btn3D}`}>
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 mt-1 flex-wrap">
                        <span className="flex items-center gap-1 text-xs font-bold" style={{ color }}>
                          <Clock className="w-3 h-3" />{l.hours}h
                        </span>
                        <span className="text-xs text-gray-400">{l.progress}% progress</span>
                        <span className="text-xs text-gray-400">{formatDate(l.date)}</span>
                      </div>
                      {l.notes && <p className="text-xs text-gray-400 mt-1 italic truncate">"{l.notes}"</p>}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Desktop Table – always visible edit/delete */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ background: 'linear-gradient(135deg, #f0fdfa, #ecfdf5)' }}>
                  {['Date', 'Topic', 'Hours', 'Progress', 'Notes', 'Actions'].map(h => (
                    <th key={h} className="text-left px-5 py-3.5 text-[11px] font-black text-gray-500 uppercase tracking-widest">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100/60">
                {logs.map((l) => {
                  const idx   = stats.findIndex(s => s.topic === l.topic)
                  const color = TOPIC_COLORS[idx >= 0 ? idx % TOPIC_COLORS.length : 0]
                  return (
                    <tr key={l.id} className="group hover:bg-white/60 transition-all duration-200">
                      <td className="px-5 py-4 text-sm font-semibold text-gray-500">{formatDate(l.date)}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm"
                            style={{ background: color + '20' }}>
                            <BookOpen className="w-3.5 h-3.5" style={{ color }} />
                          </div>
                          <span className="text-sm font-black text-gray-900">{l.topic}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="flex items-center gap-1.5 text-sm font-black" style={{ color }}>
                          <Clock className="w-3.5 h-3.5" />{l.hours}h
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-20 bg-gray-100 rounded-full h-2 overflow-hidden flex-shrink-0 shadow-inner">
                            <div className="h-full rounded-full transition-all duration-500"
                              style={{ width: `${l.progress}%`, background: color, boxShadow: `0 0 5px ${color}80` }} />
                          </div>
                          <span className="text-xs font-black" style={{ color }}>{l.progress}%</span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-400 max-w-[160px] truncate italic">
                        {l.notes ? `"${l.notes}"` : '—'}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1.5">
                          <button onClick={() => openEdit(l)}
                            className={`p-1.5 rounded-lg bg-gray-100 border border-gray-200 shadow-sm hover:bg-teal-50 text-gray-500 hover:text-teal-600 transition-colors ${btn3D}`}>
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => openDelete(l)}
                            className={`p-1.5 rounded-lg bg-gray-100 border border-gray-200 shadow-sm hover:bg-red-50 text-gray-500 hover:text-red-600 transition-colors ${btn3D}`}>
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Create / Edit Modal (3D buttons) ── */}
      <Modal open={modal} onClose={() => { setModal(false); setEditing(null) }}
        title={editing ? 'Edit Session' : 'Log Learning Session'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Topic / Skill *</label>
            <input className="w-full bg-white/90 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium outline-none focus:ring-2 focus:ring-teal-400/40 shadow-inner"
              placeholder="e.g. React, Python, DSA, Node.js"
              value={form.topic} onChange={e => setForm({ ...form, topic: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Hours Spent *</label>
              <input type="number" step="0.5" min="0.5"
                className="w-full bg-white/90 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium outline-none focus:ring-2 focus:ring-teal-400/40 shadow-inner"
                placeholder="1.5"
                value={form.hours} onChange={e => setForm({ ...form, hours: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Progress %</label>
              <input type="number" min="0" max="100"
                className="w-full bg-white/90 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium outline-none focus:ring-2 focus:ring-teal-400/40 shadow-inner"
                placeholder="0–100"
                value={form.progress} onChange={e => setForm({ ...form, progress: e.target.value })} />
            </div>
          </div>

          {/* Progress preview */}
          {form.progress > 0 && (
            <div className="rounded-xl p-3" style={{ background: '#f0fdfa' }}>
              <div className="flex justify-between text-xs font-bold text-teal-700 mb-1.5">
                <span>Skill progress</span><span>{form.progress}%</span>
              </div>
              <div className="h-2 bg-white rounded-full overflow-hidden border border-teal-100 shadow-inner">
                <div className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${form.progress}%`, background: 'linear-gradient(90deg, #5eead4, #14b8a6)', boxShadow: '0 0 6px rgba(20,184,166,0.6)' }} />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Notes</label>
            <textarea className="w-full bg-white/90 border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-teal-400/40 shadow-inner h-20 resize-none"
              placeholder="What did you learn today? Key takeaways..."
              value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Date</label>
            <input type="date" className="w-full bg-white/90 border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-teal-400/40 shadow-inner"
              value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={() => { setModal(false); setEditing(null) }}
              className={`flex-1 py-2.5 bg-gray-100 border border-gray-200 rounded-xl text-gray-700 font-semibold hover:bg-gray-200 transition-colors ${btn3D}`}>
              Cancel
            </button>
            <button type="submit" disabled={saving}
              className={`flex-1 py-2.5 bg-gradient-to-b from-teal-400 to-teal-600 text-white rounded-xl font-bold text-sm disabled:opacity-60 ${btn3D} shadow-teal-600/40`}>
              {saving ? 'Saving...' : editing ? '✏️ Update Session' : '📚 Log Session'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm (already 3D) */}
      <DeleteConfirm
        open={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, id: null, topic: '' })}
        onConfirm={handleDelete}
        topic={deleteModal.topic}
      />
    </div>
  )
}