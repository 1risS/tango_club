import Link from "next/link";
import { createOutingAction } from "@/app/admin/actions";
import { OutingForm } from "@/app/admin/outing-form";
import { requireAdminAccess } from "@/lib/admin-auth";

export default async function NewOutingPage({ searchParams }: PageProps<"/admin/outings/new">) {
  await requireAdminAccess();
  const { error } = await searchParams;

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 pb-20 pt-10 md:px-8">
      <Link href="/admin" className="text-sm text-muted hover:text-foreground">
        ← Salidas
      </Link>
      <h1 className="font-display mt-4 text-4xl italic md:text-5xl">Nueva salida</h1>
      {error ? (
        <p role="alert" className="mt-6 rounded-lg border border-danger/40 bg-danger/10 px-4 py-3 text-sm">
          Revisá los campos obligatorios (nombre, barrio, fecha y hora) y que el link de Maps empiece con https://.
        </p>
      ) : null}
      <div className="mt-8">
        <OutingForm action={createOutingAction} submitLabel="Crear salida" />
      </div>
    </main>
  );
}
