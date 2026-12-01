import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { respondAttendanceAction } from "@/app/[lang]/attendance/actions";
import { getBookingByToken } from "@/lib/bookings";
import { formatDate, formatTime } from "@/lib/format";
import { getDictionary } from "@/lib/i18n";
import { hasLocale } from "@/lib/i18n/config";
import { fill } from "@/lib/i18n/fill";
import { getOutingById, meetingTime } from "@/lib/outings";
import { MAX_PARTY_SIZE } from "@/lib/site";

export const metadata: Metadata = {
  // Personal page reached from an email link: keep it out of search engines.
  robots: { index: false, follow: false },
};

export default async function AttendancePage({ params, searchParams }: PageProps<"/[lang]/attendance">) {
  const { lang } = await params;
  if (!hasLocale(lang)) {
    notFound();
  }
  const { token } = await searchParams;
  const dict = getDictionary(lang);
  const t = dict.attendance;

  const booking = typeof token === "string" ? await getBookingByToken(token) : null;
  const outing = booking ? await getOutingById(booking.outingId) : null;

  const wrapper = (children: React.ReactNode) => (
    <main className="mx-auto w-full max-w-2xl flex-1 px-5 pb-20 pt-12 md:px-8 md:pt-16">
      <p className="eyebrow">{t.eyebrow}</p>
      {children}
    </main>
  );

  if (!booking || !outing) {
    return wrapper(<p className="mt-6 text-lg leading-8 text-muted">{t.invalid}</p>);
  }

  if (outing.cancelledAt) {
    return wrapper(
      <>
        <p className="mt-6 text-lg leading-8 text-muted">{t.cancelledOuting}</p>
        <Link href={`/${lang}/nights`} className="mt-6 inline-flex font-semibold text-accent-gold hover:underline">
          {dict.common.backToNights} →
        </Link>
      </>,
    );
  }

  const meeting = formatTime(meetingTime(outing), lang);
  const meetingPoint = [outing.meetingPoint.name, outing.meetingPoint.address].filter(Boolean).join(" · ");
  const currentCount = booking.confirmedCount ?? booking.partySize;
  const countLabel = (count: number) => (count === 1 ? dict.form.personOne : fill(dict.form.personMany, { count }));

  return wrapper(
    <>
      {booking.status === "confirmed" ? (
        <div role="status" className="mt-6 rounded-xl border border-success/40 bg-success/10 p-6">
          <h1 className="font-display text-4xl italic text-foreground">{t.confirmedTitle}</h1>
          <p className="mt-3 text-base leading-7 text-foreground/85">
            {fill(t.confirmedText, { count: countLabel(currentCount), time: meeting })}
          </p>
        </div>
      ) : booking.status === "declined" ? (
        <div role="status" className="mt-6 rounded-xl border border-line bg-surface p-6">
          <h1 className="font-display text-4xl italic text-foreground">{t.declinedTitle}</h1>
          <p className="mt-3 text-base leading-7 text-muted">{t.declinedText}</p>
        </div>
      ) : (
        <h1 className="font-display mt-4 text-5xl italic leading-[0.98] text-foreground md:text-6xl">{t.title}</h1>
      )}

      <p className="mt-8 text-lg leading-8 text-muted">
        {fill(t.intro, {
          name: booking.name,
          milonga: outing.milongaName,
          date: formatDate(outing.date, lang),
          time: meeting,
        })}
      </p>
      {meetingPoint ? (
        <p className="mt-3 text-base text-foreground/90">
          <span className="font-semibold">{t.meetingPoint}:</span>{" "}
          {outing.meetingPoint.url ? (
            <a href={outing.meetingPoint.url} target="_blank" rel="noreferrer" className="underline">
              {meetingPoint}
            </a>
          ) : (
            meetingPoint
          )}
        </p>
      ) : null}

      {booking.status !== "booked" ? <p className="mt-10 text-base text-muted">{t.changeAnswer}</p> : null}

      <form action={respondAttendanceAction} className="mt-6 flex flex-col gap-5 rounded-xl border border-line bg-surface p-6">
        <input type="hidden" name="token" value={booking.token} />
        <input type="hidden" name="lang" value={lang} />
        <div className="flex flex-col gap-2">
          <label htmlFor="attendance-count" className="text-sm font-semibold text-foreground">
            {t.count}
          </label>
          <select id="attendance-count" name="count" defaultValue={currentCount} className="liquid-input rounded-lg px-4 py-3 text-base">
            {Array.from({ length: Math.max(MAX_PARTY_SIZE, booking.partySize) }, (_, index) => index + 1).map((count) => (
              <option key={count} value={count}>
                {countLabel(count)}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="submit"
            name="answer"
            value="yes"
            className="liquid-button liquid-button-primary inline-flex min-h-13 flex-1 items-center justify-center rounded-full px-6 text-base font-semibold"
          >
            {t.yes}
          </button>
          <button
            type="submit"
            name="answer"
            value="no"
            className="liquid-button inline-flex min-h-13 flex-1 items-center justify-center rounded-full px-6 text-base font-semibold text-foreground"
          >
            {t.no}
          </button>
        </div>
      </form>
    </>,
  );
}
