import { useNavigate } from 'react-router-dom'
import { getSession } from '../lib/db'

export default function NotFound() {
  const navigate = useNavigate()
  const session = getSession()

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="text-6xl mb-4">🔍</div>
        <h1 className="text-4xl font-bold text-slate-900 mb-2">404</h1>
        <p className="text-lg text-slate-600 mb-1">Halaman Tidak Ditemukan</p>
        <p className="text-sm text-slate-400 mb-6">Halaman yang Anda cari tidak tersedia atau telah dipindahkan.</p>
        <button
          onClick={() => navigate(session ? '/transaksi' : '/login')}
          className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium transition-colors cursor-pointer"
        >
          Kembali ke Beranda
        </button>
      </div>
    </div>
  )
}
