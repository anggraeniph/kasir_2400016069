# Implementation Notes

## Overview

This document records design decisions, document conflicts encountered during Phase 2C–3, and the rationale for each resolution.

## Stack Decision

The prototype was initially built as vanilla HTML/CSS/JS (Phase 1–2C). For Phase 3 it was rewritten to React + Vite + Tailwind CSS + React Router to align with the modern stack requirement.

**Reasoning**: React provides component reusability (especially for the cart, modals, and tables), Tailwind v4 provides utility-first rapid styling matching the Design System tokens, and React Router handles hash-based SPA routing cleanly.

## Document Conflict Resolution

### 1. UC-004 Step 4: "Kategori" Field

| Document | Content |
|----------|---------|
| **SRS (F002)** | Fields: Nama Barang, Harga Jual, Kuantitas Stok Awal |
| **UC-004 User Flow** | Step 4: "Kasir mengisi kolom 'Kategori'" |

**Decision**: Follow the SRS. The Kategori field was **not implemented** because the SRS (SoT-1) does not include it in the Product entity, and the data model has no category attribute. This is likely a copy-paste error in the user flow document.

### 2. UC-002 Button Label: "Bayar & Cetak Struk" vs "Bayar"

| Document | Content |
|----------|---------|
| **UC-002 Step 8** | Button label: "Bayar" (opens confirmation dialog) |
| **UC-003 Trigger** | Button label: "Cetak Struk" or Enter on payment dialog |
| **Phase 1 prototype** | Button label: "Bayar & Cetak Struk" |

**Decision**: Changed the POS terminal main button to **"Bayar"** to match UC-002. The confirmation modal shows "Cetak Struk & Selesai" aligning with UC-003.

### 3. Keyboard Shortcut: F9 vs Ctrl+B

| Document | Content |
|----------|---------|
| **UC-002 Step 8** | "Ctrl+B" for payment |
| **Phase 1 prototype** | "F9" for payment |

**Decision**: Support **both** F9 and Ctrl+B, as F2 is already established for search focus and keeping F9 for muscle-memory users while adding Ctrl+B for spec compliance is non-breaking.

### 4. Ctrl+F / F2 for Search

| Document | Content |
|----------|---------|
| **UC-002 Step 1** | "Ctrl+F or F2" for search focus |
| **Phase 1 prototype** | F2 only |

**Decision**: Use **F2 only**. Ctrl+F is a reserved browser shortcut (native find). Overriding it would be a poor UX practice.

## Data Model Deviations

- Products use `stock_quantity` (not `stock` or `qty`) for consistency with the SRS data model.
- Transaction details store `unit_price` and `subtotal` explicitly for read-only reporting.
- No user roles beyond `kasir` are implemented (SRS only defines Kasir).
- No soft-delete or status flags on products (only `stock_quantity <= 0` indicates unavailability).

## Known Limitations

1. **No backend**: All data is localStorage. Page refresh or clearing localStorage resets the app.
2. **No pagination**: Product tables and transaction lists show all records.
3. **No online payment**: Payment is cash-only, captured as amount paid with change calculation.
4. **Receipt printing**: Uses `window.print()` with a hidden receipt div. Only works on the POS Terminal page after a transaction.
5. **No barcode scanning**: Products are selected by search + click, not barcode.
6. **No multi-branch/multi-user**: Single user (Kasir) on a single instance.
7. **Mobile sidebar**: Sidebar is toggleable on mobile but the POS grid layout is optimized for desktop/tablet.

## Testing

The prototype can be tested manually by:

1. Logging in with `kasir` / `kasir123`
2. Adding products to cart, adjusting quantities, and completing a payment
3. Checking stock management for the new product
4. Viewing daily and monthly reports (monthly requires seed transaction data)
5. Pressing F2, F9, Ctrl+B, Enter to verify keyboard shortcuts
