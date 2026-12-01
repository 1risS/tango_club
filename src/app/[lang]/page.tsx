import Link from "next/link";
import { notFound } from "next/navigation";
import { AccentText } from "@/components/accent-text";
import { FaqList } from "@/components/faq-list";
import { Marquee } from "@/components/motion/marquee";
import { OutingCard } from "@/components/outing-card";
import { Photo } from "@/components/photo";
import { formatList } from "@/lib/format";
import { getDictionary } from "@/lib/i18n";
import { hasLocale } from "@/lib/i18n/config";
import { fill } from "@/lib/i18n/fill";
import { listUpcomingOutings } from "@/lib/outings";
import { HOST, PRICE_USD, TARGET_GROUP_SIZE } from "@/lib/site";

// Stand-in photos for each step of the night (index matches dict.home.how.steps).
const STEP_PHOTOS = [
  null,
  null,
  { key: "milonga", position: "50% 20%" },
  { key: "exhibition", position: "50% 45%" },
  { key: "orchestra", position: "50% 50%" },
  { key: "late", position: "50% 50%" },
] as const;

const sectionTitle = "font-display mt-4 text-4xl italic leading-[1.02] text-foreground md:text-6xl";

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) {
    notFound();
  }
  const dict = getDictionary(lang);
  const t = dict.home;
  const upcoming = await listUpcomingOutings(3);
  const values = { price: PRICE_USD, group: TARGET_GROUP_SIZE };

  return (
    <main className="flex-1">
      {/* ── Hero ── */}
      <section data-trail className="mx-auto grid w-full max-w-7xl gap-10 px-5 pb-16 pt-10 md:px-8 md:pt-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-14">
        <div>
          <p className="eyebrow" data-reveal="up">{t.eyebrow}</p>
          <h1 data-reveal="lines" data-delay="0.1" className="font-display mt-5 text-[2.9rem] italic leading-[0.98] tracking-[-0.02em] text-foreground sm:text-6xl xl:text-[5.2rem]">
            <AccentText text={t.title} />
          </h1>
          <p data-reveal="up" data-delay="0.5" className="mt-6 max-w-xl text-lg leading-8 text-muted md:text-xl md:leading-9">
            {t.subtitle}
          </p>
          <div data-reveal="up" data-delay="0.65" className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href={`/${lang}/nights`}
              data-magnetic
              className="liquid-button liquid-button-primary inline-flex min-h-13 items-center justify-center rounded-full px-8 text-base font-semibold"
            >
              {t.ctaPrimary}
            </Link>
            <Link
              href="#how"
              className="liquid-button inline-flex min-h-13 items-center justify-center rounded-full px-8 text-base font-semibold text-foreground"
            >
              {t.ctaSecondary}
            </Link>
          </div>
          <ul data-reveal-group data-delay="0.8" className="mt-10 grid max-w-xl grid-cols-2 gap-x-8 gap-y-4 border-t border-line pt-6">
            {t.facts.map((fact) => (
              <li key={fact} data-reveal-item className="flex gap-3 text-base leading-6 text-foreground/90">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-gold" aria-hidden="true" />
                {fill(fact, values)}
              </li>
            ))}
          </ul>
        </div>
        <Photo
          src="/photos/hero.jpg"
          alt={dict.photos.hero}
          preload
          reveal
          position="50% 35%"
          sizes="(min-width: 1024px) 45vw, 100vw"
          className="aspect-4/3 w-full sm:aspect-video lg:aspect-auto lg:h-[36rem]"
        />
      </section>

      <Marquee />

      {/* ── Not a dinner show: two scenes side by side ── */}
      <section className="border-y border-line bg-panel/70">
        <div className="mx-auto w-full max-w-7xl px-5 py-16 md:px-8 md:py-24">
          <div className="max-w-3xl">
            <p className="eyebrow" data-reveal="up">{t.compare.eyebrow}</p>
            <h2 data-reveal="lines" className={sectionTitle}><AccentText text={t.compare.title} /></h2>
            <p data-reveal="up" data-delay="0.2" className="mt-5 text-lg leading-8 text-muted">{t.compare.intro}</p>
          </div>

          <div data-compare className="mt-12 grid gap-5 lg:grid-cols-[0.8fr_1.2fr] lg:items-stretch">
            <div data-compare-show className="rounded-xl border border-line p-6 md:p-8">
              <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-muted">{t.compare.showHeader}</h3>
              <dl className="mt-6 space-y-5">
                {t.compare.rows.map((row) => (
                  <div key={row.label}>
                    <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-muted/70">{row.label}</dt>
                    <dd className="mt-1 text-base text-muted">{row.show}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div data-compare-us className="rounded-xl border border-accent-gold/40 bg-wine/60 p-6 shadow-[0_24px_60px_rgba(0,0,0,0.35)] md:p-8">
              <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-accent-gold">{t.compare.usHeader}</h3>
              <dl className="mt-6 space-y-5">
                {t.compare.rows.map((row) => (
                  <div key={row.label} data-compare-row>
                    <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-foreground/60">{row.label}</dt>
                    <dd className="mt-1 text-lg font-medium text-foreground md:text-xl">{row.us}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* ── Host (moved up: the person is the main trust signal) ── */}
      <section className="mx-auto grid w-full max-w-7xl gap-10 px-5 py-16 md:px-8 md:py-24 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
        <Photo src="/photos/iris.jpg" alt={dict.photos.host} reveal position="45% 30%" sizes="(min-width: 1024px) 28rem, 100vw" className="aspect-4/3 w-full max-w-md sm:aspect-square" />
        <div>
          <p className="eyebrow" data-reveal="up">{t.host.eyebrow}</p>
          <h2 data-reveal="lines" className={sectionTitle}>{t.host.title}</h2>
          <p data-reveal="up" className="mt-6 max-w-2xl rounded-lg border border-dashed border-line p-4 text-lg leading-8 text-muted">
            {dict.host.bioPlaceholder}
          </p>
          <p className="mt-5 text-lg text-foreground/90">
            {fill(t.host.languages, { languages: formatList(HOST.languages[lang], lang) })}
          </p>
          <Link href={`/${lang}/about`} className="mt-6 inline-flex text-base font-semibold text-accent-gold hover:underline">
            {t.host.cta} →
          </Link>
        </div>
      </section>

      {/* ── How a night goes: a timeline, not another grid ── */}
      <section id="how" className="scroll-mt-20 border-y border-line bg-panel/70">
        <div className="mx-auto grid w-full max-w-7xl gap-12 px-5 py-16 md:px-8 md:py-24 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="eyebrow" data-reveal="up">{t.how.eyebrow}</p>
            <h2 data-reveal="lines" className={sectionTitle}>{t.how.title}</h2>
          </div>
          <ol data-timeline className="relative border-l border-accent-gold/25">
            <span data-timeline-progress className="absolute -left-px top-0 h-full w-px bg-accent-gold" aria-hidden="true" />
            {t.how.steps.map((step, index) => (
              <li key={step.title} data-timeline-step className="relative pb-10 pl-8 last:pb-0 md:pl-10">
                <span
                  data-timeline-dot
                  className="absolute -left-4 top-0 flex h-8 w-8 items-center justify-center rounded-full border border-accent-gold/50 bg-background text-sm font-semibold text-accent-gold"
                  aria-hidden="true"
                >
                  {index + 1}
                </span>
                <div data-timeline-content>
                  <p className="text-sm font-semibold uppercase tracking-[0.12em] text-accent-gold">{step.when}</p>
                  <h3 className="mt-1 text-xl font-semibold text-foreground md:text-2xl">{step.title}</h3>
                  <p className="mt-2 max-w-xl text-base leading-7 text-muted md:text-lg md:leading-8">{step.text}</p>
                  {STEP_PHOTOS[index] ? (
                    <Photo
                      src={`/photos/${STEP_PHOTOS[index].key}.jpg`}
                      alt={dict.photos[STEP_PHOTOS[index].key]}
                      position={STEP_PHOTOS[index].position}
                      sizes="(min-width: 1024px) 28rem, 90vw"
                      className="mt-5 aspect-video w-full max-w-md"
                    />
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Included ── */}
      <section className="mx-auto w-full max-w-7xl px-5 py-16 md:px-8 md:py-24">
        <div data-reveal="up" className="grid gap-10 rounded-xl border border-line bg-surface p-6 md:p-10 lg:grid-cols-[0.9fr_1fr_1fr]">
          <div>
            <p className="eyebrow" data-reveal="up">{t.included.eyebrow}</p>
            <h2 data-reveal="lines" className="font-display mt-4 text-4xl italic leading-[1.02] text-foreground">{t.included.title}</h2>
            <p className="mt-5 text-3xl font-semibold text-foreground">
              {fill(dict.common.price, values)} <span className="text-base font-normal text-muted">{dict.common.perPerson}</span>
            </p>
            <p className="mt-2 text-base leading-7 text-muted">{dict.common.cash}</p>
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-foreground">{t.included.yesTitle}</h3>
            <ul className="mt-4 space-y-3">
              {t.included.yes.map((item) => (
                <li key={item} className="flex gap-3 text-base leading-7 text-foreground/90">
                  <span className="text-success" aria-hidden="true">✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-foreground">{t.included.noTitle}</h3>
            <ul className="mt-4 space-y-3">
              {t.included.no.map((item) => (
                <li key={item} className="flex gap-3 text-base leading-7 text-muted">
                  <span aria-hidden="true">–</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── Upcoming nights ── */}
      <section className="mx-auto w-full max-w-7xl px-5 pb-16 md:px-8 md:pb-24">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow" data-reveal="up">{t.upcoming.eyebrow}</p>
            <h2 data-reveal="lines" className={sectionTitle}>{t.upcoming.title}</h2>
          </div>
          {upcoming.length > 0 ? (
            <Link href={`/${lang}/nights`} className="text-base font-semibold text-accent-gold hover:underline">
              {t.upcoming.seeAll} →
            </Link>
          ) : null}
        </div>
        {upcoming.length > 0 ? (
          <div data-reveal-group className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {upcoming.map((outing) => (
              <div key={outing.id} data-reveal-item className="h-full">
                <OutingCard outing={outing} locale={lang} dict={dict} />
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-10 rounded-xl border border-line bg-surface p-6 text-lg text-muted">{dict.nights.empty}</p>
        )}
      </section>

      {/* ── FAQ ── */}
      <section className="mx-auto w-full max-w-7xl px-5 pb-16 md:px-8 md:pb-24">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="eyebrow" data-reveal="up">{t.faq.eyebrow}</p>
            <h2 data-reveal="lines" className="font-display mt-4 text-4xl italic leading-[1.02] text-foreground md:text-5xl">{t.faq.title}</h2>
            <Link href={`/${lang}/faq`} className="mt-6 inline-flex text-base font-semibold text-accent-gold hover:underline">
              {t.faq.seeAll} →
            </Link>
          </div>
          <FaqList items={dict.faq.items.slice(0, 6)} />
        </div>
      </section>

      {/* ── Final CTA: solid wine, so it doesn't read as another empty photo slot ── */}
      <section data-trail className="bg-wine">
        <div className="mx-auto w-full max-w-4xl px-5 py-16 text-center md:px-8 md:py-24">
          <h2 data-reveal="lines" className="font-display text-4xl italic leading-[1.02] text-foreground md:text-6xl"><AccentText text={t.final.title} /></h2>
          <p data-reveal="up" data-delay="0.3" className="mx-auto mt-5 max-w-xl text-lg leading-8 text-foreground/80">{t.final.text}</p>
          <Link
            href={`/${lang}/nights`}
            data-magnetic
            className="liquid-button liquid-button-primary mt-8 inline-flex min-h-13 items-center justify-center rounded-full px-8 text-base font-semibold"
          >
            {t.final.cta}
          </Link>
        </div>
      </section>
    </main>
  );
}
