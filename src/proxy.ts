import { NextResponse, type NextRequest } from "next/server";
import { hasLocale, LOCALE_COOKIE, matchAcceptLanguage } from "@/lib/i18n/config";

/**
 * Public pages live under /en, /es and /pt.
 * - A path with a locale is served as is, and the locale is remembered in a cookie.
 * - A path without one is redirected: remembered locale first, then the browser's language, then English.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const firstSegment = pathname.split("/")[1] ?? "";

  if (hasLocale(firstSegment)) {
    const response = NextResponse.next();
    if (request.cookies.get(LOCALE_COOKIE)?.value !== firstSegment) {
      response.cookies.set(LOCALE_COOKIE, firstSegment, {
        path: "/",
        maxAge: 60 * 60 * 24 * 365,
        sameSite: "lax",
      });
    }
    return response;
  }

  const remembered = request.cookies.get(LOCALE_COOKIE)?.value ?? "";
  const locale = hasLocale(remembered)
    ? remembered
    : matchAcceptLanguage(request.headers.get("accept-language"));

  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip the admin, API routes, Next internals and any file with an extension (favicon, images…).
  matcher: ["/((?!admin|api|_next|.*\\.[\\w]+$).*)"],
};
