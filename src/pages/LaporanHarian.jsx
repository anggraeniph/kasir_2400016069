import { useState, useEffect } from 'react'
import { getDailyReport, getProducts, getTransactionDetails, getTransactions } from '../lib/db'
import { formatRupiah, todayISO, todayString, fullDateTimeString } from '../lib/format'
import Modal from '../components/Modal'

export default function LaporanHarian() {
  const [report, setReport] = useState(null)
  const [detail, setDetail] = useState(null)
  const [detailTxn, setDetailTxn] = useState(null)

  useEffect(() => {
    setReport(getDailyReport(todayISO()))
  }, [])

  function showDetail(txnId) {
    const details = getTransactionDetails(txnId)
    const txn = getTransactions().find(t => t.id === txnId)
    if (txn) {
      setDetailTxn(txn)
      setDetail(details)
    }
  }

  function getStockBadge(qty) {
    if (qty <= 0) return <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-700">Habis</span>
    if (qty <= 5) return <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-700">Menipis</span>
    return <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700">Aman</span>
  }

  const products = getProducts()

  return (
    <div className="h-full flex flex-col">
      <h2 className="text-xl font-bold mb-4">Laporan Harian</h2>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="text-sm text-slate-500 mb-1">Total Omzet Hari Ini</div>
          <div className="text-2xl font-bold text-emerald-600">
            {report ? formatRupiah(report.total) : 'Rp 0'}
          </div>
          <div className="text-xs text-slate-400 mt-1">{todayString()}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="text-sm text-slate-500 mb-1">Jumlah Transaksi</div>
          <div className="text-2xl font-bold text-slate-900">{report ? report.count : 0}</div>
          <div className="text-xs text-slate-400 mt-1">transaksi hari ini</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="text-sm text-slate-500 mb-1">Rata-rata Transaksi</div>
          <div className="text-2xl font-bold text-slate-900">
            {report && report.count > 0 ? formatRupiah(Math.round(report.total / report.count)) : 'Rp 0'}
          </div>
          <div className="text-xs text-slate-400 mt-1">per transaksi</div>
        </div>
      </div>

      {/* Daily transaction table */}
      <div className="text-sm font-semibold text-slate-700 mb-2">Daftar Transaksi Hari Ini</div>
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden mb-6">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="text-left px-4 py-3 font-semibold text-slate-600">Waktu</th>
              <th className="text-left px-4 py-3 font-semibold text-slate-600">Kasir</th>
              <th className="text-left px-4 py-3 font-semibold text-slate-600">Total</th>
              <th className="text-left px-4 py-3 font-semibold text-slate-600">Item</th>
              <th className="text-left px-4 py-3 font-semibold text-slate-600">Detail</th>
            </tr>
          </thead>
          <tbody>
            {!report || report.transactions.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center text-slate-400 py-8">Tidak ada data</td>
              </tr>
            ) : (
              report.transactions.map(t => (
                <tr key={t.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="px-4 py-3">
                    {new Date(t.transaction_date).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className="px-4 py-3">{t.user_name}</td>
                  <td className="px-4 py-3">{formatRupiah(t.total_amount)}</td>
                  <td className="px-4 py-3">{(() => { const d = getTransactionDetails(t.id); return d.reduce((s, i) => s + i.quantity, 0); })()}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => showDetail(t.id)}
                      className="px-3 py-1 bg-slate-600 hover:bg-slate-700 text-white rounded text-xs font-medium transition-colors cursor-pointer"
                    >
                      Lihat
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Stock table */}
      <div className="text-sm font-semibold text-slate-700 mb-2">Sisa Stok Semua Produk</div>
      <div className="flex-1 overflow-y-auto">
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Nama Barang</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Sisa Stok</th>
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

      {/* Transaction detail modal */}
      {detail && detailTxn && (
        <Modal onClose={() => { setDetail(null); setDetailTxn(null); }}>
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-lg">Detail Transaksi</h3>
              <button onClick={() => { setDetail(null); setDetailTxn(null); }} className="text-slate-400 hover:text-slate-600 text-2xl leading-none cursor-pointer">&times;</button>
            </div>
            <div className="space-y-2 text-sm mb-4">
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Waktu</span>
                <span className="font-medium">{fullDateTimeString(detailTxn.transaction_date)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Kasir</span>
                <span className="font-medium">{detailTxn.user_name}</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-slate-500">Total</span>
                <span className="font-bold">{formatRupiah(detailTxn.total_amount)}</span>
              </div>
            </div>
            <div className="text-sm font-semibold text-slate-700 mb-2">Item yang Dibeli</div>
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="text-left px-3 py-2 font-semibold text-slate-600">Produk</th>
                  <th className="text-left px-3 py-2 font-semibold text-slate-600">Jumlah</th>
                  <th className="text-left px-3 py-2 font-semibold text-slate-600">Harga</th>
                  <th className="text-left px-3 py-2 font-semibold text-slate-600">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {detail.map(d => {
                  const prod = products.find(p => p.id === d.product_id)
                  return (
                    <tr key={d.id} className="border-b border-slate-100">
                      <td className="px-3 py-2">{prod ? prod.name : 'Produk #' + d.product_id}</td>
                      <td className="px-3 py-2">{d.quantity}</td>
                      <td className="px-3 py-2">{formatRupiah(d.unit_price)}</td>
                      <td className="px-3 py-2">{formatRupiah(d.subtotal)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <div className="mt-4">
              <button onClick={() => { setDetail(null); setDetailTxn(null); }} className="px-4 py-2 bg-slate-600 hover:bg-slate-700 text-white rounded-lg text-sm font-medium transition-colors cursor-pointer">
                Tutup
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
