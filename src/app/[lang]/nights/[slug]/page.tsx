import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookingForm } from "@/components/booking-form";
import { PhotoPlaceholder } from "@/components/photo-placeholder";
import { addMinutes, formatDate, formatTime } from "@/lib/format";
import { getDictionary } from "@/lib/i18n";
import { hasLocale } from "@/lib/i18n/config";
import { fill } from "@/lib/i18n/fill";
import {
  getPublishedOutingBySlug,
  getTodayInBuenosAires,
  isOutingPast,
  meetingTime,
  outingDescription,
} from "@/lib/outings";
import { CLASS_DURATION_MINUTES, MAX_PARTY_SIZE, PRICE_USD } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/nights/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) {
    return {};
  }
  const outing = await getPublishedOutingBySlug(slug);
  if (!outing) {
    return {};
  }
  return {
    title: `${outing.milongaName} · ${formatDate(outing.date, lang, "short")}`,
    description: outingDescription(outing, lang) || getDictionary(lang).outing.defaultDescription,
  };
}

export default async function OutingPage({ params }: PageProps<"/[lang]/nights/[slug]">) {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) {
    notFound();
  }
  const outing = await getPublishedOutingBySlug(slug);
  if (!outing) {
    notFound();
  }

  const dict = getDictionary(lang);
  const t = dict.outing;
  const today = await getTodayInBuenosAires();
  const unavailableNotice = outing.cancelledAt ? t.cancelled : isOutingPast(outing, today) ? t.past : null;
  const meeting = formatTime(meetingTime(outing), lang);
  const description = outingDescription(outing, lang) || t.defaultDescription;
  const price = fill(dict.common.price, { price: PRICE_USD });

  const timeline = [
    { time: meeting, label: t.timeline.meet },
    {
      time: `${formatTime(outing.classTime, lang)}`,
      label: t.timeline.class,
    },
    { time: formatTime(addMinutes(outing.classTime, CLASS_DURATION_MINUTES), lang), label: t.timeline.milonga },
    ...(outing.hasExhibition ? [{ time: t.timeline.later, label: t.timeline.exhibition }] : []),
    ...(outing.hasLiveOrchestra ? [{ time: t.timeline.later, label: t.timeline.orchestra }] : []),
    { time: "", label: t.timeline.end },
  ];

  const facts = [
    { label: t.date, value: formatDate(outing.date, lang) },
    { label: t.meeting, value: meeting, note: t.meetingNote },
    { label: t.classTime, value: formatTime(outing.classTime, lang) },
    { label: t.price, value: `${price} ${dict.common.perPerson}`, note: dict.common.cash },
  ];

  return (
    <main className="flex-1 pb-24 xl:pb-0">
      <div className="mx-auto w-full max-w-7xl px-5 pt-8 md:px-8 md:pt-12">
        <Link href={`/${lang}/nights`} className="text-sm font-semibold text-muted transition-colors hover:text-foreground">
          ← {dict.common.backToNights}
        </Link>
      </div>

      <div className="mx-auto grid w-full max-w-7xl gap-12 px-5 pb-20 pt-8 md:px-8 xl:grid-cols-[1fr_24rem] xl:gap-16">
        <article>
          <p className="eyebrow" data-reveal="up">
            {formatDate(outing.date, lang)} · {outing.neighborhood}
          </p>
          <h1 data-reveal="lines" data-delay="0.1" className="font-display mt-4 text-5xl italic leading-[0.98] tracking-[-0.02em] text-foreground md:text-7xl">
            {outing.milongaName}
          </h1>

          {outing.hasExhibition || outing.hasLiveOrchestra ? (
            <ul className="mt-6 flex flex-wrap gap-2">
              {outing.hasExhibition ? <li className="liquid-chip rounded-full px-4 py-1.5 text-sm text-foreground/90">{dict.common.exhibition}</li> : null}
              {outing.hasLiveOrchestra ? <li className="liquid-chip rounded-full px-4 py-1.5 text-sm text-foreground/90">{dict.common.orchestra}</li> : null}
            </ul>
          ) : null}

          {unavailableNotice ? (
            <p className="mt-8 rounded-xl border border-danger/40 bg-danger/10 p-5 text-base text-foreground">
              {unavailableNotice}{" "}
              <Link href={`/${lang}/nights`} className="font-semibold underline">
                {dict.common.backToNights}
              </Link>
            </p>
          ) : null}

          <dl data-reveal-group data-delay="0.4" className="mt-10 grid gap-x-8 gap-y-6 border-y border-line py-8 sm:grid-cols-2">
            {facts.map((fact) => (
              <div key={fact.label} data-reveal-item>
                <dt className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">{fact.label}</dt>
                <dd className="mt-1 text-lg text-foreground">{fact.value}</dd>
                {fact.note ? <dd className="text-sm text-muted">{fact.note}</dd> : null}
              </div>
            ))}
            <div data-reveal-item className="sm:col-span-2">
              <dt className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">{t.where}</dt>
              <dd className="mt-1 text-lg text-foreground">{fill(t.whereText, { neighborhood: outing.neighborhood })}</dd>
            </div>
          </dl>

          <section className="mt-12" data-reveal="up">
            <h2 className="eyebrow">{t.aboutTitle}</h2>
            <p className="mt-4 max-w-prose whitespace-pre-line text-lg leading-8 text-muted">{description}</p>
          </section>

          <PhotoPlaceholder description={dict.photos.floor} soonLabel={dict.photos.soon} reveal className="mt-12 aspect-video w-full" />

          <section className="mt-12">
            <h2 className="eyebrow">{t.tonightTitle}</h2>
            <ol data-timeline className="relative mt-6 border-l border-line">
              <span data-timeline-progress className="absolute -left-px top-0 h-full w-px bg-accent-gold" aria-hidden="true" />
              {timeline.map((step) => (
                <li key={step.label} data-timeline-step className="relative pb-6 pl-6 last:pb-0">
                  <span data-timeline-dot className="absolute -left-[6px] top-2 h-3 w-3 rounded-full border border-accent-gold bg-background" aria-hidden="true" />
                  <div data-timeline-content>
                    {step.time ? <p className="text-sm font-semibold text-accent-gold">{step.time}</p> : null}
                    <p className="text-lg text-foreground/90">{step.label}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="mt-12" data-reveal="up">
            <h2 className="eyebrow">{t.includesTitle}</h2>
            <ul className="mt-4 space-y-2">
              {dict.home.included.yes.map((item) => (
                <li key={item} className="flex gap-3 text-lg text-foreground/90">
                  <span className="text-success" aria-hidden="true">✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </section>
        </article>

        {unavailableNotice ? null : (
          <aside id="book" className="scroll-mt-24 xl:sticky xl:top-24 xl:self-start">
            <div data-reveal="up" data-delay="0.5" className="rounded-xl border border-line bg-surface p-6 md:p-8">
              <h2 className="font-display text-3xl italic text-foreground">{t.bookTitle}</h2>
              <p className="mt-1 text-base text-muted">
                {formatDate(outing.date, lang)} · {fill(dict.common.meetAt, { time: meeting })}
              </p>
              <div className="mt-6">
                <BookingForm
                  slug={outing.slug}
                  locale={lang}
                  meetingTimeLabel={meeting}
                  price={PRICE_USD}
                  maxPartySize={MAX_PARTY_SIZE}
                  t={dict.form}
                />
              </div>
            </div>
          </aside>
        )}
      </div>

      {unavailableNotice ? null : (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-background/95 p-3 backdrop-blur-md xl:hidden">
          <a
            href="#book"
            className="liquid-button liquid-button-primary flex min-h-12 w-full items-center justify-center rounded-full text-base font-semibold"
          >
            {fill(t.mobileBook, { price: PRICE_USD })}
          </a>
        </div>
      )}
    </main>
  );
}
