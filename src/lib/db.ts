/**
 * MySQL connection pool using mysql2/promise.
 * A single pool is reused across all serverless function invocations
 * via module-level caching (globalThis pattern for Next.js hot-reload safety).
 */
import mysql, { Pool, PoolOptions } from 'mysql2/promise';

const poolConfig: PoolOptions = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'login_dashboard',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000,
  charset: 'utf8mb4',
  timezone: '+00:00',
};

// Persist the pool across Next.js hot-module-reloads in development
const globalForDb = global as typeof global & { dbPool?: Pool };

export const pool: Pool =
  globalForDb.dbPool ?? (globalForDb.dbPool = mysql.createPool(poolConfig));

/**
 * Execute a parameterized query and return typed rows.
 */
export async function query<T = unknown>(
  sql: string,
  params?: unknown[]
): Promise<T[]> {
  const [rows] = await pool.execute(sql, params);
  return rows as T[];
}

/**
 * Execute a parameterized query and return the first matching row, or null.
 */
export async function queryOne<T = unknown>(
  sql: string,
  params?: unknown[]
): Promise<T | null> {
  const rows = await query<T>(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

/**
 * Lightweight helper for INSERT / UPDATE / DELETE that returns affected rows.
 */
export async function execute(
  sql: string,
  params?: unknown[]
): Promise<{ affectedRows: number; insertId: number }> {
  const [result] = await pool.execute(sql, params);
  const res = result as { affectedRows: number; insertId: number };
  return { affectedRows: res.affectedRows, insertId: res.insertId };
}
