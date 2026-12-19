const jwt = require('jsonwebtoken');
const { readDb } = require('../utils/db');

const JWT_SECRET = process.env.JWT_SECRET || 'pos-dev-secret';

function authRequired(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Missing bearer token' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const db = readDb();
    const user = db.users.find((u) => u.id === payload.sub && u.active);
    if (!user) return res.status(401).json({ message: 'Invalid or inactive user' });
    req.user = { id: user.id, username: user.username, role: user.role, name: user.name };
    next();
  } catch (e) {
    return res.status(401).json({ message: 'Invalid token' });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: 'Unauthenticated' });
    if (!roles.includes(req.user.role)) return res.status(403).json({ message: 'Forbidden: insufficient role' });
    next();
  };
}

function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role, username: user.username }, JWT_SECRET, { expiresIn: '12h' });
}

module.exports = { authRequired, requireRole, signToken, JWT_SECRET };
