import "server-only";

import { Client, types } from "pg";

// Keep DATE columns as "YYYY-MM-DD" strings. The default parser turns them into
// JS Dates at local midnight, which shifts the day depending on the server's time zone.
types.setTypeParser(1082, (value: string) => value);

// On Cloudflare Workers a socket can't be shared between requests ("Cannot perform I/O on behalf of a
// different request"), so instead of a global pool every query opens its own connection and closes it.
// Use a pooled connection string (Neon's "-pooler" host or Cloudflare Hyperdrive) in production so this stays fast.

/** Set once the tables exist, so later queries skip the CREATE TABLE IF NOT EXISTS round trips. */
let schemaReady = false;

function getConnectionString() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("DATABASE_URL no esta configurada.");
  }

  return connectionString;
}

async function withClient<T>(run: (client: Client) => Promise<T>) {
  const connectionString = getConnectionString();
  const client = new Client({
    connectionString,
    ssl: connectionString.includes("neon.tech") ? { rejectUnauthorized: false } : undefined,
  });
  await client.connect();
  try {
    return await run(client);
  } finally {
    await client.end().catch(() => {});
  }
}

async function ensureSchema(client: Client) {
  if (schemaReady) {
    return;
  }

  await client.query(`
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

  await client.query(`
        CREATE INDEX IF NOT EXISTS outings_date_idx ON outings (date)
      `);

  await client.query(`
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

  await client.query(`
        CREATE INDEX IF NOT EXISTS bookings_outing_idx ON bookings (outing_id)
      `);

  // Concurrent first requests may both run this: every statement is idempotent.
  schemaReady = true;
}

export async function query<Row extends Record<string, unknown>>(
  text: string,
  values: unknown[] = [],
) {
  return withClient(async (client) => {
    await ensureSchema(client);
    return client.query<Row>(text, values);
  });
}
