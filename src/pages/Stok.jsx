import { useState, useEffect } from 'react'
import { getProducts, addProduct, findProductByName } from '../lib/db'
import { formatRupiah } from '../lib/format'
import Modal from '../components/Modal'

export default function Stok() {
  const [products, setProducts] = useState([])
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ name: '', price: '', stock: '' })
  const [formErrors, setFormErrors] = useState({})

  useEffect(() => { setProducts(getProducts()) }, [])

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  )

  function openModal() {
    setForm({ name: '', price: '', stock: '' })
    setFormErrors({})
    setShowModal(true)
  }

  function handleSave(e) {
    e.preventDefault()
    const errors = {}

    if (!form.name.trim()) errors.name = 'Nama produk harus diisi.'
    const existing = findProductByName(form.name)
    if (existing) errors.name = 'Nama produk sudah ada.'
    const price = parseInt(form.price)
    if (!form.price || isNaN(price) || price < 0) errors.price = 'Harga harus lebih dari 0.'
    const stock = parseInt(form.stock)
    if (!form.stock || isNaN(stock) || stock < 0) errors.stock = 'Stok harus lebih dari 0.'

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }

    addProduct(form.name.trim(), price, stock)
    setShowModal(false)
    setProducts(getProducts())
  }

  function getStockBadge(qty) {
    if (qty <= 0) return <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-700">Habis</span>
    if (qty <= 5) return <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-700">Menipis</span>
    return <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700">Aman</span>
  }

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <h2 className="text-xl font-bold">Kelola Stok & Katalog</h2>
        <button onClick={openModal} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium transition-colors cursor-pointer">
          + Tambah Barang
        </button>
      </div>

      <div className="relative max-w-sm mb-4">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          placeholder="Cari barang..."
        />
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Nama Barang</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Harga Jual</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Sisa Stok</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center text-slate-400 py-8">Tidak ada data</td>
                </tr>
              ) : (
                filtered.map(p => (
                  <tr key={p.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium">{p.name}</td>
                    <td className="px-4 py-3">{formatRupiah(p.price)}</td>
                    <td className={`px-4 py-3 font-bold ${p.stock_quantity <= 0 ? 'text-red-500' : ''}`}>
                      {p.stock_quantity}
                    </td>
                    <td className="px-4 py-3">{getStockBadge(p.stock_quantity)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add product modal */}
      {showModal && (
        <Modal onClose={() => setShowModal(false)}>
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-lg">Tambah Produk Baru</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 text-2xl leading-none cursor-pointer">&times;</button>
            </div>
            <form onSubmit={handleSave} className="space-y-4" noValidate>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nama Barang <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  className={`w-full px-3 py-2.5 rounded-lg border text-sm outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 ${formErrors.name ? 'border-red-400 bg-red-50' : 'border-slate-300'}`}
                  placeholder="Masukkan nama produk"
                  autoFocus
                />
                {formErrors.name && <p className="text-red-500 text-xs mt-1">{formErrors.name}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Harga Jual <span className="text-red-500">*</span></label>
                <input
                  type="number"
                  value={form.price}
                  onChange={e => setForm({ ...form, price: e.target.value })}
                  className={`w-full px-3 py-2.5 rounded-lg border text-sm outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 ${formErrors.price ? 'border-red-400 bg-red-50' : 'border-slate-300'}`}
                  placeholder="0"
                  min="0"
                />
                {formErrors.price && <p className="text-red-500 text-xs mt-1">{formErrors.price}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Kuantitas Stok Awal <span className="text-red-500">*</span></label>
                <input
                  type="number"
                  value={form.stock}
                  onChange={e => setForm({ ...form, stock: e.target.value })}
                  className={`w-full px-3 py-2.5 rounded-lg border text-sm outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 ${formErrors.stock ? 'border-red-400 bg-red-50' : 'border-slate-300'}`}
                  placeholder="0"
                  min="0"
                />
                {formErrors.stock && <p className="text-red-500 text-xs mt-1">{formErrors.stock}</p>}
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2.5 bg-slate-600 hover:bg-slate-700 text-white rounded-lg text-sm font-medium transition-colors cursor-pointer">
                  Batal
                </button>
                <button type="submit" className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium transition-colors cursor-pointer">
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </Modal>
      )}
    </div>
  )
}
