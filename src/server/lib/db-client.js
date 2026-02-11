/**
 * Database connection helper
 * Supports both Cloudflare Workers (Hyperdrive) and Node.js/Bun environments
 */

import "dotenv/config"; // Tambahan: Paksa load .env biar aman

/**
 * Get database client based on environment
 * @param {import('hono').Context} c - Hono context
 * @returns {Promise<import('pg').Pool>} Database pool
 */
export async function getDbClient(c) {
  // 1. Cek Cloudflare Workers (Hyperdrive)
  if (c.env?.DB) {
    return c.env.DB;
  }

  const connectionString = c.env?.DATABASE_URL || process.env.DATABASE_URL;

  if (connectionString) {
    // In Wrangler dev mode or Local Bun, use node-postgres
    try {
      const pg = await import("pg");
      const { Pool } = pg.default || pg;

      // Create a connection pool using the found string
      const pool = new Pool({
        connectionString: connectionString,
        // Tambahan: SSL setting untuk Supabase biar gak ditolak
        ssl: { rejectUnauthorized: false },
      });

      return pool;
    } catch (error) {
      console.error("Failed to create database connection:", error);
      throw new Error(
        "Database connection not available. Please configure Hyperdrive binding or DATABASE_URL.",
      );
    }
  }

  // Throw error if still null
  console.error("DEBUG: c.env is", c.env);
  console.error(
    "DEBUG: process.env.DATABASE_URL is",
    process.env.DATABASE_URL ? "FOUND" : "MISSING",
  );

  throw new Error(
    "No database connection available. Running in Wrangler dev requires DATABASE_URL in .env or Hyperdrive binding.",
  );
}
