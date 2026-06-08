export const formatCurrency = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(n)

export const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })

export const MOOD_MAP = {
  1: { emoji: '😞', label: 'Awful',   color: '#ef4444' },
  2: { emoji: '😕', label: 'Bad',     color: '#f97316' },
  3: { emoji: '😐', label: 'Okay',    color: '#eab308' },
  4: { emoji: '🙂', label: 'Good',    color: '#22c55e' },
  5: { emoji: '😊', label: 'Amazing', color: '#6366f1' },
}

export const CAT_COLORS = {
  Food:'#6366f1', Transport:'#8b5cf6', Bills:'#ec4899',
  Shopping:'#f59e0b', Health:'#10b981', Entertainment:'#3b82f6',
  Education:'#14b8a6', Other:'#94a3b8',
}

export const GRADIENTS = [
  '#6366f1','#8b5cf6','#ec4899','#f59e0b','#22c55e','#3b82f6','#14b8a6','#f43f5e'
]
