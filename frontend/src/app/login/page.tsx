'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { apiFetch, setToken, setUser } from '@/lib/api'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('adamperna74@gmail.com')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const data = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })
      setToken(data.access_token)
      setUser(data.user)
      router.push('/dashboard')
    } catch (err: any) {
      setError(err.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0f1e] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-3 mb-8 justify-center">
          <div className="w-10 h-10 rounded-xl bg-[#f0c040] flex items-center justify-center">
            <span className="text-[#0a0f1e] font-bold text-lg">A</span>
          </div>
          <div>
            <p className="text-white font-bold text-lg leading-none">Adam OS</p>
            <p className="text-slate-400 text-xs">Executive Operating System</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="bg-[#111827] border border-slate-700 rounded-2xl p-8 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-[#1a2236] border border-slate-600 rounded-xl text-white text-sm focus:outline-none focus:border-[#f0c040] transition-colors"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-[#1a2236] border border-slate-600 rounded-xl text-white text-sm focus:outline-none focus:border-[#f0c040] transition-colors"
              required
            />
          </div>

          {error && (
            <div className="px-4 py-3 bg-red-900/30 border border-red-700 rounded-xl text-red-400 text-xs">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#f0c040] text-[#0a0f1e] font-bold rounded-xl hover:bg-[#e0b030] disabled:opacity-50 transition-colors"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="text-center text-slate-600 text-xs mt-6">
          Stoic Holdings · CH Projects · San Diego
        </p>
      </div>
    </div>
  )
}
