import { useState, useEffect } from 'react'
import { getMonthlyReport, getAllMonthlyReports, getProducts } from '../lib/db'
import { formatRupiah } from '../lib/format'

const MONTH_NAMES = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember']

export default function LaporanBulanan() {
  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [report, setReport] = useState(null)
  const [allReports, setAllReports] = useState([])

  useEffect(() => {
    setReport(getMonthlyReport(year, month))
    setAllReports(getAllMonthlyReports())
  }, [year, month])

  function loadReport() {
    setReport(getMonthlyReport(year, month))
    setAllReports(getAllMonthlyReports())
  }

  const years = []
  const currentYear = new Date().getFullYear()
  for (let y = currentYear; y >= currentYear - 5; y--) years.push(y)

  function getStockBadge(qty) {
    if (qty <= 0) return <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-700">Habis</span>
    if (qty <= 5) return <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-700">Menipis</span>
    return <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700">Aman</span>
  }

  const filteredReports = allReports.filter(r => r.year === year && r.month === month)
  const products = getProducts()

  return (
    <div className="h-full flex flex-col">
      <h2 className="text-xl font-bold mb-4">Laporan Bulanan</h2>

      {/* Filter */}
      <div className="flex items-end gap-3 mb-4 flex-wrap">
        <div>
          <label className="block text-xs text-slate-500 mb-1">Bulan</label>
          <select
            value={month}
            onChange={e => setMonth(parseInt(e.target.value))}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 bg-white"
          >
            {MONTH_NAMES.map((name, i) => (
              <option key={i + 1} value={i + 1}>{name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-slate-500 mb-1">Tahun</label>
          <select
            value={year}
            onChange={e => setYear(parseInt(e.target.value))}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 bg-white"
          >
            {years.map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
        <button
          onClick={loadReport}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium transition-colors cursor-pointer"
        >
          Tampilkan
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="text-sm text-slate-500 mb-1">Total Pendapatan Bulan</div>
          <div className="text-2xl font-bold text-emerald-600">
            {report ? formatRupiah(report.total) : 'Rp 0'}
          </div>
          <div className="text-xs text-slate-400 mt-1">{MONTH_NAMES[month - 1]} {year}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="text-sm text-slate-500 mb-1">Total Transaksi</div>
          <div className="text-2xl font-bold text-slate-900">{report ? report.count : 0}</div>
          <div className="text-xs text-slate-400 mt-1">transaksi bulan ini</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="text-sm text-slate-500 mb-1">Rata-rata Bulanan</div>
          <div className="text-2xl font-bold text-slate-900">
            {report && report.count > 0 ? formatRupiah(Math.round(report.total / report.count)) : 'Rp 0'}
          </div>
          <div className="text-xs text-slate-400 mt-1">per transaksi</div>
        </div>
      </div>

      {/* Monthly recap table */}
      <div className="text-sm font-semibold text-slate-700 mb-2">Rekap Bulanan</div>
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden mb-6">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="text-left px-4 py-3 font-semibold text-slate-600">Bulan</th>
              <th className="text-left px-4 py-3 font-semibold text-slate-600">Transaksi</th>
              <th className="text-left px-4 py-3 font-semibold text-slate-600">Pendapatan</th>
              <th className="text-left px-4 py-3 font-semibold text-slate-600">Item Terjual</th>
            </tr>
          </thead>
          <tbody>
            {filteredReports.length === 0 || (report && report.count === 0) ? (
              <tr>
                <td colSpan={4} className="text-center text-slate-400 py-8">Tidak ada data</td>
              </tr>
            ) : (
              filteredReports.map(r => (
                <tr key={`${r.year}-${r.month}`} className="border-b border-slate-100">
                  <td className="px-4 py-3 font-medium">{MONTH_NAMES[r.month - 1]} {r.year}</td>
                  <td className="px-4 py-3">{r.count}</td>
                  <td className="px-4 py-3">{formatRupiah(r.total)}</td>
                  <td className="px-4 py-3">{r.itemCount}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Stock table */}
      <div className="text-sm font-semibold text-slate-700 mb-2">Status Stok Akhir Bulan</div>
      <div className="flex-1 overflow-y-auto">
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Nama Barang</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Stok Akhir</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Harga</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Status</th>
              </tr>
            </thead>
            <tbody>
              {[...products].sort((a, b) => a.stock_quantity - b.stock_quantity).map(p => (
                <tr key={p.id} className="border-b border-slate-100">
                  <td className="px-4 py-3 font-medium">{p.name}</td>
                  <td className={`px-4 py-3 font-bold ${p.stock_quantity <= 0 ? 'text-red-500' : ''}`}>
                    {p.stock_quantity}
                  </td>
                  <td className="px-4 py-3">{formatRupiah(p.price)}</td>
                  <td className="px-4 py-3">{getStockBadge(p.stock_quantity)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
