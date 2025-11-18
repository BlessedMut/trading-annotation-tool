const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'trading-annotations.db');
const db = new Database(dbPath);

// Initialize database schema
db.exec(`
  CREATE TABLE IF NOT EXISTS datasets (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    timeframe TEXT,
    instrument TEXT,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS candle_data (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    dataset_id TEXT NOT NULL,
    time TEXT NOT NULL,
    open REAL NOT NULL,
    high REAL NOT NULL,
    low REAL NOT NULL,
    close REAL NOT NULL,
    volume REAL,
    FOREIGN KEY (dataset_id) REFERENCES datasets(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS annotations (
    id TEXT PRIMARY KEY,
    dataset_id TEXT NOT NULL,
    entry_price REAL NOT NULL,
    entry_time TEXT NOT NULL,
    entry_time_end TEXT,
    take_profit_price REAL NOT NULL,
    stop_loss_price REAL NOT NULL,
    direction TEXT NOT NULL CHECK(direction IN ('long', 'short')),
    notes TEXT,
    tags TEXT,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    FOREIGN KEY (dataset_id) REFERENCES datasets(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS templates (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    rr_ratio REAL NOT NULL,
    tp_offset_pips REAL,
    sl_offset_pips REAL,
    tp_offset_percent REAL,
    sl_offset_percent REAL,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS user_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT NOT NULL,
    before_state TEXT,
    after_state TEXT,
    timestamp INTEGER NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_candle_dataset ON candle_data(dataset_id);
  CREATE INDEX IF NOT EXISTS idx_annotation_dataset ON annotations(dataset_id);
  CREATE INDEX IF NOT EXISTS idx_history_timestamp ON history(timestamp);
`);

console.log('Database initialized at:', dbPath);

module.exports = db;
