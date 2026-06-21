import { useEffect } from 'react'
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { initSeed, getSession } from './lib/db'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import Login from './pages/Login'
import Transaksi from './pages/Transaksi'
import Stok from './pages/Stok'
import LaporanHarian from './pages/LaporanHarian'
import LaporanBulanan from './pages/LaporanBulanan'
import NotFound from './pages/NotFound'

export default function App() {
  const navigate = useNavigate()

  useEffect(() => {
    initSeed()
  }, [])

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/transaksi" replace />} />
        <Route path="transaksi" element={<Transaksi />} />
        <Route path="stok" element={<Stok />} />
        <Route path="laporan/harian" element={<LaporanHarian />} />
        <Route path="laporan/bulanan" element={<LaporanBulanan />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
