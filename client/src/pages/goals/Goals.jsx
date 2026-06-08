import { useEffect, useState } from 'react'
import { goalAPI } from '../../api'
import { formatDate, GRADIENTS } from '../../utils/helpers'
import toast from 'react-hot-toast'
import Modal from '../../components/common/Modal'
import Loader from '../../components/common/Loader'
import EmptyState from '../../components/common/EmptyState'
import { Plus, Trash2, Pencil, Target, Calendar, Zap, Sparkles } from 'lucide-react'

const GRAD_STYLES = [
  { cls:'gradient-purple', color:'#6366f1' }, { cls:'gradient-pink',   color:'#ec4899' },
  { cls:'gradient-teal',   color:'#14b8a6' }, { cls:'gradient-amber',  color:'#f59e0b' },
  { cls:'gradient-green',  color:'#22c55e' }, { cls:'gradient-blue',   color:'#3b82f6' },
]

/* ── 3D push button style (identical to Expenses, Tasks, etc.) ── */
const btn3D = "relative select-none active:translate-y-[2px] active:shadow-none transition-all duration-100 ease-out shadow-[0_5px_0_0_rgba(0,0,0,0.15)] hover:shadow-[0_4px_0_0_rgba(0,0,0,0.15)] active:shadow-[0_0px_0_0_rgba(0,0,0,0)]"

/* ── Goal Speed Meter (SVG arc with 3D glow) ───────── */
function GoalMeter({ pct, color, size = 130 }) {
  const r = 48, circ = 2 * Math.PI * r
  const offset = circ - (pct / 100) * circ
  return (
    <div className="relative flex items-center justify-center" style={{ width:size, height:size }}>
      <svg width={size} height={size} viewBox="0 0 110 110" style={{ transform:'rotate(-90deg)' }}>
        <circle cx="55" cy="55" r={r} strokeWidth="10" fill="none" stroke="#f1f5f9"
          strokeDasharray={circ} />
        <circle cx="55" cy="55" r={r} strokeWidth="10" fill="none"
          stroke={color} strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={offset}
          style={{
            transition:'stroke-dashoffset 1.4s cubic-bezier(0.4,0,0.2,1)',
            filter: `drop-shadow(0 0 6px ${color}80)`
          }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-extrabold" style={{ color }}>{pct}%</span>
        <span className="text-[9px] text-gray-400 font-semibold uppercase tracking-wide">progress</span>
      </div>
    </div>
  )
}

const EMPTY = { title:'', description:'', target_value:'', current_value:0, unit:'%', deadline:'' }

export default function Goals() {
  const [goals,   setGoals]   = useState([])
  const [loading, setLoading] = useState(true)
  const [modal,   setModal]   = useState(false)
  const [editing, setEditing] = useState(null)
  const [form,    setForm]    = useState(EMPTY)
  const [saving,  setSaving]  = useState(false)

  const load = () => {
    setLoading(true)
    goalAPI.getAll().then(r => setGoals(r.data)).finally(() => setLoading(false))
  }
  useEffect(load, [])

  const openEdit = (g) => {
    setEditing(g)
    setForm({ title:g.title, description:g.description||'', target_value:g.target_value, current_value:g.current_value, unit:g.unit, deadline:g.deadline?.split('T')[0]||'' })
    setModal(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.title || !form.target_value) return toast.error('Title and target required.')
    setSaving(true)
    try {
      if (editing) { await goalAPI.update(editing.id, form); toast.success('Goal updated!') }
      else         { await goalAPI.create(form);              toast.success('Goal created! 🎯') }
      setModal(false); setEditing(null); setForm(EMPTY); load()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed.') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this goal?')) return
    try { await goalAPI.remove(id); toast.success('Deleted.'); load() }
    catch { toast.error('Failed.') }
  }

  const updateProgress = async (id, val) => {
    try { await goalAPI.update(id, { current_value: val }); toast.success('Progress updated!'); load() }
    catch { toast.error('Failed.') }
  }

  const avgPct = goals.length
    ? Math.round(goals.reduce((s, g) => s + Math.min((g.current_value / g.target_value) * 100, 100), 0) / goals.length)
    : 0

  return (
    <div className="animate-fade-in space-y-5 pb-20 sm:pb-0">

      {/* ── 3D Glass Header ── */}
      <div className="relative overflow-hidden rounded-2xl bg-white/60 backdrop-blur-xl border border-white/60 shadow-2xl shadow-indigo-500/10 p-6 sm:p-8 transition-all duration-300 hover:shadow-indigo-500/20 hover:-translate-y-1 [perspective:800px]">
        <div className="absolute top-0 right-0 w-36 h-36 bg-gradient-to-bl from-indigo-300/30 to-violet-300/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-blue-200/20 to-transparent rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold bg-gradient-to-r from-gray-900 via-gray-800 to-gray-700 bg-clip-text text-transparent drop-shadow-sm">
              Goal Tracker
            </h1>
            <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
              <Sparkles className="w-4 h-4 text-indigo-500 drop-shadow" />
              {goals.length > 0
                ? `${goals.length} goals · ${avgPct}% average progress`
                : 'Set goals, track progress, win'}
            </p>
          </div>
          <button
            onClick={() => { setEditing(null); setForm(EMPTY); setModal(true) }}
            className={`group inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-b from-indigo-500 to-indigo-700 text-white rounded-xl font-semibold ${btn3D} shadow-indigo-600/40 hover:shadow-indigo-600/50`}
          >
            <Plus className="w-4 h-4 transition-transform group-hover:rotate-90 duration-200" />
            New Goal
          </button>
        </div>
      </div>

      {/* ── Content ── */}
      {loading ? <Loader /> : goals.length === 0 ? (
        <EmptyState icon="🎯" title="No goals yet"
          subtitle="Set your first goal and track progress with beautiful speed meters!"
          action={
            <button onClick={() => setModal(true)}
              className={`px-5 py-2.5 bg-gradient-to-b from-indigo-500 to-indigo-700 text-white rounded-xl font-bold text-sm ${btn3D} shadow-indigo-600/40`}>
              Create First Goal
            </button>
          } />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 stagger">
          {goals.map((g, i) => {
            const pct = Math.min(Math.round((g.current_value / g.target_value) * 100), 100)
            const { cls, color } = GRAD_STYLES[i % GRAD_STYLES.length]
            const daysLeft = g.deadline ? Math.ceil((new Date(g.deadline) - new Date()) / 86400000) : null
            return (
              <div key={g.id}
                className="bg-white/70 backdrop-blur-xl border border-white/80 rounded-2xl p-5 group transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl animate-fade-up"
                style={{
                  boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
                  animationDelay: `${i * 0.07}s`
                }}
                onMouseEnter={e => e.currentTarget.style.boxShadow = `0 20px 35px -10px ${color}30`}
                onMouseLeave={e => e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.03)'}>
                
                {/* Header: title + always visible edit/delete */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-11 h-11 rounded-2xl ${cls} flex items-center justify-center flex-shrink-0`}
                      style={{ boxShadow: `0 4px 12px ${color}40` }}>
                      <Target className="w-5 h-5 text-white drop-shadow" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-black text-gray-900 text-sm truncate">{g.title}</p>
                      {g.description && <p className="text-xs text-gray-400 truncate">{g.description}</p>}
                    </div>
                  </div>
                  {/* Always visible 3D action buttons */}
                  <div className="flex gap-1.5 flex-shrink-0">
                    <button onClick={() => openEdit(g)} className={`p-1.5 rounded-xl bg-gray-100 border border-gray-200 shadow-sm hover:bg-indigo-50 text-gray-400 hover:text-indigo-600 transition-colors ${btn3D}`}>
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => handleDelete(g.id)} className={`p-1.5 rounded-xl bg-gray-100 border border-gray-200 shadow-sm hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors ${btn3D}`}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Speed Meter */}
                <div className="flex justify-center mb-4">
                  <GoalMeter pct={pct} color={color} />
                </div>

                {/* Stats row */}
                <div className="grid grid-cols-3 gap-2 mb-4">
                  {[['Current', g.current_value],['Target', g.target_value],['Unit', g.unit]].map(([lbl, val]) => (
                    <div key={lbl} className="bg-gray-50/70 backdrop-blur-sm rounded-xl p-2.5 text-center shadow-inner">
                      <p className="text-sm font-extrabold text-gray-900 truncate">{val}</p>
                      <p className="text-[10px] text-gray-400 font-medium">{lbl}</p>
                    </div>
                  ))}
                </div>

                {/* Deadline banner */}
                {g.deadline && (
                  <div className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl mb-3 ${
                    daysLeft < 0 ? 'bg-red-50 text-red-500' : daysLeft < 7 ? 'bg-amber-50 text-amber-600' : 'bg-gray-50 text-gray-500'
                  }`}>
                    <Calendar className="w-3.5 h-3.5" />
                    {daysLeft < 0 ? `Overdue by ${Math.abs(daysLeft)}d` : daysLeft === 0 ? 'Due today!' : `${daysLeft} days left`}
                  </div>
                )}

                {/* Quick progress update */}
                <div className="flex gap-2 items-center">
                  <input
                    type="number"
                    className="flex-1 bg-white/90 border border-gray-200 rounded-xl px-3 py-2 text-sm font-medium shadow-inner outline-none focus:ring-2 focus:ring-indigo-400/40 transition-all"
                    placeholder="Update progress & press ↵"
                    onKeyDown={async (e) => {
                      if (e.key === 'Enter') {
                        const v = parseFloat(e.target.value)
                        if (!isNaN(v)) {
                          await updateProgress(g.id, v)
                          e.target.value = ''
                        }
                      }
                    }}
                  />
                  <div className="p-2 rounded-xl bg-gray-100/80 border border-gray-200 shadow-sm">
                    <Zap className="w-4 h-4 text-gray-500" />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* ── Create / Edit Modal (3D buttons) ── */}
      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Goal' : 'Create New Goal'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label">Goal title</label>
            <input className="w-full bg-white/90 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium shadow-inner outline-none focus:ring-2 focus:ring-indigo-400/40"
              placeholder="e.g. Run 100km this year"
              value={form.title} onChange={e => setForm({...form, title: e.target.value})} />
          </div>
          <div>
            <label className="label">Description (optional)</label>
            <input className="w-full bg-white/90 border border-gray-200 rounded-xl px-4 py-2.5 text-sm shadow-inner outline-none focus:ring-2 focus:ring-indigo-400/40"
              placeholder="Why is this goal important?"
              value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label">Target</label>
              <input type="number" className="w-full bg-white/90 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium shadow-inner outline-none focus:ring-2 focus:ring-indigo-400/40"
                placeholder="100"
                value={form.target_value} onChange={e => setForm({...form, target_value: e.target.value})} />
            </div>
            <div>
              <label className="label">Current</label>
              <input type="number" className="w-full bg-white/90 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium shadow-inner outline-none focus:ring-2 focus:ring-indigo-400/40"
                placeholder="0"
                value={form.current_value} onChange={e => setForm({...form, current_value: e.target.value})} />
            </div>
            <div>
              <label className="label">Unit</label>
              <input className="w-full bg-white/90 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium shadow-inner outline-none focus:ring-2 focus:ring-indigo-400/40"
                placeholder="km, %, hrs"
                value={form.unit} onChange={e => setForm({...form, unit: e.target.value})} />
            </div>
          </div>
          <div>
            <label className="label">Deadline</label>
            <input type="date" className="w-full bg-white/90 border border-gray-200 rounded-xl px-4 py-2.5 text-sm shadow-inner outline-none focus:ring-2 focus:ring-indigo-400/40"
              value={form.deadline} onChange={e => setForm({...form, deadline: e.target.value})} />
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={() => setModal(false)}
              className={`flex-1 py-2.5 bg-gray-100 border border-gray-200 rounded-xl text-gray-700 font-semibold hover:bg-gray-200 transition-colors ${btn3D}`}>
              Cancel
            </button>
            <button type="submit" disabled={saving}
              className={`flex-1 py-2.5 bg-gradient-to-b from-indigo-500 to-indigo-700 text-white rounded-xl font-semibold ${btn3D} shadow-indigo-600/40 disabled:opacity-60`}>
              {saving ? 'Saving...' : editing ? 'Update Goal' : '🎯 Create Goal'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}