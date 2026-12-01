# La Yunta

Small-group nights at real Buenos Aires milongas, for visitors. Next.js 16 + PostgreSQL + Mailgun.

## How it works

- **Public site** in English, Spanish and Portuguese under `/en`, `/es`, `/pt`. Visiting `/` redirects to the
  remembered language (cookie) or the browser's language, defaulting to English. Copy lives in
  `src/lib/i18n/dictionaries/` (`en.ts` is the source of truth; `es.ts`/`pt.ts` must match its shape).
  To add a language: add it to `locales` in `src/lib/i18n/config.ts`, create its dictionary, and register it in `src/lib/i18n/index.ts`.
- **Business constants** (price, meeting lead time, class length, host languages): `src/lib/site.ts`.
- **Outings** (one night at one milonga) are created in the admin. Only the neighborhood is public; the meeting
  point is sent by email.
- **Bookings**: name, email, party size, dance level and a punctuality checkbox. Bookings are confirmed
  automatically and are **not capped** (people drop out); the 10-person group size is only a reference in the admin.
- **Emails** (`src/lib/emails.ts`), in the guest's language:
  1. Booking confirmation, with the meeting point if it's already set.
  2. "Are you still coming?" the day before, with a link to `/[lang]/attendance?token=…` where the guest
     confirms how many people are coming, or cancels.
  3. Cancellation notice, if the outing is cancelled from the admin.
- **Admin** at `/admin` (Spanish): create/edit outings, see bookings and confirmed headcount (never shown publicly),
  mark attendance by hand, send the confirmation request now, cancel and notify.

## Daily confirmation emails

`GET /api/cron/attendance` emails every booking for an outing **today or tomorrow** (Buenos Aires time) that
hasn't received the request yet. It requires `Authorization: Bearer $CRON_SECRET`.

On Cloudflare, a Cron Trigger (`wrangler.jsonc` → `triggers.crons`, daily at 14:00 UTC = 11:00 in Buenos Aires)
runs the `scheduled` handler in `worker.ts`, which calls that route with the secret.

## Deploy (Cloudflare Workers)

The app runs on Cloudflare Workers through the OpenNext adapter (`@opennextjs/cloudflare`).

```bash
pnpm preview   # build for Workers and run it locally (wrangler dev)
pnpm deploy    # build and deploy (keeps the variables set in the dashboard)
```

- Config: `wrangler.jsonc`, `open-next.config.ts`, `worker.ts` (entry: OpenNext's fetch + the cron).
- Keep local variables in `.env.development.local`, **not** `.env.local`: the OpenNext build bundles `.env.local`
  into the production worker as fallback values (that's how local admin credentials ended up live once).
- Runtime variables and secrets live in Cloudflare (dashboard → Workers → la-yunta → Settings → Variables,
  or `pnpm exec wrangler secret put NAME`). Same names as `.env.example`.
- The database must be reachable from the internet (e.g. Neon). Workers can't share a socket between
  requests, so `src/lib/db.ts` opens one connection per query: use a **pooled** connection string
  (Neon's `-pooler` host) or Cloudflare Hyperdrive.
- Note: Next.js `proxy.ts` (language redirects) runs as Node.js middleware, which OpenNext marks as
  experimental on Cloudflare. It works in `pnpm preview`; if it ever breaks, the redirects can move to
  `next.config.ts` rules.

## Local development

```bash
docker compose up -d      # PostgreSQL
cp .env.example .env.development.local  # then fill it in
pnpm install
pnpm dev
```

Tables are created automatically on first request (`src/lib/db.ts`). The old `reservations` and
`outbound_messages` tables from the previous version are left untouched and no longer used.

Without `MAILGUN_API_KEY`, bookings are still saved but no email is sent (the admin flags it).
