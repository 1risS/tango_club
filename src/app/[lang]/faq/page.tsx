import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FaqList } from "@/components/faq-list";
import { getDictionary } from "@/lib/i18n";
import { hasLocale } from "@/lib/i18n/config";

export async function generateMetadata({ params }: PageProps<"/[lang]/faq">): Promise<Metadata> {
  const { lang } = await params;
  return hasLocale(lang) ? { title: getDictionary(lang).home.faq.eyebrow } : {};
}

export default async function FaqPage({ params }: PageProps<"/[lang]/faq">) {
  const { lang } = await params;
  if (!hasLocale(lang)) {
    notFound();
  }
  const dict = getDictionary(lang);

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-5 pb-20 pt-10 md:px-8 md:pt-16">
      <section className="page-hero">
        <p className="eyebrow" data-reveal="up">{dict.home.faq.eyebrow}</p>
        <h1 data-reveal="lines" data-delay="0.1" className="font-display mt-4 text-5xl italic leading-[0.98] text-foreground md:text-7xl">{dict.home.faq.title}</h1>
      </section>
      <FaqList items={dict.faq.items} />
      <Link
        href={`/${lang}/nights`}
        className="liquid-button liquid-button-primary mt-12 inline-flex min-h-13 items-center justify-center rounded-full px-8 text-base font-semibold"
      >
        {dict.home.final.cta}
      </Link>
    </main>
  );
}
