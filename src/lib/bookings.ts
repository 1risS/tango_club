import "server-only";

import { randomBytes } from "node:crypto";
import { connection } from "next/server";
import { query } from "@/lib/db";
import type { Locale } from "@/lib/i18n/config";
import { hasLocale } from "@/lib/i18n/config";

export const danceLevels = ["first", "some", "dancer"] as const;
export type DanceLevel = (typeof danceLevels)[number];

/** booked: waiting for the day-before check · confirmed / declined: answered (or set by hand in the admin). */
export type BookingStatus = "booked" | "confirmed" | "declined";

export type Booking = {
  id: string;
  outingId: string;
  name: string;
  email: string;
  partySize: number;
  danceLevel: DanceLevel;
  locale: Locale;
  status: BookingStatus;
  confirmedCount: number | null;
  token: string;
  bookingEmailSent: boolean;
  attendanceRequestedAt: string | null;
  respondedAt: string | null;
  createdAt: string;
};

type BookingRow = {
  id: string;
  outing_id: string;
  name: string;
  email: string;
  party_size: number;
  dance_level: string;
  locale: string;
  status: string;
  confirmed_count: number | null;
  token: string;
  booking_email_sent: boolean;
  attendance_requested_at: Date | null;
  responded_at: Date | null;
  created_at: Date;
};

function mapBooking(row: BookingRow): Booking {
  return {
    id: row.id,
    outingId: row.outing_id,
    name: row.name,
    email: row.email,
    partySize: row.party_size,
    danceLevel: (danceLevels as readonly string[]).includes(row.dance_level)
      ? (row.dance_level as DanceLevel)
      : "first",
    locale: hasLocale(row.locale) ? row.locale : "en",
    status: row.status as BookingStatus,
    confirmedCount: row.confirmed_count,
    token: row.token,
    bookingEmailSent: row.booking_email_sent,
    attendanceRequestedAt: row.attendance_requested_at?.toISOString() ?? null,
    respondedAt: row.responded_at?.toISOString() ?? null,
    createdAt: row.created_at.toISOString(),
  };
}

export type NewBooking = {
  outingId: string;
  name: string;
  email: string;
  partySize: number;
  danceLevel: DanceLevel;
  locale: Locale;
};

export async function createBooking(input: NewBooking) {
  const result = await query<BookingRow>(
    `
      INSERT INTO bookings (id, outing_id, name, email, party_size, dance_level, locale, token)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `,
    [
      crypto.randomUUID(),
      input.outingId,
      input.name,
      input.email,
      input.partySize,
      input.danceLevel,
      input.locale,
      randomBytes(24).toString("base64url"),
    ],
  );
  return mapBooking(result.rows[0]);
}

export async function markBookingEmailSent(id: string) {
  await query(`UPDATE bookings SET booking_email_sent = TRUE WHERE id = $1`, [id]);
}

export async function getBookingByToken(token: string) {
  await connection();
  if (!token || token.length > 100) {
    return null;
  }
  const result = await query<BookingRow>(`SELECT * FROM bookings WHERE token = $1`, [token]);
  return result.rows[0] ? mapBooking(result.rows[0]) : null;
}

export async function respondToAttendance(token: string, answer: "yes" | "no", count: number) {
  const result = await query<BookingRow>(
    `
      UPDATE bookings SET
        status = $2,
        confirmed_count = $3,
        responded_at = NOW()
      WHERE token = $1
      RETURNING *
    `,
    [token, answer === "yes" ? "confirmed" : "declined", answer === "yes" ? count : null],
  );
  return result.rows[0] ? mapBooking(result.rows[0]) : null;
}

// ── Admin ───────────────────────────────────────────────────────

export async function listBookingsForOuting(outingId: string) {
  await connection();
  const result = await query<BookingRow>(
    `SELECT * FROM bookings WHERE outing_id = $1 ORDER BY created_at`,
    [outingId],
  );
  return result.rows.map(mapBooking);
}

export async function setBookingStatus(id: string, status: BookingStatus) {
  await query(
    `
      UPDATE bookings SET
        status = $2,
        confirmed_count = CASE WHEN $2 = 'confirmed' THEN COALESCE(confirmed_count, party_size) ELSE NULL END,
        responded_at = CASE WHEN $2 = 'booked' THEN NULL ELSE COALESCE(responded_at, NOW()) END
      WHERE id = $1
    `,
    [id, status],
  );
}

export async function deleteBooking(id: string) {
  await query(`DELETE FROM bookings WHERE id = $1`, [id]);
}

/** Bookings that still need the "are you still coming?" email for outings today or tomorrow (Buenos Aires). */
export async function listBookingsAwaitingAttendanceCheck(outingId?: string) {
  const result = await query<BookingRow>(
    `
      SELECT b.* FROM bookings b
      JOIN outings o ON o.id = b.outing_id
      WHERE b.status = 'booked'
        AND b.attendance_requested_at IS NULL
        AND o.cancelled_at IS NULL
        AND ${
          outingId
            ? "o.id = $1"
            : "o.date BETWEEN (NOW() AT TIME ZONE 'America/Argentina/Buenos_Aires')::date AND (NOW() AT TIME ZONE 'America/Argentina/Buenos_Aires')::date + 1"
        }
      ORDER BY b.created_at
    `,
    outingId ? [outingId] : [],
  );
  return result.rows.map(mapBooking);
}

export async function markAttendanceRequested(id: string) {
  await query(`UPDATE bookings SET attendance_requested_at = NOW() WHERE id = $1`, [id]);
}

/** Everyone who should hear about a cancellation (anyone who hasn't already said they won't come). */
export async function listActiveBookingsForOuting(outingId: string) {
  const result = await query<BookingRow>(
    `SELECT * FROM bookings WHERE outing_id = $1 AND status <> 'declined'`,
    [outingId],
  );
  return result.rows.map(mapBooking);
}
