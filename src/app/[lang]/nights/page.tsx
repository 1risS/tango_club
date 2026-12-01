import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AccentText } from "@/components/accent-text";
import { OutingCard } from "@/components/outing-card";
import { getDictionary } from "@/lib/i18n";
import { hasLocale } from "@/lib/i18n/config";
import { listUpcomingOutings } from "@/lib/outings";

export async function generateMetadata({ params }: PageProps<"/[lang]/nights">): Promise<Metadata> {
  const { lang } = await params;
  return hasLocale(lang) ? { title: getDictionary(lang).nights.eyebrow } : {};
}

export default async function NightsPage({ params }: PageProps<"/[lang]/nights">) {
  const { lang } = await params;
  if (!hasLocale(lang)) {
    notFound();
  }
  const dict = getDictionary(lang);
  const outings = await listUpcomingOutings();

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-5 pb-20 pt-10 md:px-8 md:pt-16">
      <section className="page-hero">
        <p className="eyebrow" data-reveal="up">{dict.nights.eyebrow}</p>
        <h1 data-reveal="lines" data-delay="0.1" className="font-display mt-4 max-w-4xl text-5xl italic leading-[0.98] text-foreground md:text-7xl">
          <AccentText text={dict.nights.title} />
        </h1>
        <p data-reveal="up" data-delay="0.4" className="mt-6 max-w-2xl text-lg leading-8 text-muted md:text-xl">{dict.nights.intro}</p>
      </section>

      {outings.length > 0 ? (
        <section data-reveal-group data-delay="0.5" className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {outings.map((outing) => (
            <div key={outing.id} data-reveal-item className="h-full">
              <OutingCard outing={outing} locale={lang} dict={dict} />
            </div>
          ))}
        </section>
      ) : (
        <p className="rounded-xl border border-line bg-surface p-6 text-lg text-muted">{dict.nights.empty}</p>
      )}
    </main>
  );
}
