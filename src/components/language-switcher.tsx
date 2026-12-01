"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { localeNames, locales, switchLocalePath, type Locale } from "@/lib/i18n/config";

export function LanguageSwitcher({ locale, label }: { locale: Locale; label: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-label={`${label}: ${localeNames[locale]}`}
        onClick={() => setIsOpen((open) => !open)}
        className="flex h-10 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-sm font-semibold uppercase text-foreground transition-colors hover:border-foreground/30"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
        </svg>
        {locale}
      </button>

      {isOpen ? (
        <ul className="absolute right-0 top-12 z-50 min-w-40 overflow-hidden rounded-xl border border-line bg-surface py-1 shadow-[0_16px_40px_rgba(0,0,0,0.5)]">
          {locales.map((option) => (
            <li key={option}>
              <Link
                href={switchLocalePath(pathname, option)}
                hrefLang={option}
                lang={option}
                aria-current={option === locale ? "true" : undefined}
                onClick={(event) => {
                  setIsOpen(false);
                  // Keep the query string (e.g. the attendance token) when switching language.
                  if (window.location.search) {
                    event.preventDefault();
                    router.push(switchLocalePath(pathname, option) + window.location.search);
                  }
                }}
                className="flex items-center justify-between gap-4 px-4 py-2.5 text-sm text-muted transition-colors hover:bg-foreground/5 hover:text-foreground aria-[current=true]:text-foreground"
              >
                {localeNames[option]}
                {option === locale ? <span aria-hidden="true">✓</span> : null}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
