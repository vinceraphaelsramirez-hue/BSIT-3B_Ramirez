const express = require('express');
const { nanoid } = require('nanoid');
const { readDb, writeDb } = require('../utils/db');
const { authRequired, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(authRequired);

router.get('/', (req, res) => {
  const db = readDb();
  const { q, active } = req.query;
  let items = db.products;
  if (active !== undefined) items = items.filter((p) => String(p.active) === String(active));
  if (q) {
    const s = String(q).toLowerCase();
    items = items.filter((p) => p.name.toLowerCase().includes(s) || (p.sku || '').toLowerCase().includes(s));
  }
  res.json(items);
});

router.get('/:id', (req, res) => {
  const db = readDb();
  const item = db.products.find((p) => p.id === req.params.id);
  if (!item) return res.status(404).json({ message: 'Product not found' });
  res.json(item);
});

router.post('/', requireRole('admin'), (req, res) => {
  const { name, sku, price, stock, category, active } = req.body || {};
  if (!name || price === undefined || stock === undefined) {
    return res.status(400).json({ message: 'name, price, and stock are required' });
  }
  const db = readDb();
  const product = {
    id: 'p_' + nanoid(8),
    name: String(name),
    sku: sku ? String(sku) : '',
    price: Number(price),
    stock: Number(stock),
    category: category ? String(category) : 'General',
    active: active === undefined ? true : Boolean(active),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  if (Number.isNaN(product.price) || product.price < 0) return res.status(400).json({ message: 'price must be >= 0' });
  if (!Number.isInteger(product.stock) || product.stock < 0) return res.status(400).json({ message: 'stock must be an integer >= 0' });
  db.products.push(product);
  writeDb(db);
  res.status(201).json(product);
});

router.put('/:id', requireRole('admin'), (req, res) => {
  const db = readDb();
  const idx = db.products.findIndex((p) => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Product not found' });
  const current = db.products[idx];
  const { name, sku, price, stock, category, active } = req.body || {};
  const next = {
    ...current,
    name: name !== undefined ? String(name) : current.name,
    sku: sku !== undefined ? String(sku) : current.sku,
    price: price !== undefined ? Number(price) : current.price,
    stock: stock !== undefined ? Number(stock) : current.stock,
    category: category !== undefined ? String(category) : current.category,
    active: active !== undefined ? Boolean(active) : current.active,
    updatedAt: new Date().toISOString(),
  };
  if (!next.name) return res.status(400).json({ message: 'name is required' });
  if (Number.isNaN(next.price) || next.price < 0) return res.status(400).json({ message: 'price must be >= 0' });
  if (!Number.isInteger(next.stock) || next.stock < 0) return res.status(400).json({ message: 'stock must be an integer >= 0' });
  db.products[idx] = next;
  writeDb(db);
  res.json(next);
});

router.delete('/:id', requireRole('admin'), (req, res) => {
  const db = readDb();
  const idx = db.products.findIndex((p) => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Product not found' });
  const [removed] = db.products.splice(idx, 1);
  writeDb(db);
  res.json({ deleted: true, product: removed });
});

module.exports = router;
