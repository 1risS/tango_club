import "server-only";

import { connection } from "next/server";
import { query } from "@/lib/db";
import type { Locale } from "@/lib/i18n/config";
import { addMinutes } from "@/lib/format";
import { MEETING_LEAD_MINUTES, TIME_ZONE } from "@/lib/site";

export type Outing = {
  id: string;
  slug: string;
  milongaName: string;
  neighborhood: string;
  /** Private: only sent by email. */
  milongaAddress: string;
  /** "YYYY-MM-DD", Buenos Aires local date. */
  date: string;
  /** "HH:MM", Buenos Aires local time. */
  classTime: string;
  hasExhibition: boolean;
  hasLiveOrchestra: boolean;
  descriptions: Record<Locale, string>;
  /** Private: only sent by email. */
  meetingPoint: { name: string; address: string; url: string };
  published: boolean;
  cancelledAt: string | null;
};

export type OutingInput = Omit<Outing, "id" | "slug" | "cancelledAt">;

type OutingRow = {
  id: string;
  slug: string;
  milonga_name: string;
  neighborhood: string;
  milonga_address: string;
  date: string;
  class_time: string;
  has_exhibition: boolean;
  has_live_orchestra: boolean;
  description_en: string;
  description_es: string;
  description_pt: string;
  meeting_point_name: string;
  meeting_point_address: string;
  meeting_point_url: string;
  published: boolean;
  cancelled_at: Date | null;
};

function mapOuting(row: OutingRow): Outing {
  return {
    id: row.id,
    slug: row.slug,
    milongaName: row.milonga_name,
    neighborhood: row.neighborhood,
    milongaAddress: row.milonga_address,
    date: row.date,
    classTime: row.class_time.slice(0, 5),
    hasExhibition: row.has_exhibition,
    hasLiveOrchestra: row.has_live_orchestra,
    descriptions: { en: row.description_en, es: row.description_es, pt: row.description_pt },
    meetingPoint: {
      name: row.meeting_point_name,
      address: row.meeting_point_address,
      url: row.meeting_point_url,
    },
    published: row.published,
    cancelledAt: row.cancelled_at ? row.cancelled_at.toISOString() : null,
  };
}

const TODAY_IN_BA = `(NOW() AT TIME ZONE '${TIME_ZONE}')::date`;

export function meetingTime(outing: Pick<Outing, "classTime">) {
  return addMinutes(outing.classTime, -MEETING_LEAD_MINUTES);
}

/** Description in the visitor's language, falling back to English, then Spanish. */
export function outingDescription(outing: Outing, locale: Locale) {
  return (
    outing.descriptions[locale].trim() ||
    outing.descriptions.en.trim() ||
    outing.descriptions.es.trim()
  );
}

export function isOutingPast(outing: Outing, todayIso: string) {
  return outing.date < todayIso;
}

export async function getTodayInBuenosAires() {
  const result = await query<{ today: string }>(`SELECT ${TODAY_IN_BA}::text AS today`);
  return result.rows[0].today;
}

// ── Public queries ──────────────────────────────────────────────

export async function listUpcomingOutings(limit?: number) {
  await connection();
  const result = await query<OutingRow>(
    `
      SELECT * FROM outings
      WHERE published AND cancelled_at IS NULL AND date >= ${TODAY_IN_BA}
      ORDER BY date, class_time
      ${limit ? "LIMIT $1" : ""}
    `,
    limit ? [limit] : [],
  );
  return result.rows.map(mapOuting);
}

export async function getPublishedOutingBySlug(slug: string) {
  await connection();
  const result = await query<OutingRow>(
    `SELECT * FROM outings WHERE slug = $1 AND published`,
    [slug],
  );
  return result.rows[0] ? mapOuting(result.rows[0]) : null;
}

// ── Admin queries ───────────────────────────────────────────────

export type OutingWithStats = Outing & {
  bookingCount: number;
  peopleBooked: number;
  peopleConfirmed: number;
  peopleDeclined: number;
  bookingsAwaiting: number;
};

export async function listOutingsForAdmin(scope: "upcoming" | "past") {
  await connection();
  const result = await query<
    OutingRow & {
      booking_count: string;
      people_booked: string;
      people_confirmed: string;
      people_declined: string;
      bookings_awaiting: string;
    }
  >(
    `
      SELECT
        o.*,
        COUNT(b.id) AS booking_count,
        COALESCE(SUM(b.party_size) FILTER (WHERE b.status <> 'declined'), 0) AS people_booked,
        COALESCE(SUM(b.confirmed_count) FILTER (WHERE b.status = 'confirmed'), 0) AS people_confirmed,
        COALESCE(SUM(b.party_size) FILTER (WHERE b.status = 'declined'), 0) AS people_declined,
        COUNT(b.id) FILTER (WHERE b.status = 'booked') AS bookings_awaiting
      FROM outings o
      LEFT JOIN bookings b ON b.outing_id = o.id
      WHERE ${scope === "upcoming" ? `o.date >= ${TODAY_IN_BA}` : `o.date < ${TODAY_IN_BA}`}
      GROUP BY o.id
      ORDER BY o.date ${scope === "upcoming" ? "ASC" : "DESC"}, o.class_time
    `,
  );

  return result.rows.map((row) => ({
    ...mapOuting(row),
    bookingCount: Number(row.booking_count),
    peopleBooked: Number(row.people_booked),
    peopleConfirmed: Number(row.people_confirmed),
    peopleDeclined: Number(row.people_declined),
    bookingsAwaiting: Number(row.bookings_awaiting),
  }));
}

export async function getOutingById(id: string) {
  await connection();
  const result = await query<OutingRow>(`SELECT * FROM outings WHERE id = $1`, [id]);
  return result.rows[0] ? mapOuting(result.rows[0]) : null;
}

function slugify(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

async function uniqueSlug(base: string) {
  let candidate = base;
  for (let attempt = 2; ; attempt += 1) {
    const result = await query<{ id: string }>(`SELECT id FROM outings WHERE slug = $1`, [candidate]);
    if (!result.rows[0]) {
      return candidate;
    }
    candidate = `${base}-${attempt}`;
  }
}

function inputValues(input: OutingInput) {
  return [
    input.milongaName,
    input.neighborhood,
    input.milongaAddress,
    input.date,
    input.classTime,
    input.hasExhibition,
    input.hasLiveOrchestra,
    input.descriptions.en,
    input.descriptions.es,
    input.descriptions.pt,
    input.meetingPoint.name,
    input.meetingPoint.address,
    input.meetingPoint.url,
    input.published,
  ];
}

export async function createOuting(input: OutingInput) {
  const id = crypto.randomUUID();
  const slug = await uniqueSlug(`${slugify(input.milongaName) || "milonga"}-${input.date}`);

  await query(
    `
      INSERT INTO outings (
        milonga_name, neighborhood, milonga_address, date, class_time,
        has_exhibition, has_live_orchestra, description_en, description_es, description_pt,
        meeting_point_name, meeting_point_address, meeting_point_url, published,
        id, slug
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
    `,
    [...inputValues(input), id, slug],
  );

  return id;
}

export async function updateOuting(id: string, input: OutingInput) {
  // The slug is kept as created so links already shared keep working.
  await query(
    `
      UPDATE outings SET
        milonga_name = $1, neighborhood = $2, milonga_address = $3, date = $4, class_time = $5,
        has_exhibition = $6, has_live_orchestra = $7,
        description_en = $8, description_es = $9, description_pt = $10,
        meeting_point_name = $11, meeting_point_address = $12, meeting_point_url = $13,
        published = $14, updated_at = NOW()
      WHERE id = $15
    `,
    [...inputValues(input), id],
  );
}

export async function markOutingCancelled(id: string) {
  await query(`UPDATE outings SET cancelled_at = NOW(), updated_at = NOW() WHERE id = $1`, [id]);
}

export async function deleteOuting(id: string) {
  await query(`DELETE FROM outings WHERE id = $1`, [id]);
}
