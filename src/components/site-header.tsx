"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ShaderLogo } from "@/components/shader-logo";
import type { Locale } from "@/lib/i18n/config";

type SiteHeaderProps = {
  locale: Locale;
  labels: {
    nights: string;
    how: string;
    about: string;
    faq: string;
    book: string;
    language: string;
    openMenu: string;
    closeMenu: string;
    home: string;
  };
};

export function SiteHeader({ locale, labels }: SiteHeaderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const items = [
    { href: `/${locale}/nights`, label: labels.nights },
    { href: `/${locale}#how`, label: labels.how },
    { href: `/${locale}/about`, label: labels.about },
    { href: `/${locale}/faq`, label: labels.faq },
  ];

  const isActive = (href: string) => !href.includes("#") && pathname.startsWith(href);
  const close = () => setIsOpen(false);

  return (
    <header data-site-header className="sticky top-0 z-50 border-b border-line bg-background/95 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 py-3 md:px-8">
        <Link href={`/${locale}`} className="inline-flex min-w-0 items-center gap-3" onClick={close} aria-label={labels.home}>
          <ShaderLogo className="h-10 w-10 shrink-0 rounded-full" />
          <span className="font-display text-[1.6rem] leading-none text-foreground">La Yunta</span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-muted lg:flex" aria-label="Main">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className="transition-colors hover:text-foreground aria-[current=page]:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher locale={locale} label={labels.language} />
          <Link
            href={`/${locale}/nights`}
            className="liquid-button liquid-button-primary hidden min-h-10 items-center rounded-full px-5 text-sm font-semibold sm:inline-flex"
          >
            {labels.book}
          </Link>
          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls="mobile-nav"
            aria-label={isOpen ? labels.closeMenu : labels.openMenu}
            onClick={() => setIsOpen((open) => !open)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface lg:hidden"
          >
            <span className="relative block h-3.5 w-5" aria-hidden="true">
              <span className={`absolute left-0 block h-0.5 w-5 rounded-full bg-foreground transition-all duration-200 ${isOpen ? "top-1/2 -translate-y-1/2 rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 top-1/2 block h-0.5 w-5 -translate-y-1/2 rounded-full bg-foreground transition-opacity duration-200 ${isOpen ? "opacity-0" : "opacity-100"}`} />
              <span className={`absolute left-0 block h-0.5 w-5 rounded-full bg-foreground transition-all duration-200 ${isOpen ? "top-1/2 -translate-y-1/2 -rotate-45" : "bottom-0"}`} />
            </span>
          </button>
        </div>
      </div>

      {isOpen ? (
        <nav id="mobile-nav" className="grid gap-1 border-t border-line px-5 pb-5 pt-2 lg:hidden" aria-label="Main">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={close}
              aria-current={isActive(item.href) ? "page" : undefined}
              className="block border-b border-line/60 py-3 text-base font-medium text-muted transition-colors hover:text-foreground aria-[current=page]:text-foreground"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href={`/${locale}/nights`}
            onClick={close}
            className="liquid-button liquid-button-primary mt-3 inline-flex min-h-12 items-center justify-center rounded-full px-5 text-base font-semibold sm:hidden"
          >
            {labels.book}
          </Link>
        </nav>
      ) : null}
    </header>
  );
}
