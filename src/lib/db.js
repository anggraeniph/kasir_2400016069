import { SEED_USERS, SEED_PRODUCTS, NEXT_ID } from './seed';

const PREFIX = 'pos_';

function get(key) {
  try { return JSON.parse(localStorage.getItem(PREFIX + key)) || null; }
  catch { return null; }
}

function set(key, data) {
  localStorage.setItem(PREFIX + key, JSON.stringify(data));
}

let nextId = { ...NEXT_ID };

export function initSeed() {
  if (!get('users')) set('users', SEED_USERS);
  if (!get('products')) {
    set('products', SEED_PRODUCTS);
    set('next_id', NEXT_ID);
  } else {
    const ids = get('next_id') || NEXT_ID;
    nextId = ids;
  }
  if (!get('transactions')) set('transactions', []);
  if (!get('transaction_details')) set('transaction_details', []);
}

// Session
export function setSession(user) {
  set('session', { id: user.id, username: user.username, full_name: user.full_name, role: user.role });
}

export function getSession() {
  return get('session');
}

export function clearSession() {
  localStorage.removeItem(PREFIX + 'session');
}

// Users
export function findUser(username, password) {
  const users = get('users') || [];
  return users.find(u => u.username === username && u.password === password);
}

// Products
export function getProducts() {
  return get('products') || [];
}

export function getProduct(id) {
  return getProducts().find(p => p.id === id);
}

export function findProductByName(name) {
  return getProducts().find(p => p.name.toLowerCase() === name.trim().toLowerCase());
}

export function addProduct(name, price, stock) {
  const products = getProducts();
  const newProd = { id: nextId.product++, name: name.trim(), price, stock_quantity: stock };
  products.push(newProd);
  set('products', products);
  set('next_id', nextId);
  return newProd;
}

export function updateProductStock(id, newStock) {
  const products = getProducts();
  const idx = products.findIndex(p => p.id === id);
  if (idx === -1) return;
  products[idx].stock_quantity = newStock;
  set('products', products);
}

// Transactions
export function saveTransaction(totalAmount, amountPaid, changeAmount, items, cashierName) {
  const transactions = get('transactions') || [];
  const details = get('transaction_details') || [];
  const now = new Date();
  const txn = {
    id: nextId.transaction++,
    user_name: cashierName,
    total_amount: totalAmount,
    amount_paid: amountPaid,
    change_amount: changeAmount,
    transaction_date: now.toISOString(),
    status: 'completed',
  };
  transactions.push(txn);
  items.forEach(item => {
    details.push({
      id: nextId.detail++,
      transaction_id: txn.id,
      product_id: item.id,
      quantity: item.qty,
      unit_price: item.price,
      subtotal: item.qty * item.price,
    });
  });
  set('transactions', transactions);
  set('transaction_details', details);
  set('next_id', nextId);

  // Reduce stock
  const products = getProducts();
  items.forEach(item => {
    const p = products.find(pr => pr.id === item.id);
    if (p) p.stock_quantity = Math.max(0, p.stock_quantity - item.qty);
  });
  set('products', products);
  return txn;
}

export function getTransactions() {
  return get('transactions') || [];
}

export function getTransactionDetails(txnId) {
  const details = get('transaction_details') || [];
  return details.filter(d => d.transaction_id === txnId);
}

function countItems(txnId) {
  const details = get('transaction_details') || [];
  return details.filter(d => d.transaction_id === txnId).reduce((sum, d) => sum + d.quantity, 0);
}

// Reports
export function getDailyReport(dateStr) {
  const txns = getTransactions().filter(t => t.transaction_date.startsWith(dateStr));
  const total = txns.reduce((sum, t) => sum + t.total_amount, 0);
  return { total, count: txns.length, transactions: txns };
}

export function getMonthlyReport(year, month) {
  const prefix = `${year}-${String(month).padStart(2, '0')}`;
  const monthTxns = getTransactions().filter(t => t.transaction_date.startsWith(prefix));
  const total = monthTxns.reduce((sum, t) => sum + t.total_amount, 0);
  const itemCount = monthTxns.reduce((sum, t) => sum + countItems(t.id), 0);
  return { total, count: monthTxns.length, itemCount, transactions: monthTxns };
}

export function getAllMonthlyReports() {
  const txns = getTransactions();
  const months = {};
  txns.forEach(t => {
    const key = t.transaction_date.slice(0, 7);
    if (!months[key]) months[key] = { total: 0, count: 0, itemCount: 0 };
    months[key].total += t.total_amount;
    months[key].count += 1;
    months[key].itemCount += countItems(t.id);
  });
  return Object.entries(months).map(([key, data]) => ({
    year: parseInt(key.split('-')[0]),
    month: parseInt(key.split('-')[1]),
    ...data,
  })).sort((a, b) => b.year - a.year || b.month - a.month);
}
