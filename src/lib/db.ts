import "server-only";

import { getCloudflareContext } from "@opennextjs/cloudflare";
import { Client, types } from "pg";

// Keep DATE columns as "YYYY-MM-DD" strings. The default parser turns them into
// JS Dates at local midnight, which shifts the day depending on the server's time zone.
types.setTypeParser(1082, (value: string) => value);

// On Cloudflare Workers a socket can't be shared between requests ("Cannot perform I/O on behalf of a
// different request"), so instead of a global pool every query opens its own connection and closes it.
// In production that connection goes to Cloudflare Hyperdrive, which keeps real connections to Neon open
// and reuses them, so opening one per query costs milliseconds instead of a full TLS + auth handshake.


function getConnectionString() {
  // Hyperdrive binding when running on Cloudflare (or under `next dev` / `pnpm preview` via its local string).
  try {
    const hyperdrive = (getCloudflareContext().env as { HYPERDRIVE?: { connectionString: string } }).HYPERDRIVE;
    if (hyperdrive?.connectionString) {
      return hyperdrive.connectionString;
    }
  } catch {
    // Not running inside a Cloudflare context (e.g. `next start`): fall back to DATABASE_URL.
  }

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

/** Creates the tables. Only called when a query hits a missing table (fresh database). */
async function ensureSchema(client: Client) {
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
    );
    CREATE INDEX IF NOT EXISTS outings_date_idx ON outings (date);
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
    );
    CREATE INDEX IF NOT EXISTS bookings_outing_idx ON bookings (outing_id)
  `);
}

export async function query<Row extends Record<string, unknown>>(
  text: string,
  values: unknown[] = [],
) {
  return withClient(async (client) => {
    try {
      return await client.query<Row>(text, values);
    } catch (error) {
      // 42P01 = undefined_table: first run against an empty database. Create everything and retry once.
      if ((error as { code?: string }).code !== "42P01") {
        throw error;
      }
      await ensureSchema(client);
      return client.query<Row>(text, values);
    }
  });
}
