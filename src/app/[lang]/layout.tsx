import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cormorant, manrope } from "@/app/fonts";
import { MotionProvider } from "@/components/motion/motion-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getDictionary } from "@/lib/i18n";
import { hasLocale, locales } from "@/lib/i18n/config";
import "../globals.css";

// Runs before first paint: marks the page for animation (so animated elements start hidden instead of
// flashing), unless the visitor prefers reduced motion. Safety net: if the motion code hasn't started
// after 4s (blocked script, old browser…), it removes the class so all content shows.
const MOTION_BOOTSTRAP = `(function(){try{if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;var d=document.documentElement;d.classList.add("motion");setTimeout(function(){if(!window.__laYuntaMotion)d.classList.remove("motion")},4000)}catch(e){}})();`;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) {
    return {};
  }
  const dict = getDictionary(lang);
  return {
    title: { default: dict.meta.title, template: "%s · La Yunta" },
    description: dict.meta.description,
    metadataBase: process.env.SITE_URL ? new URL(process.env.SITE_URL) : undefined,
    alternates: {
      languages: Object.fromEntries(locales.map((locale) => [locale, `/${locale}`])),
    },
    openGraph: {
      title: dict.meta.title,
      description: dict.meta.description,
      siteName: "La Yunta",
      type: "website",
    },
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) {
    notFound();
  }
  const dict = getDictionary(lang);

  return (
    // suppressHydrationWarning: the inline script below adds the `motion` class before React hydrates.
    <html lang={lang} className={`${manrope.variable} ${cormorant.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MOTION_BOOTSTRAP }} />
      </head>
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <SiteHeader locale={lang} labels={dict.nav} />
        {children}
        <SiteFooter locale={lang} dict={dict} />
        <MotionProvider />
      </body>
    </html>
  );
}
