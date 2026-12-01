import { redirect } from "next/navigation";
import { loginAdminAction } from "@/app/admin/actions";
import { isAdminAuthenticated } from "@/lib/admin-auth";

export default async function AdminLoginPage({ searchParams }: PageProps<"/admin/login">) {
  if (await isAdminAuthenticated()) {
    redirect("/admin");
  }

  const { error } = await searchParams;

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-5 py-16">
      <h1 className="font-display text-4xl italic">Acceso privado</h1>
      <p className="mt-3 text-base text-muted">Panel para cargar salidas y ver reservas.</p>

      <form action={loginAdminAction} className="mt-8 flex flex-col gap-5">
        <label className="flex flex-col gap-2 text-sm font-semibold">
          Usuario
          <input type="text" name="username" autoComplete="username" required className="liquid-input rounded-lg px-4 py-3 text-base font-normal" />
        </label>
        <label className="flex flex-col gap-2 text-sm font-semibold">
          Contraseña
          <input type="password" name="password" autoComplete="current-password" required className="liquid-input rounded-lg px-4 py-3 text-base font-normal" />
        </label>
        <button type="submit" className="liquid-button liquid-button-primary mt-2 min-h-12 rounded-full px-6 text-base font-semibold">
          Entrar
        </button>
      </form>

      {error === "invalid" ? (
        <p role="alert" className="mt-5 rounded-lg border border-danger/40 bg-danger/10 px-4 py-3 text-sm">
          El usuario o la contraseña no coinciden.
        </p>
      ) : null}
    </main>
  );
}
