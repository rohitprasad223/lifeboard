import { useEffect, useState, useMemo } from 'react'
import { expenseAPI } from '../../api'
import { formatCurrency, formatDate, CAT_COLORS } from '../../utils/helpers'
import toast from 'react-hot-toast'
import Modal from '../../components/common/Modal'
import Loader from '../../components/common/Loader'
import EmptyState from '../../components/common/EmptyState'
import {
  Plus, Pencil, Trash2, Filter, TrendingDown, TrendingUp,
  Pizza, Car, ScrollText, ShoppingCart, Activity,
  Gamepad2, GraduationCap, MoreHorizontal, Wallet, X, Sparkles,
  CalendarDays, ChevronDown, SlidersHorizontal, Zap
} from 'lucide-react'

const CATS = ['Food','Transport','Bills','Shopping','Health','Entertainment','Education','Other']
const CAT_ICONS = {
  Food: Pizza,
  Transport: Car,
  Bills: ScrollText,
  Shopping: ShoppingCart,
  Health: Activity,
  Entertainment: Gamepad2,
  Education: GraduationCap,
  Other: MoreHorizontal   // ✅ Fixed
}
const EMPTY_FORM = { amount:'', category:'Food', description:'', date: new Date().toISOString().split('T')[0] }

// Helper: group expenses by date relative to today
function groupExpensesByDate(items) {
  const today = new Date()
  const todayStr = today.toISOString().split('T')[0]
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)
  const yesterdayStr = yesterday.toISOString().split('T')[0]
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
  const startOfMonthStr = startOfMonth.toISOString().split('T')[0]

  const groups = { Today: [], Yesterday: [], 'This Month': [], Older: [] }
  items.forEach(item => {
    const d = item.date?.split('T')[0] || ''
    if (d === todayStr) groups['Today'].push(item)
    else if (d === yesterdayStr) groups['Yesterday'].push(item)
    else if (d >= startOfMonthStr) groups['This Month'].push(item)
    else groups['Older'].push(item)
  })
  return Object.fromEntries(
    Object.entries(groups).filter(([, items]) => items.length > 0)
  )
}

// Helper: last 7 days daily totals (for sparkline)
function getLast7DaysDailyTotals(items) {
  const totals = Array(7).fill(0)
  const today = new Date()
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    const dateStr = d.toISOString().split('T')[0]
    totals[6 - i] = items
      .filter(item => item.date?.split('T')[0] === dateStr)
      .reduce((sum, item) => sum + parseFloat(item.amount || 0), 0)
  }
  return totals
}

// Tiny SVG Sparkline
function MiniSparkline({ data, color = '#7c3aed', height = 24, width = 80 }) {
  if (!data || data.length === 0) return null
  const max = Math.max(...data, 1)
  const points = data.map((v, i) => `${(i / (data.length - 1)) * width},${height - (v / max) * height}`).join(' ')
  return (
    <svg className="inline-block" width={width} height={height} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  )
}

export default function Expenses() {
  const [items,   setItems]   = useState([])
  const [loading, setLoading] = useState(true)
  const [modal,   setModal]   = useState(false)
  const [editing, setEditing] = useState(null)
  const [form,    setForm]    = useState(EMPTY_FORM)
  const [filter,  setFilter]  = useState({ category:'', from:'', to:'' })
  const [saving,  setSaving]  = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [quickAmount, setQuickAmount] = useState('')
  const [quickCat, setQuickCat] = useState('Food')

  const load = () => {
    setLoading(true)
    expenseAPI.getAll(filter).then(r => setItems(r.data)).finally(() => setLoading(false))
  }
  useEffect(load, [filter])

  const openAdd  = () => { setEditing(null); setForm(EMPTY_FORM); setModal(true) }
  const openEdit = (item) => {
    setEditing(item)
    setForm({ amount: item.amount, category: item.category, description: item.description || '', date: item.date?.split('T')[0] })
    setModal(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.amount || !form.date) return toast.error('Amount and date required.')
    setSaving(true)
    try {
      if (editing) { await expenseAPI.update(editing.id, form); toast.success('Updated!') }
      else         { await expenseAPI.create(form);              toast.success('Expense added!') }
      setModal(false); load()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed.') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this expense?')) return
    try { await expenseAPI.remove(id); toast.success('Deleted.'); load() }
    catch { toast.error('Failed.') }
  }

  const handleQuickAdd = async () => {
    if (!quickAmount || isNaN(quickAmount) || parseFloat(quickAmount) <= 0) return toast.error('Enter a valid amount')
    try {
      await expenseAPI.create({
        amount: quickAmount,
        category: quickCat,
        date: new Date().toISOString().split('T')[0],
        description: ''
      })
      toast.success('Expense added!')
      setQuickAmount('')
      load()
    } catch { toast.error('Failed.') }
  }

  // Computed stats
  const total   = items.reduce((s, i) => s + parseFloat(i.amount || 0), 0)
  const highest = items.length ? Math.max(...items.map(i => parseFloat(i.amount))) : 0
  const categoriesCount = [...new Set(items.map(i => i.category))].length
  const dailyTotals = useMemo(() => getLast7DaysDailyTotals(items), [items])
  const groupedExpenses = useMemo(() => groupExpensesByDate(items), [items])

  const activeFilterCount = [filter.category, filter.from, filter.to].filter(Boolean).length

  const CategoryIcon = ({ cat }) => {
    const IconComponent = CAT_ICONS[cat] || MoreHorizontal
    return <IconComponent className="w-4 h-4" />
  }

  // 3D button base style
  const btn3D = "relative select-none active:translate-y-[2px] active:shadow-none transition-all duration-100 ease-out shadow-[0_5px_0_0_rgba(0,0,0,0.15)] hover:shadow-[0_4px_0_0_rgba(0,0,0,0.15)] active:shadow-[0_0px_0_0_rgba(0,0,0,0)]"

  return (
    <div className="animate-fade-in space-y-6 pb-20 sm:pb-0">
      {/* ----- 3D Glass Header ----- */}
      <div className="relative overflow-hidden rounded-2xl bg-white/60 backdrop-blur-xl border border-white/60 shadow-2xl shadow-violet-500/10 p-6 sm:p-8 transition-all duration-300 hover:shadow-violet-500/20 hover:-translate-y-1 [perspective:800px]">
        <div className="absolute top-0 right-0 w-36 h-36 bg-gradient-to-bl from-emerald-300/30 to-violet-300/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-rose-200/20 to-transparent rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold bg-gradient-to-r from-gray-900 via-gray-800 to-gray-700 bg-clip-text text-transparent drop-shadow-sm">
              Expenses
            </h1>
            <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
              <Sparkles className="w-4 h-4 text-violet-500 drop-shadow" />
              Track every rupee with style
            </p>
          </div>
          <button
            onClick={openAdd}
            className={`group inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-b from-violet-500 to-purple-700 text-white rounded-xl font-semibold ${btn3D} shadow-purple-600/40 hover:shadow-purple-600/50`}
          >
            <Plus className="w-4 h-4 transition-transform group-hover:rotate-90 duration-200" />
            Add Expense
          </button>
        </div>
      </div>

      {/* ----- Quick Add Bar (3D card) ----- */}
    {/*  <div className="bg-white/70 backdrop-blur-xl border border-white/80 rounded-2xl shadow-2xl shadow-gray-300/20 p-4 animate-fade-up [perspective:600px] hover:-translate-y-0.5 transition-transform">
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[120px]">
            <label className="text-xs font-semibold text-gray-500 mb-1 block">Amount</label>
            <input
              type="number" step="0.01" min="0"
              className="w-full bg-white/90 border border-gray-200 rounded-xl px-3 py-2 text-gray-900 font-bold outline-none focus:ring-2 focus:ring-violet-400/40 shadow-inner"
              placeholder="₹ 0.00"
              value={quickAmount}
              onChange={e => setQuickAmount(e.target.value)}
            />
          </div>
          <div className="w-36">
            <label className="text-xs font-semibold text-gray-500 mb-1 block">Category</label>
            <select
              className="w-full bg-white/90 border border-gray-200 rounded-xl px-3 py-2 text-gray-900 font-medium outline-none focus:ring-2 focus:ring-violet-400/40 shadow-inner"
              value={quickCat}
              onChange={e => setQuickCat(e.target.value)}
            >
              {CATS.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <button
            onClick={handleQuickAdd}
            className={`inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-b from-emerald-400 to-emerald-600 text-white rounded-xl font-semibold text-sm ${btn3D} shadow-emerald-600/40`}
          >
            <Zap className="w-4 h-4" /> Add
          </button>
        </div>
      </div>*/}

      {/* ----- Summary Cards with 3D hover ----- */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total Spent */}
        <div className="group relative bg-white/70 backdrop-blur-md border border-white/80 rounded-2xl p-4 shadow-xl shadow-violet-500/10 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-violet-500/20 animate-fade-up [perspective:400px] hover:[transform:rotateX(2deg)] cursor-default">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-violet-100/60 to-transparent rounded-full blur-xl opacity-50" />
          <div className="relative">
            <div className="flex items-center justify-between mb-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white shadow-md shadow-violet-500/30">
                <Wallet className="w-4 h-4 drop-shadow" />
              </div>
              <span className="text-xs font-medium text-gray-400">This week</span>
            </div>
            <p className="text-2xl font-extrabold text-gray-900 drop-shadow-sm">{formatCurrency(total)}</p>
            <p className="text-xs text-gray-500 font-medium mt-0.5">Total spent</p>
            <div className="mt-2">
              <MiniSparkline data={dailyTotals} color="#8b5cf6" height={20} width={70} />
            </div>
          </div>
        </div>

        {/* Transactions */}
        <div className="group relative bg-white/70 backdrop-blur-md border border-white/80 rounded-2xl p-4 shadow-xl shadow-blue-500/10 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-blue-500/20 animate-fade-up [perspective:400px] hover:[transform:rotateX(2deg)] cursor-default" style={{animationDelay:'0.05s'}}>
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-blue-100/60 to-transparent rounded-full blur-xl opacity-50" />
          <div className="relative">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center text-white shadow-md shadow-blue-500/30 mb-2">
              <ScrollText className="w-4 h-4 drop-shadow" />
            </div>
            <p className="text-2xl font-extrabold text-gray-900">{items.length}</p>
            <p className="text-xs text-gray-500 font-medium mt-0.5">Transactions</p>
          </div>
        </div>

        {/* Highest */}
        <div className="group relative bg-white/70 backdrop-blur-md border border-white/80 rounded-2xl p-4 shadow-xl shadow-rose-500/10 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-rose-500/20 animate-fade-up [perspective:400px] hover:[transform:rotateX(2deg)] cursor-default" style={{animationDelay:'0.1s'}}>
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-rose-100/60 to-transparent rounded-full blur-xl opacity-50" />
          <div className="relative">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center text-white shadow-md shadow-rose-500/30 mb-2">
              <TrendingUp className="w-4 h-4 drop-shadow" />
            </div>
            <p className="text-2xl font-extrabold text-gray-900">{formatCurrency(highest)}</p>
            <p className="text-xs text-gray-500 font-medium mt-0.5">Highest spend</p>
          </div>
        </div>

        {/* Categories */}
        <div className="group relative bg-white/70 backdrop-blur-md border border-white/80 rounded-2xl p-4 shadow-xl shadow-amber-500/10 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-amber-500/20 animate-fade-up [perspective:400px] hover:[transform:rotateX(2deg)] cursor-default" style={{animationDelay:'0.15s'}}>
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-amber-100/60 to-transparent rounded-full blur-xl opacity-50" />
          <div className="relative">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white shadow-md shadow-amber-500/30 mb-2">
              <SlidersHorizontal className="w-4 h-4 drop-shadow" />
            </div>
            <p className="text-2xl font-extrabold text-gray-900">{categoriesCount}</p>
            <p className="text-xs text-gray-500 font-medium mt-0.5">Categories</p>
          </div>
        </div>
      </div>

      {/* ----- 3D Filter Bar ----- */}
      <div className="bg-white/70 backdrop-blur-xl border border-white/80 rounded-2xl shadow-2xl shadow-gray-300/20 p-4 animate-fade-up" style={{animationDelay:'0.2s'}}>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 text-sm font-semibold text-gray-700 bg-white rounded-xl px-3 py-1.5 border border-gray-200/80 shadow-sm hover:bg-gray-50 transition-colors ${btn3D}`}
          >
            <Filter className="w-4 h-4" />
            Filters
            {activeFilterCount > 0 && (
              <span className="ml-1 bg-violet-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center shadow">
                {activeFilterCount}
              </span>
            )}
            <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
          </button>

          {filter.category && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-violet-100 text-violet-700 border border-violet-200 shadow-sm">
              <CategoryIcon cat={filter.category} />
              {filter.category}
              <button onClick={() => setFilter({...filter, category:''})} className="ml-0.5 hover:text-violet-900"><X className="w-3 h-3" /></button>
            </span>
          )}
          {filter.from && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700 border border-blue-200 shadow-sm">
              <CalendarDays className="w-3 h-3" />
              From {filter.from}
              <button onClick={() => setFilter({...filter, from:''})} className="ml-0.5 hover:text-blue-900"><X className="w-3 h-3" /></button>
            </span>
          )}
          {filter.to && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700 border border-emerald-200 shadow-sm">
              <CalendarDays className="w-3 h-3" />
              To {filter.to}
              <button onClick={() => setFilter({...filter, to:''})} className="ml-0.5 hover:text-emerald-900"><X className="w-3 h-3" /></button>
            </span>
          )}
          {activeFilterCount > 0 && (
            <button
              onClick={() => setFilter({category:'', from:'', to:''})}
              className="text-xs text-gray-500 hover:text-gray-700 underline underline-offset-2"
            >
              Clear all
            </button>
          )}
        </div>

        <div className={`transition-all duration-300 overflow-hidden ${showFilters ? 'max-h-40 mt-4 opacity-100' : 'max-h-0 opacity-0'}`}>
          <div className="flex flex-wrap gap-3 items-end pt-2 border-t border-gray-100/80">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Category</label>
              <select className="input bg-white/90 border border-gray-200 rounded-xl px-3 py-1.5 text-sm shadow-inner" value={filter.category}
                onChange={e => setFilter({...filter, category: e.target.value})}>
                <option value="">All Categories</option>
                {CATS.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">From</label>
              <input type="date" className="input bg-white/90 border border-gray-200 rounded-xl px-3 py-1.5 text-sm shadow-inner" value={filter.from}
                onChange={e => setFilter({...filter, from: e.target.value})} />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">To</label>
              <input type="date" className="input bg-white/90 border border-gray-200 rounded-xl px-3 py-1.5 text-sm shadow-inner" value={filter.to}
                onChange={e => setFilter({...filter, to: e.target.value})} />
            </div>
          </div>
        </div>
      </div>

      {/* ----- Expense List ----- */}
      {loading ? <Loader /> : items.length === 0 ? (
        <EmptyState icon="💸" title="No expenses found" subtitle="Add your first expense to start tracking."
          action={<button onClick={openAdd} className={`btn-primary ${btn3D} bg-gradient-to-b from-violet-500 to-purple-600 text-white px-5 py-2 rounded-xl font-semibold shadow-purple-600/40`}>Add Expense</button>} />
      ) : (
        <div className="space-y-4">
          {Object.entries(groupedExpenses).map(([group, groupItems], groupIdx) => (
            <div key={group} className="animate-fade-up" style={{animationDelay: `${0.25 + groupIdx * 0.05}s`}}>
              <h3 className="text-sm font-bold text-gray-500 mb-3 flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-gray-400" />
                {group}
                <span className="text-xs font-normal text-gray-400 ml-1">({groupItems.length})</span>
              </h3>
              <div className="bg-white/70 backdrop-blur-xl border border-white/80 rounded-2xl shadow-2xl shadow-gray-300/20 overflow-hidden">
                {/* Mobile cards – edit/delete always visible */}
                <div className="divide-y divide-gray-100/60 sm:hidden">
                  {groupItems.map((item, i) => {
                    const catColor = CAT_COLORS[item.category] || '#94a3b8'
                    const Icon = CAT_ICONS[item.category] || MoreHorizontal
                    return (
                      <div key={item.id} className="p-4 hover:bg-gray-50/80 transition-all duration-200 animate-fade-up" style={{animationDelay: `${i * 0.03}s`}}>
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md"
                              style={{ background: catColor + '25', color: catColor }}>
                              <Icon className="w-5 h-5 drop-shadow-sm" />
                            </div>
                            <div>
                              <p className="text-sm font-bold text-gray-900">{formatCurrency(item.amount)}</p>
                              <p className="text-xs text-gray-400">{item.description || item.category}</p>
                              <p className="text-xs text-gray-400 mt-0.5">{formatDate(item.date)}</p>
                            </div>
                          </div>
                          {/* Always visible action buttons */}
                          <div className="flex gap-1.5">
                            <button onClick={() => openEdit(item)} className={`p-2 rounded-xl bg-gray-100 border border-gray-200 shadow-sm hover:bg-violet-50 text-gray-500 hover:text-violet-600 transition-colors ${btn3D}`}>
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleDelete(item.id)} className={`p-2 rounded-xl bg-gray-100 border border-gray-200 shadow-sm hover:bg-rose-50 text-gray-500 hover:text-rose-600 transition-colors ${btn3D}`}>
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>

                {/* Desktop table – always visible actions */}
                <div className="hidden sm:block overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-100/80 bg-white/40 backdrop-blur-sm">
                        {['Date','Category','Description','Amount','Actions'].map(h => (
                          <th key={h} className="text-left px-5 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100/60">
                      {groupItems.map((item, i) => {
                        const catColor = CAT_COLORS[item.category] || '#94a3b8'
                        const Icon = CAT_ICONS[item.category] || MoreHorizontal
                        return (
                          <tr key={item.id} className="group hover:bg-white/60 transition-all duration-200 animate-fade-up"
                            style={{animationDelay: `${i * 0.03}s`}}>
                            <td className="px-5 py-3.5 text-sm text-gray-500 font-medium">{formatDate(item.date)}</td>
                            <td className="px-5 py-3.5">
                              <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full shadow-sm"
                                style={{ background: catColor + '20', color: catColor }}>
                                <Icon className="w-3 h-3 drop-shadow-sm" />
                                {item.category}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-sm text-gray-600">{item.description || '—'}</td>
                            <td className="px-5 py-3.5 text-sm font-extrabold text-gray-900 drop-shadow-sm">{formatCurrency(item.amount)}</td>
                            <td className="px-5 py-3.5">
                              <div className="flex items-center gap-1.5">
                                <button onClick={() => openEdit(item)} className={`p-1.5 rounded-lg bg-gray-100 border border-gray-200 shadow-sm hover:bg-violet-50 text-gray-500 hover:text-violet-600 transition-colors ${btn3D}`}>
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button onClick={() => handleDelete(item.id)} className={`p-1.5 rounded-lg bg-gray-100 border border-gray-200 shadow-sm hover:bg-rose-50 text-gray-500 hover:text-rose-600 transition-colors ${btn3D}`}>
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
            </div>
          ))}
        </div>
      )}

      {/* ----- Modal with 3D buttons ----- */}
      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Expense' : 'Add Expense'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-gray-500 mb-1 block">Amount (₹)</label>
              <input
                type="number" step="0.01" min="0"
                className="w-full bg-white/90 border border-gray-200 rounded-xl px-4 py-2.5 text-gray-900 font-bold outline-none focus:ring-2 focus:ring-violet-400/40 shadow-inner"
                placeholder="0.00"
                value={form.amount}
                onChange={e => setForm({...form, amount: e.target.value})}
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 mb-1 block">Category</label>
              <select className="w-full bg-white/90 border border-gray-200 rounded-xl px-4 py-2.5 text-gray-900 font-medium outline-none focus:ring-2 focus:ring-violet-400/40 shadow-inner"
                value={form.category}
                onChange={e => setForm({...form, category: e.target.value})}>
                {CATS.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1 block">Description</label>
            <input
              className="w-full bg-white/90 border border-gray-200 rounded-xl px-4 py-2.5 text-gray-900 outline-none focus:ring-2 focus:ring-violet-400/40 shadow-inner"
              placeholder="What was this for?"
              value={form.description}
              onChange={e => setForm({...form, description: e.target.value})}
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1 block">Date</label>
            <input
              type="date"
              className="w-full bg-white/90 border border-gray-200 rounded-xl px-4 py-2.5 text-gray-900 outline-none focus:ring-2 focus:ring-violet-400/40 shadow-inner"
              value={form.date}
              onChange={e => setForm({...form, date: e.target.value})}
            />
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={() => setModal(false)} className={`flex-1 py-2.5 bg-gray-100 border border-gray-200 rounded-xl text-gray-700 font-semibold hover:bg-gray-200 transition-colors ${btn3D}`}>
              Cancel
            </button>
            <button type="submit" className={`flex-1 py-2.5 bg-gradient-to-b from-violet-500 to-purple-600 text-white rounded-xl font-semibold ${btn3D} shadow-purple-600/40`} disabled={saving}>
              {saving ? 'Saving...' : editing ? 'Update' : 'Add Expense'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}