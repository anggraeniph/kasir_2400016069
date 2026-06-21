import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { findUser, setSession, getSession } from '../lib/db'

export default function Login() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [credError, setCredError] = useState('')

  // Redirect if already logged in
  if (getSession()) {
    navigate('/transaksi', { replace: true })
    return null
  }

  function handleSubmit(e) {
    e.preventDefault()
    const newErrors = {}
    setCredError('')

    if (!username.trim()) newErrors.username = 'Username harus diisi.'
    if (!password.trim()) newErrors.password = 'Password harus diisi.'

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    setErrors({})
    const user = findUser(username.trim(), password.trim())
    if (!user) {
      setCredError('Username atau password salah.')
      return
    }

    setSession(user)
    navigate('/transaksi', { replace: true })
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🏪</div>
          <h1 className="text-2xl font-bold text-slate-900">Aplikasi Kasir Toko</h1>
          <p className="text-sm text-slate-500 mt-1">Sistem Point of Sale</p>
        </div>
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-5" noValidate>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Username <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              className={`w-full px-3 py-2.5 rounded-lg border text-sm transition-colors outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 ${
                errors.username ? 'border-red-400 bg-red-50' : 'border-slate-300'
              }`}
              placeholder="Masukkan username"
              autoFocus
            />
            {errors.username && <p className="text-red-500 text-xs mt-1">{errors.username}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Password <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className={`w-full px-3 py-2.5 rounded-lg border text-sm transition-colors outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 ${
                errors.password ? 'border-red-400 bg-red-50' : 'border-slate-300'
              }`}
              placeholder="Masukkan password"
            />
            {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
          </div>
          {credError && (
            <p className="text-red-500 text-sm text-center">{credError}</p>
          )}
          <button
            type="submit"
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-medium rounded-lg text-sm transition-colors cursor-pointer"
          >
            Masuk
          </button>
        </form>
      </div>
    </div>
  )
}
