export default function EmptyState({ icon, title, subtitle, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      {/* Icon container */}
      <div className="w-20 h-20 rounded-3xl flex items-center justify-center text-4xl mb-5 relative"
        style={{ background: 'linear-gradient(135deg, #f5f3ff, #fdf2f8)', boxShadow: '0 4px 20px rgba(139,92,246,0.08)' }}>
        <span className="animate-float">{icon}</span>
        {/* Decorative ring */}
        <div className="absolute inset-0 rounded-3xl border-2 border-purple-100" />
      </div>

      <h3 className="text-base font-black text-gray-800 mb-1.5">{title}</h3>
      <p className="text-sm text-gray-400 font-medium max-w-xs leading-relaxed mb-6">{subtitle}</p>

      {action && <div>{action}</div>}
    </div>
  )
}