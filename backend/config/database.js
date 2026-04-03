const { Pool } = require('pg');

// Use DATABASE_URL if available, otherwise fallback to individual params
const poolConfig = process.env.DATABASE_URL 
  ? { 
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false } // Required for Supabase connections
    }
  : {
      user: process.env.DB_USER || 'postgres',
      host: process.env.DB_HOST || 'localhost',
      database: process.env.DB_NAME || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      port: process.env.DB_PORT || 5432,
    };

const pool = new Pool(poolConfig);

pool.on('error', (err, client) => {
  console.error('Unexpected error on idle client', err);
  process.exit(-1);
});

// Setup Initial Tables
const initDB = async () => {
  try {
    const client = await pool.connect();
    
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        uuid TEXT UNIQUE,
        email TEXT UNIQUE,
        password_hash TEXT,
        role TEXT,
        full_name TEXT,
        organization_name TEXT,
        is_active BOOLEAN
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS documents (
        id SERIAL PRIMARY KEY,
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
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS blockchain_ledger (
        id SERIAL PRIMARY KEY,
        block_id INTEGER,
        previous_hash TEXT,
        document_hash TEXT,
        document_id INTEGER,
        issued_by TEXT,
        data TEXT,
        current_hash TEXT,
        signature TEXT,
        verified BOOLEAN,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    await client.query(`
      CREATE TABLE IF NOT EXISTS verifications (
        id SERIAL PRIMARY KEY,
        document_id INTEGER,
        verifier_id INTEGER,
        verification_result TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    client.release();
    console.log('Connected to the PostgreSQL database. Tables verified.');
  } catch (err) {
    console.error('Error initializing database setup:', err);
  }
};

initDB();

module.exports = pool;
