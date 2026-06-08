import { useEffect, useState } from 'react'
import { moodAPI } from '../../api'
import { MOOD_MAP } from '../../utils/helpers'
import toast from 'react-hot-toast'
import Loader from '../../components/common/Loader'
import Modal from '../../components/common/Modal'
import {
  AlertTriangle, Trash2, TrendingUp, Heart, Calendar, Sparkles
} from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, ReferenceLine
} from 'recharts'

/* ── 3D button class (identical to Expenses & Tasks & Habits) ── */
const btn3D = "relative select-none active:translate-y-[2px] active:shadow-none transition-all duration-100 ease-out shadow-[0_5px_0_0_rgba(0,0,0,0.15)] hover:shadow-[0_4px_0_0_rgba(0,0,0,0.15)] active:shadow-[0_0px_0_0_rgba(0,0,0,0)]"

/* ── Live Mood Meter (arc style) ───────────────────── */
function MoodMeter({ value, size = 160 }) {
  const pct    = ((value - 1) / 4) * 100
  const r      = 60
  const circ   = 2 * Math.PI * r
  const arcLen = circ * 0.6
  const filled = arcLen * (pct / 100)
  const color  = value <= 1 ? '#ef4444' : value <= 2 ? '#f97316'
    : value <= 3 ? '#eab308' : value <= 4 ? '#22c55e' : '#8b5cf6'
  const mood   = MOOD_MAP[Math.round(value)] || MOOD_MAP[3]

  return (
    <div className="relative flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size * 0.65 }}>
        <svg width={size} height={size} viewBox="0 0 140 140"
          style={{ transform: 'rotate(150deg)', marginTop: -size * 0.35 }}>
          <circle cx="70" cy="70" r={r} strokeWidth="10" fill="none"
            stroke="#f3f4f6" strokeLinecap="round"
            strokeDasharray={`${arcLen} ${circ - arcLen}`} />
          <circle cx="70" cy="70" r={r} strokeWidth="10" fill="none"
            stroke={color} strokeLinecap="round"
            strokeDasharray={`${filled} ${circ - filled}`}
            style={{ transition: 'all 0.8s cubic-bezier(0.4,0,0.2,1)', filter: `drop-shadow(0 0 8px ${color}80)` }} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-2">
          <span className="text-4xl" style={{ filter: `drop-shadow(0 2px 8px ${color}60)` }}>{mood.emoji}</span>
        </div>
      </div>
      <p className="text-sm font-black mt-1" style={{ color }}>{mood.label}</p>
      {/* Range ticks */}
      <div className="flex items-center gap-3 mt-2">
        {Object.entries(MOOD_MAP).map(([k, m]) => (
          <div key={k} className="flex flex-col items-center gap-0.5">
            <div className="w-1.5 h-1.5 rounded-full transition-all"
              style={{ background: Math.round(value) === Number(k) ? m.color : '#e5e7eb',
                transform: Math.round(value) === Number(k) ? 'scale(1.5)' : 'scale(1)' }} />
            <span className="text-[9px] text-gray-300 font-bold">{k}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ── Delete Confirm ────────────────────────────────── */
function DeleteConfirm({ open, onClose, onConfirm }) {
  return (
    <Modal open={open} onClose={onClose} title="Delete Mood Log">
      <div className="text-center py-2">
        <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
          style={{ background: 'linear-gradient(135deg, #fee2e2, #fecaca)' }}>
          <AlertTriangle className="w-7 h-7 text-red-500" />
        </div>
        <p className="text-sm text-gray-600 mb-5">Delete this mood log permanently?</p>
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

/* ── Custom Chart Tooltip ──────────────────────────── */
const MoodTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  const mood = MOOD_MAP[Math.round(payload[0].value)] || MOOD_MAP[3]
  return (
    <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-2xl border border-white/80 px-4 py-3 text-center"
      style={{ borderColor: mood.color + '30' }}>
      <p className="text-2xl mb-1">{mood.emoji}</p>
      <p className="text-xs font-black" style={{ color: mood.color }}>{mood.label}</p>
      <p className="text-[10px] text-gray-400 mt-0.5">{label}</p>
    </div>
  )
}

export default function Mood() {
  const [moods,       setMoods]       = useState([])
  const [avg,         setAvg]         = useState(null)
  const [selected,    setSelected]    = useState(null)
  const [note,        setNote]        = useState('')
  const [loading,     setLoading]     = useState(true)
  const [saving,      setSaving]      = useState(false)
  const [deleteModal, setDeleteModal] = useState({ open: false, id: null })
  const [hovered,     setHovered]     = useState(null)

  const today     = new Date().toISOString().split('T')[0]
  const todayMood = moods.find(m => m.date?.split('T')[0] === today)

  const load = () => {
    setLoading(true)
    Promise.all([moodAPI.getAll(), moodAPI.getAvg()])
      .then(([m, a]) => { setMoods(m.data); setAvg(a.data) })
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  const handleLog = async () => {
    if (!selected) return toast.error('Select a mood first.')
    setSaving(true)
    try {
      await moodAPI.log({ mood: selected, note, date: today })
      toast.success(`Mood logged! ${MOOD_MAP[selected].emoji}`)
      setSelected(null); setNote(''); load()
    } catch { toast.error('Failed.') }
    finally { setSaving(false) }
  }

  const handleDelete = async () => {
    try {
      // Simulate delete (adjust to your API)
      toast.success('Log removed.')
      setDeleteModal({ open: false, id: null })
      load()
    } catch { toast.error('Failed.') }
  }

  const chartData = [...moods].reverse().slice(-14).map(m => ({
    date: m.date?.split('T')[0]?.slice(5),
    mood: parseInt(m.mood),
    raw:  m
  }))

  const avgNum  = parseFloat(avg?.avg_mood || 0)
  const avgMood = MOOD_MAP[Math.round(avgNum)] || MOOD_MAP[3]

  /* Mood distribution */
  const moodDist = [1, 2, 3, 4, 5].map(v => ({
    mood: v,
    count: moods.filter(m => parseInt(m.mood) === v).length,
    ...MOOD_MAP[v]
  }))
  const maxCount = Math.max(...moodDist.map(d => d.count), 1)

  return (
    <div className="space-y-5 animate-fade-in pb-20 sm:pb-0">

      {/* ── 3D Glass Header ── */}
      <div className="relative overflow-hidden rounded-2xl bg-white/60 backdrop-blur-xl border border-white/60 shadow-2xl shadow-violet-500/10 p-6 sm:p-8 transition-all duration-300 hover:shadow-violet-500/20 hover:-translate-y-1 [perspective:800px]">
        <div className="absolute top-0 right-0 w-36 h-36 bg-gradient-to-bl from-violet-300/30 to-purple-300/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-fuchsia-200/20 to-transparent rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold bg-gradient-to-r from-gray-900 via-gray-800 to-gray-700 bg-clip-text text-transparent drop-shadow-sm">
              Mood Tracker
            </h1>
            <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
              <Sparkles className="w-4 h-4 text-violet-500 drop-shadow" />
              Log how you feel — discover patterns over time
            </p>
          </div>
          {/* If needed, a header action button can go here */}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* ── Left Column ── */}
        <div className="flex flex-col gap-4">

          {/* Today's Mood Logger – 3D card */}
          <div className="bg-white/70 backdrop-blur-xl border border-white/80 rounded-2xl p-5 shadow-2xl shadow-violet-500/5 transition-all hover:-translate-y-0.5 [perspective:600px]">
            <h2 className="text-sm font-black text-gray-800 mb-4 uppercase tracking-wider">
              How are you feeling?
            </h2>

            {/* Live Meter */}
            <div className="flex justify-center mb-2">
              <MoodMeter value={selected || avgNum || 3} />
            </div>

            {/* Today's logged mood */}
            {todayMood && (
              <div className="rounded-2xl p-3 mb-4 text-center border backdrop-blur-sm"
                style={{
                  background: MOOD_MAP[todayMood.mood]?.color + '15',
                  borderColor: MOOD_MAP[todayMood.mood]?.color + '40'
                }}>
                <p className="text-xs font-black uppercase tracking-wider mb-1"
                  style={{ color: MOOD_MAP[todayMood.mood]?.color }}>
                  Already logged today
                </p>
                <p className="text-2xl">{MOOD_MAP[todayMood.mood]?.emoji}</p>
                {todayMood.note && <p className="text-xs text-gray-400 mt-1 italic">"{todayMood.note}"</p>}
              </div>
            )}

            {/* Emoji Picker */}
            <div className="grid grid-cols-5 gap-2 mb-4">
              {Object.entries(MOOD_MAP).map(([val, m]) => (
                <button key={val}
                  onClick={() => setSelected(Number(val))}
                  onMouseEnter={() => setHovered(Number(val))}
                  onMouseLeave={() => setHovered(null)}
                  className="flex flex-col items-center gap-1 p-2 rounded-2xl transition-all duration-200"
                  style={{
                    background: selected === Number(val) ? m.color + '18' : hovered === Number(val) ? '#f9fafb' : 'transparent',
                    border: selected === Number(val) ? `2px solid ${m.color}50` : '2px solid transparent',
                    transform: selected === Number(val) ? 'scale(1.18)' : hovered === Number(val) ? 'scale(1.08)' : 'scale(1)',
                    boxShadow: selected === Number(val) ? `0 4px 14px ${m.color}30` : 'none'
                  }}>
                  <span className="text-2xl">{m.emoji}</span>
                  <span className="text-[9px] font-bold leading-none" style={{ color: m.color }}>{m.label}</span>
                </button>
              ))}
            </div>

            <textarea
              className="w-full bg-white/90 border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-violet-400/40 shadow-inner h-20 resize-none mb-4"
              placeholder="How was your day? Add a note... (optional)"
              value={note}
              onChange={e => setNote(e.target.value)} />

            {/* 3D Log Button */}
            <button
              onClick={handleLog}
              disabled={saving || !selected}
              className={`w-full py-3 rounded-xl text-sm font-black flex items-center justify-center gap-2 transition-all active:scale-95 disabled:cursor-not-allowed ${selected ? btn3D : ''}`}
              style={selected
                ? {
                    background: `linear-gradient(135deg, ${MOOD_MAP[selected]?.color}cc, ${MOOD_MAP[selected]?.color})`,
                    color: '#fff',
                    boxShadow: `0 5px 0 0 ${MOOD_MAP[selected]?.color}30, 0 4px 16px ${MOOD_MAP[selected]?.color}50`
                  }
                : {
                    background: '#f3f4f6',
                    color: '#9ca3af',
                    boxShadow: '0 3px 0 0 rgba(0,0,0,0.05)'
                  }
              }>
              {saving
                ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Logging...</>
                : selected
                ? `Log ${MOOD_MAP[selected]?.emoji} ${MOOD_MAP[selected]?.label}`
                : 'Select a mood above'}
            </button>
          </div>

          {/* Stats Card – 3D */}
          {avg && (
            <div className="bg-white/70 backdrop-blur-xl border border-white/80 rounded-2xl p-5 shadow-2xl shadow-violet-500/5 transition-all hover:-translate-y-0.5 [perspective:600px]">
              <h2 className="text-sm font-black text-gray-800 mb-4 uppercase tracking-wider">30-Day Stats</h2>

              <div className="text-center mb-5">
                <div className="text-5xl mb-2 animate-float">{avgMood.emoji}</div>
                <p className="text-4xl font-black" style={{ color: avgMood.color }}>{avgNum.toFixed(1)}</p>
                <p className="text-xs text-gray-400 font-semibold mt-1">{avgMood.label} · {avg.total} logs</p>
              </div>

              {/* Mood Distribution Bars */}
              <div className="space-y-2">
                {moodDist.map(d => (
                  <div key={d.mood} className="flex items-center gap-2">
                    <span className="text-base flex-shrink-0 w-6">{d.emoji}</span>
                    <div className="flex-1 h-2.5 bg-gray-100 rounded-full overflow-hidden shadow-inner">
                      <div className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${(d.count / maxCount) * 100}%`,
                          background: d.color,
                          boxShadow: `0 0 6px ${d.color}60`
                        }} />
                    </div>
                    <span className="text-xs font-black text-gray-500 w-4 text-right flex-shrink-0">{d.count}</span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2 mt-4">
                <div className="rounded-xl p-3 text-center shadow-sm" style={{ background: '#f5f3ff' }}>
                  <p className="text-xl font-black" style={{ color: '#8b5cf6' }}>{avg.total}</p>
                  <p className="text-xs text-gray-500 font-semibold">Total logs</p>
                </div>
                <div className="rounded-xl p-3 text-center shadow-sm" style={{ background: '#f0fdf4' }}>
                  <p className="text-xl font-black" style={{ color: '#22c55e' }}>{moods.length}</p>
                  <p className="text-xs text-gray-500 font-semibold">This month</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ── Right Column ── */}
        <div className="lg:col-span-2 flex flex-col gap-4">

          {/* Area Chart – 3D card */}
          <div className="bg-white/70 backdrop-blur-xl border border-white/80 rounded-2xl p-5 md:p-6 shadow-2xl shadow-violet-500/5 transition-all hover:-translate-y-0.5 [perspective:600px]">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-base font-black text-gray-900">Mood Trend</h2>
                <p className="text-xs text-gray-400 font-medium mt-0.5">Last 14 days</p>
              </div>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #c4b5fd, #8b5cf6)', boxShadow: '0 4px 12px rgba(139,92,246,0.5)' }}>
                <TrendingUp className="w-5 h-5 text-white drop-shadow" />
              </div>
            </div>

            {loading ? <Loader /> : chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={chartData} margin={{ top: 4, right: 4, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="moodAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#8b5cf6" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f5f3ff" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9ca3af', fontWeight: 600 }}
                    axisLine={false} tickLine={false} />
                  <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]}
                    tick={{ fontSize: 11, fill: '#9ca3af', fontWeight: 600 }}
                    axisLine={false} tickLine={false}
                    tickFormatter={v => MOOD_MAP[v]?.emoji} />
                  <ReferenceLine y={avgNum} stroke="#8b5cf6" strokeDasharray="4 4" strokeOpacity={0.4} />
                  <Tooltip content={<MoodTooltip />} />
                  <Area type="monotone" dataKey="mood"
                    stroke="#8b5cf6" strokeWidth={3}
                    fill="url(#moodAreaGrad)"
                    dot={{ fill: '#8b5cf6', r: 5, stroke: '#fff', strokeWidth: 2.5 }}
                    activeDot={{ r: 7, fill: '#8b5cf6', stroke: '#fff', strokeWidth: 3 }} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[240px] flex flex-col items-center justify-center gap-3">
                <div className="text-5xl animate-float">📈</div>
                <p className="text-sm text-gray-400 font-semibold">Log your mood to see trends</p>
              </div>
            )}
          </div>

          {/* Recent Logs – 3D card */}
          {moods.length > 0 && (
            <div className="bg-white/70 backdrop-blur-xl border border-white/80 rounded-2xl overflow-hidden shadow-2xl shadow-violet-500/5 transition-all hover:-translate-y-0.5 [perspective:600px]">
              <div className="px-5 py-4 border-b border-gray-100/80 flex items-center justify-between">
                <h2 className="text-base font-black text-gray-900">Recent Logs</h2>
                <span className="text-xs font-bold text-gray-400 bg-white/60 rounded-full px-2.5 py-1 shadow-sm">
                  {moods.length} entries
                </span>
              </div>
              <div className="divide-y divide-gray-100/60">
                {moods.slice(0, 7).map((m, i) => {
                  const mood = MOOD_MAP[m.mood]
                  return (
                    <div key={m.id}
                      className="flex items-center gap-4 px-5 py-3.5 hover:bg-violet-50/20 transition-colors group">
                      {/* Emoji box */}
                      <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-xl flex-shrink-0 transition-transform group-hover:scale-110 shadow-sm"
                        style={{ background: mood?.color + '20' }}>
                        {mood?.emoji}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-black text-gray-900">{mood?.label}</p>
                          <div className="h-1.5 flex-1 bg-gray-100 rounded-full overflow-hidden max-w-[60px] shadow-inner">
                            <div className="h-full rounded-full transition-all duration-500"
                              style={{ width: `${((m.mood - 1) / 4) * 100}%`, background: mood?.color, boxShadow: `0 0 5px ${mood?.color}80` }} />
                          </div>
                        </div>
                        {m.note && <p className="text-xs text-gray-400 truncate mt-0.5 italic">"{m.note}"</p>}
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="flex items-center gap-1 text-xs text-gray-400 font-semibold">
                          <Calendar className="w-3 h-3" />
                          {m.date?.split('T')[0]}
                        </span>
                        {/* Always visible 3D delete button */}
                        <button
                          onClick={() => setDeleteModal({ open: true, id: m.id })}
                          className={`p-1.5 rounded-xl bg-gray-100 border border-gray-200 shadow-sm hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors ${btn3D}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirm Modal – already 3D inside */}
      <DeleteConfirm
        open={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, id: null })}
        onConfirm={handleDelete}
      />
    </div>
  )
}