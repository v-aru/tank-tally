import Database from 'better-sqlite3';
import path from 'path';

const db = new Database(path.join(__dirname, 'data', 'petrol.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS bills (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    station TEXT,
    litres REAL NOT NULL,
    amount REAL NOT NULL,
    currency TEXT NOT NULL,
    exchange_rate REAL NOT NULL,
    amount_eur REAL NOT NULL,
    receipt_image TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )
`);

export default db;
