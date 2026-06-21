# Aplikasi Kasir Toko — POS System

A web-based Point of Sale (POS) frontend prototype for a small retail store ("Aplikasi Kasir Toko"). Built with **React, Vite, Tailwind CSS v4, React Router, and localStorage**.

## Quick Start

```bash
npm install
npm run dev
```

Then open `http://localhost:5173` in your browser.

## Login

| Username | Password  | Role  |
|----------|-----------|-------|
| `kasir`  | `kasir123`| Kasir |

## Features

- **POS Terminal** (`/transaksi`): Product catalog, search, cart management, payment confirmation, receipt printing via `window.print()`.
- **Kelola Stok** (`/stok`): View product inventory, add new products (with duplicate & negative value validation).
- **Laporan Harian** (`/laporan/harian`): KPI cards (omzet, transaction count, average), daily transaction list with detail drill-down, stock status with red indicators.
- **Laporan Bulanan** (`/laporan/bulanan`): KPI cards (omzet, total transactions, monthly average), monthly recap table, stock status, filter by month/year.

## Keyboard Shortcuts

| Key       | Action                     |
|-----------|----------------------------|
| `F2`      | Focus search field (POS)   |
| `F9`      | Open payment modal (POS)   |
| `Ctrl+B`  | Open payment modal (POS)   |
| `Enter`   | Confirm payment (modal)    |

## Data

All data is stored in `localStorage`. The app seeds the following on first load:

- 12 products (groceries & household items)
- 1 user account (`kasir` / `kasir123`)
- Empty transaction history

### Reset Data

To reset all data, run this in the browser DevTools console:

```js
Object.keys(localStorage).filter(k => k.startsWith('pos_')).forEach(k => localStorage.removeItem(k));
```

Then reload the page.

## Project Structure

```
├── index.html
├── vite.config.js
├── src/
│   ├── main.jsx          # Entry point
│   ├── App.jsx            # Routes
│   ├── index.css          # Tailwind + custom styles
│   ├── lib/
│   │   ├── db.js          # localStorage data layer
│   │   ├── format.js      # Formatters (Rupiah, dates)
│   │   └── seed.js        # Seed data
│   ├── components/
│   │   ├── Layout.jsx     # Sidebar + Topbar + Outlet
│   │   ├── Modal.jsx      # Reusable modal
│   │   └── ProtectedRoute.jsx  # Auth guard
│   └── pages/
│       ├── Login.jsx
│       ├── Transaksi.jsx
│       ├── Stok.jsx
│       ├── LaporanHarian.jsx
│       ├── LaporanBulanan.jsx
│       └── NotFound.jsx
├── docs/                  # Source of Truth documents
├── IMPLEMENTATION_NOTES.md
└── README.md
```

## Tech Stack

- [React 19](https://react.dev/)
- [Vite 8](https://vite.dev/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [React Router v7](https://reactrouter.com/)
- localStorage (no backend required)
