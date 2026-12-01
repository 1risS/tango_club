import type { Metadata } from "next";
import Link from "next/link";
import { logoutAdminAction } from "@/app/admin/actions";
import { cormorant, manrope } from "@/app/fonts";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import "../globals.css";

export const metadata: Metadata = {
  title: "Admin · La Yunta",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const isAuthenticated = await isAdminAuthenticated();

  return (
    <html lang="es" className={`${manrope.variable} ${cormorant.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <header className="border-b border-line bg-panel">
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-4 md:px-8">
            <Link href="/admin" className="font-display text-2xl italic">
              La Yunta <span className="font-sans text-sm not-italic text-muted">· admin</span>
            </Link>
            <div className="flex items-center gap-4 text-sm">
              <Link href="/es" target="_blank" className="text-muted hover:text-foreground">
                Ver sitio ↗
              </Link>
              {isAuthenticated ? (
                <form action={logoutAdminAction}>
                  <button type="submit" className="text-muted hover:text-foreground">
                    Cerrar sesión
                  </button>
                </form>
              ) : null}
            </div>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
