import Link from "next/link";
import { formatDate, formatTime } from "@/lib/format";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import type { Locale } from "@/lib/i18n/config";
import { meetingTime, type Outing } from "@/lib/outings";
import { PRICE_USD } from "@/lib/site";

export function OutingCard({ outing, locale, dict }: { outing: Outing; locale: Locale; dict: Dictionary }) {
  return (
    <Link
      href={`/${locale}/nights/${outing.slug}`}
      className="group flex h-full flex-col rounded-xl border border-line bg-surface p-6 transition duration-300 hover:-translate-y-1 hover:border-foreground/25 hover:shadow-[0_24px_56px_rgba(0,0,0,0.44)]"
    >
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-accent-gold">
        {formatDate(outing.date, locale)}
      </p>
      <h3 className="font-display mt-3 text-[2.1rem] italic leading-[1.05] text-foreground">{outing.milongaName}</h3>
      <p className="mt-1 text-base text-muted">{outing.neighborhood}</p>

      <ul className="mb-6 mt-5 flex flex-wrap gap-2">
        {outing.hasExhibition ? <li className="liquid-chip rounded-full px-3 py-1 text-sm text-foreground/85">{dict.common.exhibition}</li> : null}
        {outing.hasLiveOrchestra ? <li className="liquid-chip rounded-full px-3 py-1 text-sm text-foreground/85">{dict.common.orchestra}</li> : null}
      </ul>

      <div className="mt-auto flex items-end justify-between gap-4 border-t border-line pt-5">
        <div>
          <p className="text-base text-foreground">{fill(dict.common.meetAt, { time: formatTime(meetingTime(outing), locale) })}</p>
          <p className="text-sm text-muted">
            {fill(dict.common.price, { price: PRICE_USD })} {dict.common.perPerson}
          </p>
        </div>
        <span className="text-sm font-semibold text-foreground transition-transform group-hover:translate-x-1" aria-hidden="true">
          {dict.common.seeNight} →
        </span>
      </div>
    </Link>
  );
}
