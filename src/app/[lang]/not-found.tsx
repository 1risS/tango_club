"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

// not-found.tsx receives no params, so it reads the locale on the client and keeps the copy inline.
const copy = {
  en: { title: "This page doesn't exist.", text: "Maybe the link is old. The upcoming nights are a click away.", cta: "See upcoming nights" },
  es: { title: "Esta página no existe.", text: "Puede que el link sea viejo. Las próximas salidas están a un clic.", cta: "Ver próximas salidas" },
  pt: { title: "Esta página não existe.", text: "Talvez o link seja antigo. As próximas noites estão a um clique.", cta: "Ver próximas noites" },
} as const;

export default function NotFound() {
  const params = useParams<{ lang?: string }>();
  const lang = params.lang === "es" || params.lang === "pt" ? params.lang : "en";
  const t = copy[lang];

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-start px-5 py-24 md:px-8">
      <p className="eyebrow">404</p>
      <h1 className="font-display mt-4 text-5xl italic leading-[0.98] text-foreground md:text-6xl">{t.title}</h1>
      <p className="mt-5 text-lg text-muted">{t.text}</p>
      <Link
        href={`/${lang}/nights`}
        className="liquid-button liquid-button-primary mt-8 inline-flex min-h-13 items-center justify-center rounded-full px-8 text-base font-semibold"
      >
        {t.cta}
      </Link>
    </main>
  );
}
