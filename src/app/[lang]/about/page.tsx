import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Photo } from "@/components/photo";
import { formatList } from "@/lib/format";
import { getDictionary } from "@/lib/i18n";
import { hasLocale } from "@/lib/i18n/config";
import { fill } from "@/lib/i18n/fill";
import { HOST } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { lang } = await params;
  return hasLocale(lang) ? { title: getDictionary(lang).about.eyebrow } : {};
}

export default async function AboutPage({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!hasLocale(lang)) {
    notFound();
  }
  const dict = getDictionary(lang);
  const t = dict.about;

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-5 pb-20 pt-10 md:px-8 md:pt-16">
      <section className="page-hero">
        <p className="eyebrow" data-reveal="up">{t.eyebrow}</p>
        <h1 data-reveal="lines" data-delay="0.1" className="font-display mt-4 max-w-4xl text-5xl italic leading-[0.98] text-foreground md:text-7xl">{t.title}</h1>
      </section>

      <div className="grid gap-14 lg:grid-cols-2">
        <section>
          <h2 data-reveal="lines" className="font-display text-3xl italic text-foreground md:text-4xl">{t.yuntaTitle}</h2>
          <p data-reveal="up" data-delay="0.2" className="mt-4 text-lg leading-8 text-muted">{t.yuntaText}</p>
        </section>
        <section>
          <h2 data-reveal="lines" className="font-display text-3xl italic text-foreground md:text-4xl">{t.whyTitle}</h2>
          <p data-reveal="up" data-delay="0.2" className="mt-4 text-lg leading-8 text-muted">{t.whyText}</p>
        </section>
      </div>

      <section className="mt-16 grid gap-10 border-t border-line pt-14 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
        <Photo src="/photos/iris.jpg" alt={dict.photos.host} reveal position="45% 30%" sizes="(min-width: 1024px) 28rem, 100vw" className="aspect-4/3 w-full max-w-md sm:aspect-square" />
        <div>
          <p className="eyebrow" data-reveal="up">{t.hostTitle}</p>
          <h2 data-reveal="lines" className="font-display mt-4 text-4xl italic text-foreground md:text-5xl">{dict.home.host.title}</h2>
          <div data-reveal="up" className="mt-6 max-w-2xl space-y-5 text-lg leading-8 text-muted">
            {dict.host.bioLong.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <p className="mt-5 text-lg text-foreground/90">
            {fill(dict.home.host.languages, { languages: formatList(HOST.languages[lang], lang) })}
          </p>
          <Link
            href={`/${lang}/nights`}
            className="liquid-button liquid-button-primary mt-8 inline-flex min-h-13 items-center justify-center rounded-full px-8 text-base font-semibold"
          >
            {dict.home.final.cta}
          </Link>
        </div>
      </section>
    </main>
  );
}
