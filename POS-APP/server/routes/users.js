const express = require('express');
const bcrypt = require('bcryptjs');
const { nanoid } = require('nanoid');
const { readDb, writeDb } = require('../utils/db');
const { authRequired, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(authRequired, requireRole('admin'));

router.get('/', (req, res) => {
  const db = readDb();
  const users = db.users.map(({ passwordHash, ...u }) => u);
  res.json(users);
});

router.post('/', (req, res) => {
  const { name, username, password, role } = req.body || {};
  if (!name || !username || !password || !role) {
    return res.status(400).json({ message: 'name, username, password, role are required' });
  }
  if (!['admin', 'cashier'].includes(role)) return res.status(400).json({ message: 'role must be admin or cashier' });
  const db = readDb();
  if (db.users.some((u) => u.username === username)) return res.status(409).json({ message: 'username already exists' });
  const user = {
    id: 'u_' + nanoid(8),
    name: String(name),
    username: String(username),
    passwordHash: bcrypt.hashSync(String(password), 10),
    role,
    active: true,
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  writeDb(db);
  const { passwordHash, ...safe } = user;
  res.status(201).json(safe);
});

router.patch('/:id', (req, res) => {
  const db = readDb();
  const idx = db.users.findIndex((u) => u.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'User not found' });
  const { name, role, active, password } = req.body || {};
  const current = db.users[idx];
  if (role && !['admin', 'cashier'].includes(role)) return res.status(400).json({ message: 'role must be admin or cashier' });
  const next = {
    ...current,
    name: name !== undefined ? String(name) : current.name,
    role: role !== undefined ? role : current.role,
    active: active !== undefined ? Boolean(active) : current.active,
  };
  if (password) next.passwordHash = bcrypt.hashSync(String(password), 10);
  db.users[idx] = next;
  writeDb(db);
  const { passwordHash, ...safe } = next;
  res.json(safe);
});

module.exports = router;
