import "server-only";

import { Pool, types } from "pg";

// Keep DATE columns as "YYYY-MM-DD" strings. The default parser turns them into
// JS Dates at local midnight, which shifts the day depending on the server's time zone.
types.setTypeParser(1082, (value: string) => value);

type GlobalDatabaseState = typeof globalThis & {
  __laYuntaPool?: Pool;
  __laYuntaSchemaPromise?: Promise<void>;
};

const globalState = globalThis as GlobalDatabaseState;

function getConnectionString() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("DATABASE_URL no esta configurada.");
  }

  return connectionString;
}

function getPool() {
  if (!globalState.__laYuntaPool) {
    const connectionString = getConnectionString();

    globalState.__laYuntaPool = new Pool({
      connectionString,
      ssl: connectionString.includes("neon.tech") ? { rejectUnauthorized: false } : undefined,
    });
  }

  return globalState.__laYuntaPool;
}

async function ensureSchema() {
  if (!globalState.__laYuntaSchemaPromise) {
    const pool = getPool();

    globalState.__laYuntaSchemaPromise = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS outings (
          id UUID PRIMARY KEY,
          slug TEXT NOT NULL UNIQUE,
          milonga_name TEXT NOT NULL,
          neighborhood TEXT NOT NULL,
          milonga_address TEXT NOT NULL DEFAULT '',
          date DATE NOT NULL,
          class_time TIME NOT NULL,
          has_exhibition BOOLEAN NOT NULL DEFAULT TRUE,
          has_live_orchestra BOOLEAN NOT NULL DEFAULT TRUE,
          description_en TEXT NOT NULL DEFAULT '',
          description_es TEXT NOT NULL DEFAULT '',
          description_pt TEXT NOT NULL DEFAULT '',
          meeting_point_name TEXT NOT NULL DEFAULT '',
          meeting_point_address TEXT NOT NULL DEFAULT '',
          meeting_point_url TEXT NOT NULL DEFAULT '',
          published BOOLEAN NOT NULL DEFAULT FALSE,
          cancelled_at TIMESTAMPTZ,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);

      await pool.query(`
        CREATE INDEX IF NOT EXISTS outings_date_idx ON outings (date)
      `);

      await pool.query(`
        CREATE TABLE IF NOT EXISTS bookings (
          id UUID PRIMARY KEY,
          outing_id UUID NOT NULL REFERENCES outings(id) ON DELETE CASCADE,
          name TEXT NOT NULL,
          email TEXT NOT NULL,
          party_size INTEGER NOT NULL CHECK (party_size > 0),
          dance_level TEXT NOT NULL,
          locale TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'booked',
          confirmed_count INTEGER,
          token TEXT NOT NULL UNIQUE,
          booking_email_sent BOOLEAN NOT NULL DEFAULT FALSE,
          attendance_requested_at TIMESTAMPTZ,
          responded_at TIMESTAMPTZ,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);

      await pool.query(`
        CREATE INDEX IF NOT EXISTS bookings_outing_idx ON bookings (outing_id)
      `);
    })().catch((error) => {
      // Let the next request retry instead of caching the failure forever.
      globalState.__laYuntaSchemaPromise = undefined;
      throw error;
    });
  }

  await globalState.__laYuntaSchemaPromise;
}

export async function query<Row extends Record<string, unknown>>(
  text: string,
  values: unknown[] = [],
) {
  await ensureSchema();
  return getPool().query<Row>(text, values);
}
