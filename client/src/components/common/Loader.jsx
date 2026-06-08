export default function Loader({ text = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <div className="relative w-12 h-12">
        {/* Outer ring */}
        <div className="absolute inset-0 rounded-full border-2 border-purple-100" />
        {/* Spinning ring */}
        <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-purple-500 animate-spin" />
        {/* Inner dot */}
        <div className="absolute inset-3 rounded-full animate-pulse"
          style={{ background: 'linear-gradient(135deg, #a78bfa, #8b5cf6)' }} />
      </div>
      <p className="text-sm font-semibold text-gray-400">{text}</p>
    </div>
  )
}