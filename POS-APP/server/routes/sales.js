const express = require('express');
const { nanoid } = require('nanoid');
const { readDb, writeDb } = require('../utils/db');
const { authRequired, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(authRequired);

function computeTotals(items, products) {
  const lines = [];
  let subtotal = 0;
  for (const item of items) {
    const product = products.find((p) => p.id === item.productId);
    if (!product) throw Object.assign(new Error(`Product not found: ${item.productId}`), { status: 400 });
    if (!product.active) throw Object.assign(new Error(`Product is inactive: ${product.name}`), { status: 400 });
    const qty = Number(item.qty);
    if (!Number.isInteger(qty) || qty <= 0) throw Object.assign(new Error('qty must be a positive integer'), { status: 400 });
    if (product.stock < qty) throw Object.assign(new Error(`Insufficient stock for ${product.name}`), { status: 400 });
    const lineTotal = Number(product.price) * qty;
    subtotal += lineTotal;
    lines.push({
      productId: product.id,
      name: product.name,
      sku: product.sku,
      price: Number(product.price),
      qty,
      lineTotal,
    });
  }
  return { lines, subtotal };
}

router.post('/', requireRole('admin', 'cashier'), (req, res) => {
  const { items, paymentMethod, amountPaid, discount, tax } = req.body || {};
  if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ message: 'items are required' });
  const method = paymentMethod || 'cash';
  if (method !== 'cash') return res.status(400).json({ message: 'Only cash payment is supported in this MVP' });

  const db = readDb();
  let computed;
  try {
    computed = computeTotals(items, db.products);
  } catch (e) {
    return res.status(e.status || 400).json({ message: e.message });
  }

  const discountAmount = Number(discount || 0);
  const taxAmount = Number(tax || 0);
  if (Number.isNaN(discountAmount) || discountAmount < 0) return res.status(400).json({ message: 'discount must be >= 0' });
  if (Number.isNaN(taxAmount) || taxAmount < 0) return res.status(400).json({ message: 'tax must be >= 0' });
  const total = Math.max(0, computed.subtotal - discountAmount + taxAmount);
  const paid = Number(amountPaid);
  if (Number.isNaN(paid) || paid < total) return res.status(400).json({ message: 'amountPaid must be >= total', total });

  // deduct stock
  for (const line of computed.lines) {
    const p = db.products.find((x) => x.id === line.productId);
    p.stock -= line.qty;
    p.updatedAt = new Date().toISOString();
  }

  const now = new Date().toISOString();
  const sale = {
    id: 's_' + nanoid(10),
    receiptNo: 'R-' + Date.now().toString().slice(-8) + '-' + Math.floor(Math.random() * 900 + 100),
    createdAt: now,
    cashier: { id: req.user.id, username: req.user.username, name: req.user.name, role: req.user.role },
    items: computed.lines,
    subtotal: computed.subtotal,
    discount: discountAmount,
    tax: taxAmount,
    total,
    payment: {
      method: 'cash',
      amountPaid: paid,
      change: Number((paid - total).toFixed(2)),
      status: 'paid',
    },
    status: 'completed',
  };
  db.sales.push(sale);
  writeDb(db);
  res.status(201).json(sale);
});

router.get('/', (req, res) => {
  const db = readDb();
  const { from, to, cashierId, limit } = req.query;
  let items = [...db.sales].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  if (from) items = items.filter((s) => new Date(s.createdAt) >= new Date(from));
  if (to) items = items.filter((s) => new Date(s.createdAt) <= new Date(to));
  if (cashierId) items = items.filter((s) => s.cashier && s.cashier.id === cashierId);
  if (limit) items = items.slice(0, Math.max(0, Number(limit) || 0));
  res.json(items);
});

router.get('/:id', (req, res) => {
  const db = readDb();
  const sale = db.sales.find((s) => s.id === req.params.id);
  if (!sale) return res.status(404).json({ message: 'Sale not found' });
  res.json(sale);
});

module.exports = router;
