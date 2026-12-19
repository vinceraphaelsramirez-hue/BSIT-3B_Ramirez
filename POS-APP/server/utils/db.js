const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const DB_PATH = path.join(__dirname, '..', 'data', 'db.json');

function readDb() {
  const raw = fs.readFileSync(DB_PATH, 'utf8');
  return JSON.parse(raw);
}

function writeDb(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

function ensureSeedPasswords() {
  const db = readDb();
  let changed = false;
  const seeds = { admin: 'admin123', cashier: 'cashier123' };
  for (const user of db.users) {
    const plain = seeds[user.username];
    if (!plain) continue;
    // If hash doesn't match the known seed password, reset it (keeps Postman tests deterministic).
    const ok = user.passwordHash && bcrypt.compareSync(plain, user.passwordHash);
    if (!ok) {
      user.passwordHash = bcrypt.hashSync(plain, 10);
      changed = true;
    }
  }
  if (changed) writeDb(db);
}

module.exports = { DB_PATH, readDb, writeDb, ensureSeedPasswords };
