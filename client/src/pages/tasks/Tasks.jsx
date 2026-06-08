import { useEffect, useState } from 'react'
import { taskAPI } from '../../api'
import { formatDate } from '../../utils/helpers'
import toast from 'react-hot-toast'
import Modal from '../../components/common/Modal'
import Loader from '../../components/common/Loader'
import {
  Plus, Trash2, Calendar, ArrowRight, CheckCircle2, Timer,
  CircleDot, KanbanSquare, Sparkles
} from 'lucide-react'

const COLS = [
  {
    key: 'pending',
    label: 'Pending',
    icon: CircleDot,           // ✅ replaced Circle → CircleDot
    emoji: '📋',
    color: '#f59e0b',
    bg: 'linear-gradient(135deg, #fefce8, #fff7ed)',
    border: '#fde68a',
    badge: { bg: '#fef3c7', color: '#b45309' },
    dot: '#f59e0b',
  },
  {
    key: 'in_progress',
    label: 'In Progress',
    icon: Timer,               // ✅ replaced Clock → Timer
    emoji: '⚡',
    color: '#3b82f6',
    bg: 'linear-gradient(135deg, #eff6ff, #eef2ff)',
    border: '#bfdbfe',
    badge: { bg: '#dbeafe', color: '#1d4ed8' },
    dot: '#3b82f6',
  },
  {
    key: 'done',
    label: 'Done',
    icon: CheckCircle2,        // kept CheckCircle2
    emoji: '✅',
    color: '#22c55e',
    bg: 'linear-gradient(135deg, #f0fdf4, #ecfdf5)',
    border: '#bbf7d0',
    badge: { bg: '#dcfce7', color: '#15803d' },
    dot: '#22c55e',
  },
]

const PRIORITY_META = {
  low:    { label: 'Low',    bg: '#dcfce7', color: '#15803d' },
  medium: { label: 'Medium', bg: '#fef3c7', color: '#b45309' },
  high:   { label: 'High',   bg: '#fee2e2', color: '#dc2626' },
}

const EMPTY = { title: '', description: '', priority: 'medium', due_date: '' }

// 3D button class – exactly like Expenses
const btn3D = "relative select-none active:translate-y-[2px] active:shadow-none transition-all duration-100 ease-out shadow-[0_5px_0_0_rgba(0,0,0,0.15)] hover:shadow-[0_4px_0_0_rgba(0,0,0,0.15)] active:shadow-[0_0px_0_0_rgba(0,0,0,0)]"

export default function Tasks() {
  const [tasks,   setTasks]   = useState([])
  const [loading, setLoading] = useState(true)
  const [modal,   setModal]   = useState(false)
  const [form,    setForm]    = useState(EMPTY)
  const [saving,  setSaving]  = useState(false)

  const load = () => {
    setLoading(true)
    taskAPI.getAll().then(r => setTasks(r.data)).finally(() => setLoading(false))
  }
  useEffect(load, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!form.title) return toast.error('Title required.')
    setSaving(true)
    try {
      await taskAPI.create(form)
      toast.success('Task created! ✅')
      setModal(false); setForm(EMPTY); load()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed.') }
    finally { setSaving(false) }
  }

  const changeStatus = async (id, status) => {
    try { await taskAPI.update(id, { status }); load() }
    catch { toast.error('Failed.') }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete task?')) return
    try { await taskAPI.remove(id); toast.success('Deleted.'); load() }
    catch { toast.error('Failed.') }
  }

  const byStatus = (s) => tasks.filter(t => t.status === s)
  const total = tasks.length
  const done  = byStatus('done').length
  const pct   = total ? Math.round((done / total) * 100) : 0

  return (
    <div className="space-y-5 animate-fade-in pb-20 sm:pb-0">

      {/* ----- 3D Glass Header ----- */}
      <div className="relative overflow-hidden rounded-2xl bg-white/60 backdrop-blur-xl border border-white/60 shadow-2xl shadow-blue-500/10 p-6 sm:p-8 transition-all duration-300 hover:shadow-blue-500/20 hover:-translate-y-1 [perspective:800px]">
        <div className="absolute top-0 right-0 w-36 h-36 bg-gradient-to-bl from-blue-300/30 to-sky-300/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-cyan-200/20 to-transparent rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold bg-gradient-to-r from-gray-900 via-gray-800 to-gray-700 bg-clip-text text-transparent drop-shadow-sm">
              Task Manager
            </h1>
            <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
              <Sparkles className="w-4 h-4 text-blue-500 drop-shadow" />
              Kanban board — move tasks across columns
            </p>
          </div>
          <button
            onClick={() => setModal(true)}
            className={`group inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-b from-blue-500 to-blue-700 text-white rounded-xl font-semibold ${btn3D} shadow-blue-600/40 hover:shadow-blue-600/50`}
          >
            <Plus className="w-4 h-4 transition-transform group-hover:rotate-90 duration-200" />
            Add Task
          </button>
        </div>
      </div>

      {/* ----- 3D Progress Bar ----- */}
      {total > 0 && (
        <div className="bg-white/70 backdrop-blur-xl border border-white/80 rounded-2xl p-5 shadow-2xl shadow-blue-500/5 transition-all hover:-translate-y-0.5 [perspective:600px]">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex items-center gap-3 flex-shrink-0">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #60a5fa, #3b82f6)', boxShadow: '0 8px 18px -4px rgba(59,130,246,0.5)' }}>
                <KanbanSquare className="w-6 h-6 text-white drop-shadow" />
              </div>
              <div>
                <p className="text-2xl font-black text-gray-900 drop-shadow-sm">{pct}%</p>
                <p className="text-xs font-bold text-gray-400">{done}/{total} tasks done</p>
              </div>
            </div>
            <div className="flex-1">
              <div className="h-2.5 bg-gray-100/80 rounded-full overflow-hidden shadow-inner">
                <div className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${pct}%`,
                    background: 'linear-gradient(90deg, #60a5fa, #3b82f6)',
                    boxShadow: '0 0 12px rgba(59,130,246,0.5)'
                  }} />
              </div>
              <div className="flex justify-between mt-3">
                {COLS.map(col => (
                  <div key={col.key} className="text-center">
                    <p className="text-lg font-black" style={{ color: col.color }}>{byStatus(col.key).length}</p>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">{col.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ----- 3D Kanban Board ----- */}
      {loading ? <Loader /> : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {COLS.map(col => (
            <div key={col.key} className="rounded-2xl p-4 border backdrop-blur-sm"
              style={{ background: col.bg, borderColor: col.border, boxShadow: '0 10px 25px -8px rgba(0,0,0,0.08)' }}>

              {/* Column Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                    style={{ background: `${col.color}20`, boxShadow: `0 4px 10px -2px ${col.color}40` }}>
                    <span className="text-base drop-shadow-sm">{col.emoji}</span>
                  </div>
                  <span className="text-sm font-black" style={{ color: col.color }}>{col.label}</span>
                </div>
                <div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black bg-white border shadow-sm"
                  style={{ borderColor: col.border, color: col.color }}>
                  {byStatus(col.key).length}
                </div>
              </div>

              {/* Task Cards */}
              <div className="space-y-3">
                {byStatus(col.key).map((task, i) => {
                  const pm = PRIORITY_META[task.priority] || PRIORITY_META.medium
                  return (
                    <div key={task.id}
                      className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 border border-white/80 group transition-all duration-200 hover:-translate-y-1 hover:shadow-2xl animate-fade-up"
                      style={{
                        boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
                        animationDelay: `${i * 0.05}s`
                      }}
                      onMouseEnter={e => e.currentTarget.style.boxShadow = `0 12px 28px -8px ${col.color}30`}
                      onMouseLeave={e => e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.03)'}>

                      <div className="flex items-start justify-between gap-2 mb-2.5">
                        <p className="text-sm font-black text-gray-900 leading-tight flex-1">{task.title}</p>
                        {/* Delete button – now always visible */}
                        <button
                          onClick={() => handleDelete(task.id)}
                          className={`p-1.5 rounded-xl bg-gray-100 border border-gray-200 shadow-sm hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors ${btn3D}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {task.description && (
                        <p className="text-xs text-gray-400 mb-3 leading-relaxed line-clamp-2">{task.description}</p>
                      )}

                      <div className="flex items-center gap-2 mb-3 flex-wrap">
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wide shadow-sm"
                          style={{ background: pm.bg, color: pm.color }}>
                          {pm.label}
                        </span>
                        {task.due_date && (
                          <span className="flex items-center gap-1 text-[10px] text-gray-400 font-semibold bg-gray-50/80 rounded-full px-2 py-0.5 border border-gray-100">
                            <Calendar className="w-2.5 h-2.5" />
                            {formatDate(task.due_date)}
                          </span>
                        )}
                      </div>

                      {/* Move buttons – now 3D */}
                      <div className="flex gap-1.5 flex-wrap">
                        {COLS.filter(c => c.key !== col.key).map(c => (
                          <button
                            key={c.key}
                            onClick={() => changeStatus(task.id, c.key)}
                            className={`flex items-center gap-1 text-[10px] px-2.5 py-1.5 rounded-lg font-bold transition-all border ${btn3D}`}
                            style={{
                              background: `${c.color}12`,
                              borderColor: `${c.color}30`,
                              color: c.color,
                              boxShadow: `0 3px 0 0 ${c.color}15`
                            }}
                            onMouseEnter={e => {
                              e.currentTarget.style.background = `${c.color}22`
                              e.currentTarget.style.boxShadow = `0 2px 0 0 ${c.color}20`
                            }}
                            onMouseLeave={e => {
                              e.currentTarget.style.background = `${c.color}12`
                              e.currentTarget.style.boxShadow = `0 3px 0 0 ${c.color}15`
                            }}
                          >
                            <ArrowRight className="w-2.5 h-2.5" />
                            {c.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )
                })}

                {byStatus(col.key).length === 0 && (
                  <div className="text-center py-10 border-2 border-dashed rounded-2xl backdrop-blur-sm"
                    style={{ borderColor: `${col.color}30`, background: `${col.color}08` }}>
                    <p className="text-3xl mb-2 opacity-50 drop-shadow-sm">{col.emoji}</p>
                    <p className="text-xs font-bold" style={{ color: `${col.color}80` }}>No tasks here</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ----- Modal with 3D buttons ----- */}
      <Modal open={modal} onClose={() => setModal(false)} title="Add New Task">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Task Title</label>
            <input
              className="w-full bg-white/90 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-400/40 shadow-inner"
              placeholder="What needs to be done?"
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Description</label>
            <textarea
              className="w-full bg-white/90 border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-400/40 shadow-inner h-20 resize-none"
              placeholder="Add details..."
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Priority</label>
              <div className="flex gap-2">
                {['low', 'medium', 'high'].map(p => {
                  const pm = PRIORITY_META[p]
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setForm({ ...form, priority: p })}
                      className={`flex-1 py-2 rounded-xl text-xs font-black transition-all border ${btn3D}`}
                      style={{
                        background: form.priority === p ? pm.bg : '#f9fafb',
                        color: form.priority === p ? pm.color : '#9ca3af',
                        borderColor: form.priority === p ? pm.color + '50' : '#e5e7eb',
                        boxShadow: form.priority === p ? `0 3px 0 0 ${pm.color}20` : '0 2px 0 0 rgba(0,0,0,0.05)'
                      }}
                    >
                      {pm.label}
                    </button>
                  )
                })}
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Due Date</label>
              <input
                type="date"
                className="w-full bg-white/90 border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-400/40 shadow-inner"
                value={form.due_date}
                onChange={e => setForm({ ...form, due_date: e.target.value })}
              />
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
              className={`flex-1 py-2.5 bg-gradient-to-b from-blue-500 to-blue-700 text-white rounded-xl font-semibold ${btn3D} shadow-blue-600/40 disabled:opacity-60`}
            >
              {saving ? 'Creating...' : '✅ Add Task'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

// style={{ background: 'linear-gradient(135deg, #a78bfa, #8b5cf6)' }}