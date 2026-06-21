import { useState, useEffect, useRef, useCallback } from 'react'
import { getProducts, getSession, saveTransaction } from '../lib/db'
import { formatRupiah } from '../lib/format'
import Modal from '../components/Modal'

export default function Transaksi() {
  const [products, setProducts] = useState([])
  const [search, setSearch] = useState('')
  const [cart, setCart] = useState([])
  const [amountPaid, setAmountPaid] = useState('')
  const [showPayment, setShowPayment] = useState(false)
  const [showReceipt, setShowReceipt] = useState(false)
  const [lastTxn, setLastTxn] = useState(null)
  const session = getSession()
  const payInputRef = useRef(null)
  const searchRef = useRef(null)

  useEffect(() => { setProducts(getProducts()) }, [])

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  )

  const cartTotal = cart.reduce((sum, item) => sum + item.qty * item.price, 0)
  const paidNum = parseInt(amountPaid) || 0
  const change = paidNum - cartTotal
  const canPay = cart.length > 0 && paidNum >= cartTotal
  const canConfirm = cart.length > 0 && paidNum >= cartTotal

  function addToCart(id) {
    setCart(prev => {
      const existing = prev.find(item => item.id === id)
      if (existing) {
        const prod = products.find(p => p.id === id)
        if (existing.qty >= prod.stock_quantity) return prev
        return prev.map(item => item.id === id ? { ...item, qty: item.qty + 1 } : item)
      }
      const prod = products.find(p => p.id === id)
      if (!prod || prod.stock_quantity <= 0) return prev
      return [...prev, { id: prod.id, name: prod.name, price: prod.price, qty: 1, maxQty: prod.stock_quantity }]
    })
  }

  function adjustQty(id, delta) {
    setCart(prev => prev.map(item => {
      if (item.id !== id) return item
      const newQty = item.qty + delta
      if (newQty <= 0) return null
      if (newQty > item.maxQty) return item
      return { ...item, qty: newQty }
    }).filter(Boolean))
  }

  function removeFromCart(id) {
    setCart(prev => prev.filter(item => item.id !== id))
  }

  function clearCart() {
    setCart([])
    setAmountPaid('')
    setShowPayment(false)
  }

  function openPayment() {
    if (cart.length === 0) return
    setShowPayment(true)
    setAmountPaid('')
    setTimeout(() => payInputRef.current?.focus(), 100)
  }

  function completeTransaction() {
    if (!canConfirm) return
    const txn = saveTransaction(cartTotal, paidNum, change, cart, session?.full_name || 'Kasir')
    setLastTxn({ ...txn, items: [...cart] })
    setShowPayment(false)
    setCart([])
    setAmountPaid('')
    setShowReceipt(true)
    setTimeout(() => window.print(), 300)
  }

  // Keyboard shortcuts
  useEffect(() => {
    function handleKey(e) {
      if (e.key === 'F2') {
        e.preventDefault()
        searchRef.current?.focus()
      }
      if (e.key === 'F9' || (e.ctrlKey && (e.key === 'b' || e.key === 'B'))) {
        e.preventDefault()
        if (cart.length > 0 && paidNum >= cartTotal) openPayment()
      }
      if (e.key === 'Enter' && showPayment) {
        e.preventDefault()
        completeTransaction()
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [cart, paidNum, showPayment, cartTotal])

  function getStockBadge(qty) {
    if (qty <= 0) return <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-700">Habis</span>
    if (qty <= 5) return <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-700">Menipis</span>
    return <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700">Aman</span>
  }

  function handlePaymentInput(e) {
    const val = e.target.value.replace(/\D/g, '')
    setAmountPaid(val)
  }

  // Clear search on route change
  useEffect(() => {
    setSearch('')
    setCart([])
    setAmountPaid('')
    setShowPayment(false)
    setShowReceipt(false)
  }, [])

  return (
    <div className="h-full flex flex-col">
      {/* Receipt hidden print area */}
      {showReceipt && lastTxn && (
        <div id="receipt-area" className="fixed top-0 left-0 w-[300px] bg-white p-4 text-xs leading-relaxed" style={{ zIndex: -1 }}>
          <div style={{ textAlign: 'center', marginBottom: 12 }}>
            <div style={{ fontWeight: 700, fontSize: 16 }}>🏪 Kasir Toko</div>
            <div style={{ color: '#64748B' }}>Jl. Contoh No. 123</div>
            <div style={{ color: '#64748B' }}>Telp: 0812-3456-7890</div>
            <hr style={{ margin: '8px 0', border: 'none', borderTop: '1px dashed #CBD5E1' }} />
          </div>
          {lastTxn.items.map((item, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span>{item.name} x{item.qty}</span>
              <span>{formatRupiah(item.qty * item.price)}</span>
            </div>
          ))}
          <hr style={{ margin: '8px 0', border: 'none', borderTop: '1px dashed #CBD5E1' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
            <span>Total</span>
            <span>{formatRupiah(lastTxn.total_amount)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Bayar</span>
            <span>{formatRupiah(lastTxn.amount_paid)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Kembalian</span>
            <span>{formatRupiah(lastTxn.change_amount)}</span>
          </div>
          <hr style={{ margin: '8px 0', border: 'none', borderTop: '1px dashed #CBD5E1' }} />
          <div style={{ textAlign: 'center', color: '#64748B' }}>
            <div>{new Date(lastTxn.transaction_date).toLocaleString('id-ID')}</div>
            <div>Kasir: {lastTxn.user_name}</div>
            <div style={{ marginTop: 4 }}>Terima kasih telah berbelanja!</div>
          </div>
        </div>
      )}

      {/* Main layout: Product grid + Cart sidebar */}
      <div className="flex-1 flex flex-col lg:flex-row gap-4 min-h-0">
        {/* Product grid */}
        <div className="flex-1 flex flex-col min-h-0">
          <div className="flex items-center gap-3 mb-4">
            <div className="relative flex-1 max-w-sm">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                ref={searchRef}
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                placeholder="Cari produk... (F2)"
              />
            </div>
            <span className="text-xs text-slate-400 hidden sm:block">F2: Cari</span>
          </div>

          {filtered.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-slate-400 text-sm">
              Produk tidak ditemukan
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 content-start">
              {filtered.map(p => (
                <button
                  key={p.id}
                  onClick={() => addToCart(p.id)}
                  disabled={p.stock_quantity <= 0}
                  className="bg-white rounded-lg border border-slate-200 p-3 text-left hover:shadow-sm transition-shadow disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  <div className="font-medium text-sm text-slate-900 mb-1 truncate">{p.name}</div>
                  <div className="text-emerald-600 font-bold text-sm mb-1.5">{formatRupiah(p.price)}</div>
                  <div className="flex items-center justify-between">
                    {getStockBadge(p.stock_quantity)}
                    {p.stock_quantity > 0 && p.stock_quantity <= 5 && (
                      <span className="text-xs text-slate-400">sisa {p.stock_quantity}</span>
                    )}
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); addToCart(p.id); }}
                    disabled={p.stock_quantity <= 0}
                    className="mt-2 w-full py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white text-xs font-medium rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    Tambah ke Keranjang
                  </button>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Cart panel */}
        <div className="w-full lg:w-80 bg-white rounded-xl border border-slate-200 flex flex-col shadow-sm">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
            <h3 className="font-semibold text-sm">Keranjang</h3>
            {cart.length > 0 && (
              <button onClick={clearCart} className="text-xs text-red-500 hover:text-red-700 cursor-pointer">
                Kosongkan
              </button>
            )}
          </div>

          <div className={`flex-1 overflow-y-auto px-4 py-2 space-y-2 ${cart.length > 0 ? 'cart-scroll' : ''}`}>
            {cart.length === 0 ? (
              <div className="text-center text-slate-400 text-sm py-8">
                Keranjang masih kosong
              </div>
            ) : (
              cart.map((item, idx) => (
                <div key={item.id} className="flex items-center gap-2 bg-slate-50 rounded-lg p-2.5">
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{item.name}</div>
                    <div className="text-xs text-slate-500">{formatRupiah(item.price)}</div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => adjustQty(item.id, -1)}
                      className="w-7 h-7 flex items-center justify-center rounded bg-white border border-slate-300 text-sm font-medium hover:bg-slate-100 cursor-pointer"
                    >
                      -
                    </button>
                    <span className="w-8 text-center text-sm font-medium">{item.qty}</span>
                    <button
                      onClick={() => adjustQty(item.id, 1)}
                      disabled={item.qty >= item.maxQty}
                      className="w-7 h-7 flex items-center justify-center rounded bg-white border border-slate-300 text-sm font-medium hover:bg-slate-100 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                    >
                      +
                    </button>
                  </div>
                  <div className="text-sm font-semibold w-20 text-right">{formatRupiah(item.qty * item.price)}</div>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="text-slate-400 hover:text-red-500 p-1 cursor-pointer"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="border-t border-slate-200 p-4 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-500">Total</span>
              <span className="text-xl font-bold text-slate-900">{formatRupiah(cartTotal)}</span>
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Jumlah Bayar</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">Rp</span>
                <input
                  ref={payInputRef}
                  type="text"
                  inputMode="numeric"
                  value={amountPaid}
                  onChange={handlePaymentInput}
                  className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  placeholder="0"
                />
              </div>
              {paidNum > 0 && paidNum < cartTotal && (
                <p className="text-red-500 text-xs mt-1">Kurang {formatRupiah(cartTotal - paidNum)}</p>
              )}
            </div>
            <button
              onClick={openPayment}
              disabled={!canPay}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 disabled:bg-slate-300 text-white font-medium rounded-lg text-sm transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              Bayar
            </button>
            <p className="text-xs text-slate-400 text-center">F9/Ctrl+B: Bayar</p>
          </div>
        </div>
      </div>

      {/* Payment confirmation modal */}
      {showPayment && (
        <Modal onClose={() => setShowPayment(false)}>
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-lg">Konfirmasi Pembayaran</h3>
              <button onClick={() => setShowPayment(false)} className="text-slate-400 hover:text-slate-600 text-2xl leading-none cursor-pointer">&times;</button>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-2">
                <span className="text-slate-500">Total Belanja</span>
                <span className="font-bold text-emerald-600">{formatRupiah(cartTotal)}</span>
              </div>
              <div className="flex justify-between py-2 border-t border-slate-100">
                <span className="text-slate-500">Jumlah Bayar</span>
                <span className="font-semibold">{formatRupiah(paidNum)}</span>
              </div>
              <div className="flex justify-between py-2 border-t border-slate-100">
                <span className="text-slate-500">Kembalian</span>
                <span className="font-bold text-lg text-slate-900">{formatRupiah(change)}</span>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowPayment(false)} className="flex-1 py-2.5 bg-slate-600 hover:bg-slate-700 text-white rounded-lg text-sm font-medium transition-colors cursor-pointer">
                Batal
              </button>
              <button onClick={completeTransaction} className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium transition-colors cursor-pointer">
                Cetak Struk & Selesai
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
