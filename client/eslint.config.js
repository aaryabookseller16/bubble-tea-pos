import { Pool } from 'pg'

// Prefer a single connection string via DB_URL. Example:
// postgres://user:pass@host:5432/dbname
const { DB_URL, DB_SSL } = process.env

// Default to SSL true for campus DBs that require TLS
const useSSL = String(DB_SSL ?? 'true').toLowerCase() === 'true'

/**
 * Centralized PG pool. SSL is enabled by default (with relaxed cert check)
 * because csce-315-db.engr.tamu.edu negotiates TLS. If you run locally against
 * a dockerized Postgres, set DB_SSL=false in server/.env.
 */
const pool = new Pool({
  connectionString: DB_URL,
  ssl: useSSL ? { rejectUnauthorized: false } : false,
})

export default pool

// Small helper for convenience if some modules import { query }
export const query = (text, params) => pool.query(text, params)
