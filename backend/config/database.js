const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = process.env.DB_PATH || path.join(__dirname, '../docverify.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database', err.message);
  } else {
    console.log('Connected to the SQLite database.');
  }
});

// Setup Initial Tables
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    uuid TEXT UNIQUE,
    email TEXT UNIQUE,
    password_hash TEXT,
    role TEXT,
    full_name TEXT,
    organization_name TEXT,
    is_active BOOLEAN
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS documents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    uuid TEXT UNIQUE,
    user_id INTEGER,
    file_name TEXT,
    file_path TEXT,
    file_size INTEGER,
    file_type TEXT,
    document_hash TEXT,
    document_type TEXT,
    issue_date TEXT,
    expiry_date TEXT,
    status TEXT,
    blockchain_tx_id TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS blockchain_ledger (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    block_id INTEGER,
    previous_hash TEXT,
    document_hash TEXT,
    document_id INTEGER,
    issued_by TEXT,
    data TEXT,
    current_hash TEXT,
    signature TEXT,
    verified BOOLEAN,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);
  
  db.run(`CREATE TABLE IF NOT EXISTS verifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    document_id INTEGER,
    verifier_id INTEGER,
    verification_result TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);
});

// Mock pool object mimicking pg for compatibility
const pool = {
  query: (text, params) => {
    return new Promise((resolve, reject) => {
      text = text.replace(/\$(\d+)/g, '?'); // Convert $1, $2 to ? for sqlite
      
      if (text.trim().toUpperCase().startsWith('SELECT') || text.trim().toUpperCase().startsWith('PRAGMA')) {
        db.all(text, params || [], (err, rows) => {
          if (err) return reject(err);
          resolve({ rows });
        });
      } else {
        // Includes RETURNING workaround
        const isReturning = text.includes('RETURNING');
        db.run(text, params || [], function(err) {
          if (err) return reject(err);
          
          if (isReturning) {
            // Get the last inserted row if it's an insert
            let returningQuery = 'SELECT * FROM ' + text.match(/INSERT INTO ([a-zA-Z_]+)/i)?.[1] + ' WHERE id = ?';
            if (text.toUpperCase().includes('UPDATE')) {
                 returningQuery = 'SELECT * FROM ' + text.match(/UPDATE ([a-zA-Z_]+)/i)?.[1] + ' WHERE id = ?';
            }
            db.get(returningQuery, [this.lastID], (err, row) => {
              if (err) return reject(err);
              resolve({ rows: [row], rowCount: this.changes });
            });
          } else {
            resolve({ rows: [], rowCount: this.changes });
          }
        });
      }
    });
  }
};

module.exports = pool;
