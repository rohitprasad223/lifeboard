import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Home, Zap } from 'lucide-react'
import { useEffect, useState } from 'react'

export default function NotFound() {
  const navigate = useNavigate()
  const [count, setCount] = useState(10)

  useEffect(() => {
    const t = setInterval(() => {
      setCount(c => {
        if (c <= 1) { clearInterval(t); navigate('/dashboard'); return 0 }
        return c - 1
      })
    }, 1000)
    return () => clearInterval(t)
  }, [])

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #f5f3ff 0%, #fdf2f8 50%, #f5f3ff 100%)' }}>

      {/* BG blobs */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full blur-3xl opacity-20 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #8b5cf6, transparent)' }} />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full blur-3xl opacity-20 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #ec4899, transparent)' }} />

      <div className="relative z-10 text-center max-w-md animate-scale-in">

        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #a78bfa, #8b5cf6)', boxShadow: '0 4px 14px rgba(139,92,246,0.4)' }}>
            <Zap className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-black text-gray-900">LifeBoard</span>
        </div>

        {/* 404 */}
        <div className="mb-6">
          <p className="text-8xl md:text-9xl font-black leading-none mb-2 animate-float"
            style={{
              background: 'linear-gradient(135deg, #a78bfa, #8b5cf6, #ec4899)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text'
            }}>
            404
          </p>
          <div className="text-5xl mb-4 animate-float" style={{ animationDelay: '0.3s' }}>🤔</div>
          <h1 className="text-2xl font-black text-gray-900 mb-2">Page Not Found</h1>
          <p className="text-gray-500 text-sm font-medium leading-relaxed">
            This page doesn't exist in your Life Dashboard.<br />
            Redirecting to dashboard in <strong className="text-purple-600">{count}s</strong>
          </p>
        </div>

        {/* Countdown ring */}
        <div className="flex justify-center mb-8">
          <div className="relative w-16 h-16">
            <svg className="w-16 h-16" viewBox="0 0 64 64" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="32" cy="32" r="28" strokeWidth="4" fill="none" stroke="#ede9fe" />
              <circle cx="32" cy="32" r="28" strokeWidth="4" fill="none"
                stroke="#8b5cf6" strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 28}`}
                strokeDashoffset={`${2 * Math.PI * 28 * (1 - count / 10)}`}
                style={{ transition: 'stroke-dashoffset 1s linear' }} />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-sm font-black text-purple-600">{count}</span>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button onClick={() => navigate(-1)}
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-semibold text-sm hover:bg-white transition-all">
            <ArrowLeft className="w-4 h-4" /> Go Back
          </button>
          <Link to="/dashboard"
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-white font-bold text-sm transition-all"
            style={{ background: 'linear-gradient(135deg, #a78bfa, #8b5cf6)', boxShadow: '0 4px 14px rgba(139,92,246,0.4)' }}>
            <Home className="w-4 h-4" /> Go to Dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}