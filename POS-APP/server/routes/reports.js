const express = require('express');
const { readDb } = require('../utils/db');
const { authRequired, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(authRequired, requireRole('admin'));

function inRange(dateStr, from, to) {
  const d = new Date(dateStr);
  if (from && d < new Date(from)) return false;
  if (to && d > new Date(to)) return false;
  return true;
}

router.get('/summary', (req, res) => {
  const { from, to } = req.query;
  const db = readDb();
  const sales = db.sales.filter((s) => s.status === 'completed' && inRange(s.createdAt, from, to));
  const totalSales = sales.reduce((sum, s) => sum + Number(s.total || 0), 0);
  const transactions = sales.length;
  const itemsSold = sales.reduce((sum, s) => sum + s.items.reduce((a, i) => a + i.qty, 0), 0);
  const averageSale = transactions ? Number((totalSales / transactions).toFixed(2)) : 0;

  const byProduct = new Map();
  for (const s of sales) {
    for (const i of s.items) {
      const prev = byProduct.get(i.productId) || { productId: i.productId, name: i.name, sku: i.sku, qty: 0, revenue: 0 };
      prev.qty += i.qty;
      prev.revenue += i.lineTotal;
      byProduct.set(i.productId, prev);
    }
  }
  const topItems = [...byProduct.values()].sort((a, b) => b.qty - a.qty || b.revenue - a.revenue).slice(0, 10);

  res.json({
    range: { from: from || null, to: to || null },
    totals: { totalSales: Number(totalSales.toFixed(2)), transactions, itemsSold, averageSale },
    topItems,
  });
});

router.get('/daily', (req, res) => {
  const { from, to } = req.query;
  const db = readDb();
  const sales = db.sales.filter((s) => s.status === 'completed' && inRange(s.createdAt, from, to));
  const map = new Map();
  for (const s of sales) {
    const day = s.createdAt.slice(0, 10);
    const prev = map.get(day) || { date: day, totalSales: 0, transactions: 0, itemsSold: 0 };
    prev.totalSales += Number(s.total || 0);
    prev.transactions += 1;
    prev.itemsSold += s.items.reduce((a, i) => a + i.qty, 0);
    map.set(day, prev);
  }
  const days = [...map.values()].sort((a, b) => a.date.localeCompare(b.date)).map((d) => ({ ...d, totalSales: Number(d.totalSales.toFixed(2)) }));
  res.json({ range: { from: from || null, to: to || null }, days });
});

module.exports = router;
