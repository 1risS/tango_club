import { intlLocales, type Locale } from "@/lib/i18n/config";

// Outing dates and times are stored without time zone and always mean Buenos Aires local time.
// We format them as UTC so the server's own time zone never shifts them.

export function formatDate(date: string, locale: Locale, style: "long" | "short" = "long") {
  return new Intl.DateTimeFormat(intlLocales[locale], {
    weekday: style === "long" ? "long" : "short",
    day: "numeric",
    month: style === "long" ? "long" : "short",
    year: style === "long" ? "numeric" : undefined,
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

export function formatTime(time: string, locale: Locale) {
  return new Intl.DateTimeFormat(intlLocales[locale], {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(new Date(`1970-01-01T${time.slice(0, 5)}:00Z`));
}

/** Adds minutes to an "HH:MM[:SS]" time and returns "HH:MM", wrapping past midnight. */
export function addMinutes(time: string, minutes: number) {
  const [hours, mins] = time.split(":").map(Number);
  const total = (((hours * 60 + mins + minutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

export function formatList(items: readonly string[], locale: Locale) {
  return new Intl.ListFormat(intlLocales[locale], { style: "long", type: "conjunction" }).format(items);
}
