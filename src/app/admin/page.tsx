import Link from "next/link";
import { requireAdminAccess } from "@/lib/admin-auth";
import { formatDate, formatTime } from "@/lib/format";
import { listOutingsForAdmin, meetingTime, type OutingWithStats } from "@/lib/outings";
import { TARGET_GROUP_SIZE } from "@/lib/site";

function OutingRow({ outing }: { outing: OutingWithStats }) {
  const status = outing.cancelledAt ? "Cancelada" : outing.published ? null : "Borrador";

  return (
    <li>
      <Link
        href={`/admin/outings/${outing.id}`}
        className="grid gap-3 rounded-xl border border-line bg-surface p-5 transition-colors hover:border-foreground/25 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:items-center"
      >
        <div>
          <p className="text-sm font-semibold text-accent-gold">{formatDate(outing.date, "es")}</p>
          <p className="font-display mt-1 text-2xl italic">
            {outing.milongaName}
            {status ? <span className="ml-3 rounded-full border border-line px-2 py-0.5 align-middle font-sans text-xs not-italic text-muted">{status}</span> : null}
          </p>
          <p className="text-sm text-muted">
            {outing.neighborhood} · encuentro {formatTime(meetingTime(outing), "es")}
          </p>
        </div>
        <Stat label="Anotados" value={`${outing.peopleBooked} / ${TARGET_GROUP_SIZE}`} hint={`${outing.bookingCount} reservas`} />
        <Stat label="Confirmados" value={String(outing.peopleConfirmed)} hint={`${outing.bookingsAwaiting} sin responder`} />
        <Stat label="No vienen" value={String(outing.peopleDeclined)} />
      </Link>
    </li>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">{label}</p>
      <p className="text-xl font-semibold">{value}</p>
      {hint ? <p className="text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

export default async function AdminPage() {
  await requireAdminAccess();
  const [upcoming, past] = await Promise.all([listOutingsForAdmin("upcoming"), listOutingsForAdmin("past")]);

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-20 pt-10 md:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-4xl italic md:text-5xl">Próximas salidas</h1>
          <p className="mt-2 text-base text-muted">
            Los números de reservas y confirmados solo los ves vos. El pedido de confirmación se manda solo el día anterior.
          </p>
        </div>
        <Link
          href="/admin/outings/new"
          className="liquid-button liquid-button-primary inline-flex min-h-12 shrink-0 items-center justify-center rounded-full px-6 text-base font-semibold"
        >
          + Nueva salida
        </Link>
      </div>

      {upcoming.length > 0 ? (
        <ul className="mt-8 flex flex-col gap-3">
          {upcoming.map((outing) => (
            <OutingRow key={outing.id} outing={outing} />
          ))}
        </ul>
      ) : (
        <p className="mt-8 rounded-xl border border-dashed border-line p-6 text-base text-muted">
          No hay salidas próximas. Cargá la primera con “Nueva salida”.
        </p>
      )}

      {past.length > 0 ? (
        <details className="mt-14">
          <summary className="cursor-pointer font-display text-2xl italic text-muted">Salidas pasadas ({past.length})</summary>
          <ul className="mt-6 flex flex-col gap-3">
            {past.map((outing) => (
              <OutingRow key={outing.id} outing={outing} />
            ))}
          </ul>
        </details>
      ) : null}
    </main>
  );
}
