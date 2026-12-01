import "server-only";

import { headers } from "next/headers";
import type { Booking } from "@/lib/bookings";
import { formatDate, formatTime } from "@/lib/format";
import { getDictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { sendEmail, type EmailMessage } from "@/lib/mailgun";
import { meetingTime, type Outing } from "@/lib/outings";
import { PRICE_USD, SITE_NAME } from "@/lib/site";

/** Absolute site URL for links in emails. Prefers SITE_URL, falls back to the current request. */
export async function getBaseUrl() {
  const configured = process.env.SITE_URL?.trim().replace(/\/$/, "");
  if (configured) {
    return configured;
  }
  try {
    const requestHeaders = await headers();
    const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
    const protocol = requestHeaders.get("x-forwarded-proto") ?? "https";
    if (host) {
      return `${protocol}://${host}`;
    }
  } catch {
    // Not inside a request (shouldn't happen, but don't crash an email over it).
  }
  return "http://localhost:3000";
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

type Block =
  | { kind: "p"; text: string }
  | { kind: "details"; title: string; rows: [string, string][] }
  | { kind: "button"; label: string; url: string; help: string }
  | { kind: "link"; url: string };

/** Renders the same content as plain text and as minimal, email-client-safe HTML. */
function render(blocks: Block[]) {
  const text = blocks
    .map((block) => {
      switch (block.kind) {
        case "p":
          return block.text;
        case "details":
          return [`— ${block.title} —`, ...block.rows.map(([label, value]) => `${label}: ${value}`)].join("\n");
        case "button":
          return `${block.label}: ${block.url}`;
        case "link":
          return block.url;
      }
    })
    .join("\n\n");

  const inner = blocks
    .map((block) => {
      switch (block.kind) {
        case "p":
          return `<p style="margin:0 0 16px;line-height:1.6">${escapeHtml(block.text).replace(/\n/g, "<br>")}</p>`;
        case "details":
          return `<table role="presentation" style="width:100%;margin:8px 0 24px;border-collapse:collapse;border-top:1px solid #ddd">
            <tr><td colspan="2" style="padding:12px 0 4px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#8a6d2b">${escapeHtml(block.title)}</td></tr>
            ${block.rows
              .map(
                ([label, value]) =>
                  `<tr><td style="padding:6px 12px 6px 0;color:#666;vertical-align:top;white-space:nowrap">${escapeHtml(label)}</td><td style="padding:6px 0;vertical-align:top">${escapeHtml(value).replace(/\n/g, "<br>")}</td></tr>`,
              )
              .join("")}
          </table>`;
        case "button":
          return `<p style="margin:24px 0 8px"><a href="${escapeHtml(block.url)}" style="display:inline-block;background:#1a1412;color:#f5ede0;padding:14px 28px;border-radius:999px;text-decoration:none;font-weight:600">${escapeHtml(block.label)}</a></p>
            <p style="margin:0 0 24px;font-size:13px;color:#666">${escapeHtml(block.help)} <a href="${escapeHtml(block.url)}" style="color:#8a6d2b">${escapeHtml(block.url)}</a></p>`;
        case "link":
          return `<p style="margin:0 0 16px"><a href="${escapeHtml(block.url)}" style="color:#8a6d2b">${escapeHtml(block.url)}</a></p>`;
      }
    })
    .join("\n");

  const html = `<!doctype html><html><body style="margin:0;padding:24px;background:#f6f3ee;font-family:Helvetica,Arial,sans-serif;color:#1a1412">
    <div style="max-width:560px;margin:0 auto;background:#fff;border-radius:12px;padding:32px">
      <p style="margin:0 0 24px;font-family:Georgia,serif;font-style:italic;font-size:26px">${SITE_NAME}</p>
      ${inner}
    </div></body></html>`;

  return { text, html };
}

function outingDetails(outing: Outing, booking: Booking): [string, string][] {
  const t = getDictionary(booking.locale).emails;
  const locale = booking.locale;
  const meetingPoint = [outing.meetingPoint.name, outing.meetingPoint.address, outing.meetingPoint.url]
    .filter(Boolean)
    .join("\n");

  const rows: [string, string][] = [
    [t.milonga, `${outing.milongaName} (${outing.neighborhood})`],
    [t.date, formatDate(outing.date, locale)],
    [t.meeting, formatTime(meetingTime(outing), locale)],
    [t.meetingPoint, meetingPoint || t.meetingPointTbd],
    [t.classTime, formatTime(outing.classTime, locale)],
    [t.people, String(booking.confirmedCount ?? booking.partySize)],
    [t.payment, fill(t.paymentText, { price: PRICE_USD })],
    [t.included, t.includedText],
  ];
  return rows;
}

function subjectValues(outing: Outing, booking: Booking) {
  return { milonga: outing.milongaName, date: formatDate(outing.date, booking.locale, "short") };
}

export function buildBookingEmail(outing: Outing, booking: Booking): EmailMessage {
  const t = getDictionary(booking.locale).emails;
  const { text, html } = render([
    { kind: "p", text: fill(t.greeting, { name: booking.name }) },
    { kind: "p", text: t.booking.intro },
    { kind: "details", title: t.detailsTitle, rows: outingDetails(outing, booking) },
    { kind: "p", text: t.booking.punctuality },
    { kind: "p", text: `${t.booking.reminder} ${t.booking.cantMake}` },
    { kind: "p", text: t.signoff },
  ]);
  return { to: booking.email, subject: fill(t.booking.subject, subjectValues(outing, booking)), text, html };
}

export function buildAttendanceEmail(outing: Outing, booking: Booking, baseUrl: string): EmailMessage {
  const t = getDictionary(booking.locale).emails;
  const url = `${baseUrl}/${booking.locale}/attendance?token=${encodeURIComponent(booking.token)}`;
  const { text, html } = render([
    { kind: "p", text: fill(t.greeting, { name: booking.name }) },
    { kind: "p", text: t.attendance.intro },
    { kind: "button", label: t.attendance.cta, url, help: t.attendance.ctaHelp },
    { kind: "details", title: t.detailsTitle, rows: outingDetails(outing, booking) },
    { kind: "p", text: t.booking.punctuality },
    { kind: "p", text: t.signoff },
  ]);
  return { to: booking.email, subject: fill(t.attendance.subject, subjectValues(outing, booking)), text, html };
}

export function buildCancellationEmail(outing: Outing, booking: Booking, baseUrl: string): EmailMessage {
  const t = getDictionary(booking.locale).emails;
  const values = subjectValues(outing, booking);
  const { text, html } = render([
    { kind: "p", text: fill(t.greeting, { name: booking.name }) },
    { kind: "p", text: fill(t.cancelled.intro, { ...values, date: formatDate(outing.date, booking.locale) }) },
    { kind: "p", text: t.cancelled.next },
    { kind: "link", url: `${baseUrl}/${booking.locale}/nights` },
    { kind: "p", text: t.signoff },
  ]);
  return { to: booking.email, subject: fill(t.cancelled.subject, values), text, html };
}

/** Internal heads-up to the host for every new booking (in Spanish). Only sent if ADMIN_NOTIFY_EMAIL is set. */
export async function notifyHostOfBooking(outing: Outing, booking: Booking, baseUrl: string) {
  const to = process.env.ADMIN_NOTIFY_EMAIL?.trim();
  if (!to) {
    return;
  }
  const levels = { first: "nunca bailó", some: "tomó algunas clases", dancer: "baila tango" };
  await sendEmail({
    to,
    subject: `Nueva reserva: ${booking.name} (${booking.partySize}) · ${outing.milongaName} ${formatDate(outing.date, "es", "short")}`,
    text: [
      `${booking.name} reservó para ${booking.partySize} ${booking.partySize === 1 ? "persona" : "personas"}.`,
      `Email: ${booking.email}`,
      `Nivel: ${levels[booking.danceLevel]}`,
      `Idioma: ${booking.locale}`,
      "",
      `Ver la salida: ${baseUrl}/admin/outings/${outing.id}`,
    ].join("\n"),
  });
}
