import Link from "next/link";
import { OchoMark } from "@/components/ocho-mark";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";

export function SiteFooter({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const links = [
    { href: `/${locale}/nights`, label: dict.nav.nights },
    { href: `/${locale}/about`, label: dict.nav.about },
    { href: `/${locale}/faq`, label: dict.nav.faq },
  ];

  return (
    <footer className="mt-auto border-t border-line bg-panel">
      <div className="mx-auto grid w-full max-w-7xl gap-8 px-5 py-10 md:grid-cols-[1.4fr_1fr] md:px-8">
        <div>
          <p className="flex items-center gap-3 font-display text-3xl text-foreground">
            <OchoMark className="h-10 w-10" ringColor="var(--panel)" />
            La Yunta
          </p>
          <p className="mt-2 max-w-md text-base leading-7 text-muted">{dict.footer.tagline}</p>
          <p className="mt-4 max-w-md text-sm leading-6 text-muted">{dict.footer.questions}</p>
        </div>
        <nav className="flex flex-col gap-3 text-base md:items-end" aria-label="Footer">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="text-muted transition-colors hover:text-foreground">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
