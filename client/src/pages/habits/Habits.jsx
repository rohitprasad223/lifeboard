import { useEffect, useState } from 'react'
import { habitAPI } from '../../api'
import toast from 'react-hot-toast'
import Modal from '../../components/common/Modal'
import Loader from '../../components/common/Loader'
import EmptyState from '../../components/common/EmptyState'
import {
  Plus, Trash2, Flame, Check, Trophy, Sparkles, Crosshair
} from 'lucide-react'

const COLORS = [
  { hex: '#8b5cf6', name: 'Violet' },
  { hex: '#ec4899', name: 'Pink'   },
  { hex: '#f59e0b', name: 'Amber'  },
  { hex: '#22c55e', name: 'Green'  },
  { hex: '#3b82f6', name: 'Blue'   },
  { hex: '#14b8a6', name: 'Teal'   },
  { hex: '#f43f5e', name: 'Rose'   },
  { hex: '#6366f1', name: 'Indigo' },
]

const getLast7 = () => Array.from({ length: 7 }, (_, i) => {
  const d = new Date(); d.setDate(d.getDate() - (6 - i))
  return d.toISOString().split('T')[0]
})

const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

// 3D button base style (identical to Expenses & Tasks)
const btn3D = "relative select-none active:translate-y-[2px] active:shadow-none transition-all duration-100 ease-out shadow-[0_5px_0_0_rgba(0,0,0,0.15)] hover:shadow-[0_4px_0_0_rgba(0,0,0,0.15)] active:shadow-[0_0px_0_0_rgba(0,0,0,0)]"

export default function Habits() {
  const [habits,   setHabits]   = useState([])
  const [loading,  setLoading]  = useState(true)
  const [modal,    setModal]    = useState(false)
  const [form,     setForm]     = useState({ title: '', target_days: 30, color: '#8b5cf6' })
  const [saving,   setSaving]   = useState(false)
  const [wiggling, setWiggling] = useState(null)
  const today = new Date().toISOString().split('T')[0]
  const last7 = getLast7()

  const load = () => {
    setLoading(true)
    habitAPI.getAll().then(r => setHabits(r.data)).finally(() => setLoading(false))
  }
  useEffect(load, [])

  const handleToggle = async (id) => {
    try {
      const { data } = await habitAPI.toggle(id, { date: today })
      if (data.status === 'logged') {
        toast.success('🔥 Habit completed! Keep it up!')
        setWiggling(id); setTimeout(() => setWiggling(null), 600)
      } else {
        toast('Unmarked for today', { icon: '↩️' })
      }
      load()
    } catch { toast.error('Failed.') }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!form.title) return toast.error('Title required.')
    setSaving(true)
    try {
      await habitAPI.create(form)
      toast.success('Habit created! 🔥')
      setModal(false); setForm({ title: '', target_days: 30, color: '#8b5cf6' }); load()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed.') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this habit?')) return
    try { await habitAPI.remove(id); toast.success('Deleted.'); load() }
    catch { toast.error('Failed.') }
  }

  const doneToday = habits.filter(h => h.done_today === 1).length
  const pctToday  = habits.length ? Math.round((doneToday / habits.length) * 100) : 0

  return (
    <div className="space-y-5 animate-fade-in pb-20 sm:pb-0">

      {/* ----- 3D Glass Header ----- */}
      <div className="relative overflow-hidden rounded-2xl bg-white/60 backdrop-blur-xl border border-white/60 shadow-2xl shadow-amber-500/10 p-6 sm:p-8 transition-all duration-300 hover:shadow-amber-500/20 hover:-translate-y-1 [perspective:800px]">
        <div className="absolute top-0 right-0 w-36 h-36 bg-gradient-to-bl from-amber-300/30 to-yellow-300/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-orange-200/20 to-transparent rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold bg-gradient-to-r from-gray-900 via-gray-800 to-gray-700 bg-clip-text text-transparent drop-shadow-sm">
              Habit Tracker
            </h1>
            <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
              <Sparkles className="w-4 h-4 text-amber-500 drop-shadow" />
              Build powerful streaks, one day at a time
            </p>
          </div>
          <button
            onClick={() => setModal(true)}
            className={`group inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-b from-amber-500 to-orange-700 text-white rounded-xl font-semibold ${btn3D} shadow-amber-600/40 hover:shadow-amber-600/50`}
          >
            <Plus className="w-4 h-4 transition-transform group-hover:rotate-90 duration-200" />
            New Habit
          </button>
        </div>
      </div>

      {/* ----- 3D Daily Progress Banner ----- */}
      {habits.length > 0 && (
        <div className="bg-white/70 backdrop-blur-xl border border-white/80 rounded-2xl p-5 shadow-2xl shadow-amber-500/5 transition-all hover:-translate-y-0.5 [perspective:600px] relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-10"
            style={{ background: 'radial-gradient(circle, #f59e0b, transparent)', transform: 'translate(30%, -30%)' }} />
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0"
                style={{ background: 'linear-gradient(135deg, #fbbf24, #f59e0b)', boxShadow: '0 8px 20px -4px rgba(245,158,11,0.5)' }}>
                <Trophy className="w-7 h-7 text-white drop-shadow" />
              </div>
              <div>
                <p className="text-3xl font-black text-gray-900 drop-shadow-sm">
                  {doneToday}
                  <span className="text-xl text-gray-400 font-semibold"> / {habits.length}</span>
                </p>
                <p className="text-sm font-bold text-amber-700">habits completed today</p>
              </div>
            </div>
            <div className="flex-1">
              <div className="flex justify-between text-xs font-bold text-gray-500 mb-2">
                <span>Daily progress</span>
                <span style={{ color: '#f59e0b' }}>{pctToday}%</span>
              </div>
              <div className="h-3 bg-white/60 rounded-full overflow-hidden border border-amber-200 shadow-inner">
                <div className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${pctToday}%`,
                    background: 'linear-gradient(90deg, #fbbf24, #f59e0b)',
                    boxShadow: '0 0 12px rgba(245,158,11,0.5)'
                  }} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ----- 3D Habits Grid ----- */}
      {loading ? <Loader /> : habits.length === 0 ? (
        <EmptyState icon="🔥" title="No habits yet"
          subtitle="Create your first habit and start building powerful daily streaks!"
          action={
            <button onClick={() => setModal(true)}
              className={`px-5 py-2.5 bg-gradient-to-b from-amber-500 to-orange-700 text-white rounded-xl font-bold text-sm ${btn3D} shadow-amber-600/40`}>
              Create First Habit
            </button>
          } />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {habits.map((h, idx) => {
            const isDone = h.done_today === 1
            const pct    = Math.min(Math.round((h.total_completions / h.target_days) * 100), 100)
            return (
              <div key={h.id}
                className="bg-white/80 backdrop-blur-sm rounded-2xl border border-white/80 p-5 group transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl animate-fade-up"
                style={{
                  boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
                  animationDelay: `${idx * 0.07}s`
                }}
                onMouseEnter={e => e.currentTarget.style.boxShadow = `0 16px 32px -8px ${h.color}30, 0 4px 12px rgba(0,0,0,0.05)`}
                onMouseLeave={e => e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.03)'}>

                {/* Card Header – delete always visible */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 transition-all duration-300 ${wiggling === h.id ? 'animate-wiggle' : ''}`}
                      style={{
                        background: `linear-gradient(135deg, ${h.color}cc, ${h.color})`,
                        boxShadow: `0 6px 14px ${h.color}50`
                      }}>
                      <Flame className="w-6 h-6 text-white drop-shadow" />
                    </div>
                    <div>
                      <p className="font-black text-gray-900 text-sm leading-tight">{h.title}</p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <Crosshair className="w-3 h-3 text-gray-400" />
                        <p className="text-xs text-gray-400 font-medium">{h.target_days}-day target</p>
                      </div>
                    </div>
                  </div>
                  {/* Always visible delete button with 3D effect */}
                  <button
                    onClick={() => handleDelete(h.id)}
                    className={`p-1.5 rounded-xl bg-gray-100 border border-gray-200 shadow-sm hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors ${btn3D}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* 7-day mini calendar */}
                <div className="flex gap-1.5 mb-4">
                  {last7.map((day) => {
                    const isToday = day === today
                    const dayOfWeek = new Date(day).getDay()
                    return (
                      <div key={day} className="flex-1 flex flex-col items-center gap-1">
                        <span className="text-[9px] font-bold text-gray-400">{DAY_LABELS[dayOfWeek]}</span>
                        <div className="w-full aspect-square rounded-lg flex items-center justify-center text-[9px] font-black transition-all border"
                          style={
                            isToday && isDone
                              ? { background: h.color, color: '#fff', borderColor: h.color, boxShadow: `0 2px 8px ${h.color}60` }
                              : isToday
                              ? { background: '#fff', color: h.color, borderColor: h.color, borderWidth: 2 }
                              : { background: '#f9fafb', color: '#d1d5db', borderColor: '#f3f4f6' }
                          }>
                          {new Date(day + 'T00:00:00').getDate()}
                        </div>
                      </div>
                    )
                  })}
                </div>

                {/* Stats row */}
                <div className="grid grid-cols-3 gap-2 mb-4">
                  {[
                    { icon: '✅', val: h.total_completions, lbl: 'Done' },
                    { icon: '🎯', val: h.target_days,       lbl: 'Target' },
                    { icon: '📊', val: `${pct}%`,           lbl: 'Progress' },
                  ].map(s => (
                    <div key={s.lbl} className="rounded-xl p-2.5 text-center shadow-sm" style={{ background: `${h.color}10` }}>
                      <p className="text-xs mb-0.5">{s.icon}</p>
                      <p className="text-sm font-black text-gray-900">{s.val}</p>
                      <p className="text-[9px] text-gray-400 font-semibold uppercase tracking-wide">{s.lbl}</p>
                    </div>
                  ))}
                </div>

                {/* Progress bar */}
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-4 shadow-inner">
                  <div className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${pct}%`,
                      background: `linear-gradient(90deg, ${h.color}cc, ${h.color})`,
                      boxShadow: `0 0 8px ${h.color}60`
                    }} />
                </div>

                {/* 3D Done button */}
                <button
                  onClick={() => handleToggle(h.id)}
                  className={`w-full py-3 rounded-xl text-sm font-black flex items-center justify-center gap-2 transition-all duration-200 active:scale-95 ${btn3D}`}
                  style={isDone
                    ? {
                        background: `linear-gradient(135deg, ${h.color}cc, ${h.color})`,
                        color: '#fff',
                        boxShadow: `0 5px 0 0 ${h.color}40, 0 4px 14px ${h.color}50`,
                      }
                    : {
                        background: '#f9fafb',
                        color: '#6b7280',
                        border: '1.5px solid #e5e7eb',
                        boxShadow: '0 3px 0 0 rgba(0,0,0,0.05)',
                      }
                  }
                  onMouseEnter={e => {
                    if (!isDone) {
                      e.currentTarget.style.background = `${h.color}15`
                      e.currentTarget.style.borderColor = h.color
                      e.currentTarget.style.color = h.color
                      e.currentTarget.style.boxShadow = `0 4px 0 0 ${h.color}20`
                    }
                  }}
                  onMouseLeave={e => {
                    if (!isDone) {
                      e.currentTarget.style.background = '#f9fafb'
                      e.currentTarget.style.borderColor = '#e5e7eb'
                      e.currentTarget.style.color = '#6b7280'
                      e.currentTarget.style.boxShadow = '0 3px 0 0 rgba(0,0,0,0.05)'
                    }
                  }}
                >
                  {isDone
                    ? <><Check className="w-4 h-4" /> Completed Today!</>
                    : <><Sparkles className="w-4 h-4" /> Mark as Done</>}
                </button>
              </div>
            )
          })}
        </div>
      )}

      {/* ----- Modal with 3D buttons ----- */}
      <Modal open={modal} onClose={() => setModal(false)} title="Create New Habit">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Habit Name</label>
            <input
              className="w-full bg-white/90 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium outline-none focus:ring-2 focus:ring-amber-400/40 shadow-inner"
              placeholder="e.g. Morning workout, Read 30 mins"
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Target Days</label>
            <input type="number" min="1" max="365"
              className="w-full bg-white/90 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium outline-none focus:ring-2 focus:ring-amber-400/40 shadow-inner"
              value={form.target_days}
              onChange={e => setForm({ ...form, target_days: e.target.value })}
            />
            <p className="text-xs text-gray-400 mt-1.5">How many days to complete this habit?</p>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Pick Color</label>
            <div className="flex gap-2 flex-wrap">
              {COLORS.map(c => (
                <button key={c.hex} type="button" onClick={() => setForm({ ...form, color: c.hex })}
                  className={`w-9 h-9 rounded-xl transition-all duration-200 hover:scale-110 active:scale-95 flex items-center justify-center ${btn3D}`}
                  style={{
                    background: c.hex,
                    boxShadow: form.color === c.hex
                      ? '0 0 0 3px #fff, 0 0 0 5px ' + c.hex
                      : '0 3px 0 0 rgba(0,0,0,0.1)',
                    transform: form.color === c.hex ? 'scale(1.1)' : 'scale(1)'
                  }}>
                  {form.color === c.hex && <Check className="w-4 h-4 text-white drop-shadow" />}
                </button>
              ))}
            </div>
          </div>

          {/* Preview */}
          <div className="rounded-2xl p-4 flex items-center gap-3 transition-all backdrop-blur-sm"
            style={{ background: `${form.color}10`, border: `1.5px solid ${form.color}25` }}>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: `linear-gradient(135deg, ${form.color}cc, ${form.color})`, boxShadow: `0 4px 10px ${form.color}40` }}>
              <Flame className="w-5 h-5 text-white drop-shadow" />
            </div>
            <div>
              <p className="text-sm font-black" style={{ color: form.color }}>{form.title || 'Habit preview'}</p>
              <p className="text-xs text-gray-400">{form.target_days} days target</p>
            </div>
          </div>

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={() => setModal(false)}
              className={`flex-1 py-2.5 bg-gray-100 border border-gray-200 rounded-xl text-gray-700 font-semibold hover:bg-gray-200 transition-colors ${btn3D}`}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className={`flex-1 py-2.5 bg-gradient-to-b from-amber-500 to-orange-700 text-white rounded-xl font-semibold ${btn3D} shadow-amber-600/40 disabled:opacity-60`}
            >
              {saving ? 'Creating...' : '🔥 Create Habit'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}