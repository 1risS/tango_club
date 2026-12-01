import Link from "next/link";
import { notFound } from "next/navigation";
import {
  cancelOutingAction,
  deleteBookingAction,
  deleteOutingAction,
  sendAttendanceNowAction,
  setBookingStatusAction,
  updateOutingAction,
} from "@/app/admin/actions";
import { ConfirmButton } from "@/app/admin/confirm-button";
import { OutingForm } from "@/app/admin/outing-form";
import { requireAdminAccess } from "@/lib/admin-auth";
import { listBookingsForOuting, type Booking } from "@/lib/bookings";
import { formatDate, formatTime } from "@/lib/format";
import { getOutingById, meetingTime } from "@/lib/outings";
import { TARGET_GROUP_SIZE } from "@/lib/site";

const levelLabels: Record<Booking["danceLevel"], string> = {
  first: "Nunca bailó",
  some: "Algunas clases",
  dancer: "Baila tango",
};

const statusLabels: Record<Booking["status"], { label: string; className: string }> = {
  booked: { label: "Sin responder", className: "border-line text-muted" },
  confirmed: { label: "Confirmó", className: "border-success/50 text-success" },
  declined: { label: "No viene", className: "border-danger/50 text-danger" },
};

function formatTimestamp(value: string) {
  return new Intl.DateTimeFormat("es-AR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Argentina/Buenos_Aires",
  }).format(new Date(value));
}

function StatusButton({ booking, status, label }: { booking: Booking; status: Booking["status"]; label: string }) {
  if (booking.status === status) {
    return null;
  }
  return (
    <form action={setBookingStatusAction}>
      <input type="hidden" name="bookingId" value={booking.id} />
      <input type="hidden" name="outingId" value={booking.outingId} />
      <input type="hidden" name="status" value={status} />
      <button type="submit" className="rounded-full border border-line px-3 py-1 text-xs text-muted hover:border-foreground/30 hover:text-foreground">
        {label}
      </button>
    </form>
  );
}

export default async function AdminOutingPage({ params, searchParams }: PageProps<"/admin/outings/[id]">) {
  await requireAdminAccess();
  const { id } = await params;
  const query = await searchParams;

  const outing = /^[0-9a-f-]{36}$/i.test(id) ? await getOutingById(id) : null;
  if (!outing) {
    notFound();
  }
  const bookings = await listBookingsForOuting(outing.id);

  const active = bookings.filter((booking) => booking.status !== "declined");
  const peopleBooked = active.reduce((sum, booking) => sum + booking.partySize, 0);
  const peopleConfirmed = bookings
    .filter((booking) => booking.status === "confirmed")
    .reduce((sum, booking) => sum + (booking.confirmedCount ?? booking.partySize), 0);
  const awaiting = bookings.filter((booking) => booking.status === "booked");
  const notYetAsked = awaiting.filter((booking) => !booking.attendanceRequestedAt).length;
  const emails = active.map((booking) => booking.email).join(", ");

  const notices: { tone: "ok" | "error"; text: string }[] = [];
  if (query.saved) notices.push({ tone: "ok", text: "Cambios guardados." });
  if (query.error) notices.push({ tone: "error", text: "Revisá los campos obligatorios (nombre, barrio, fecha y hora) y que el link de Maps empiece con https://." });
  if (query.reminded !== undefined) notices.push({ tone: "ok", text: `Pedido de confirmación enviado a ${query.reminded} reserva(s).` });
  if (query.cancelled !== undefined) notices.push({ tone: "ok", text: `Salida cancelada. Avisamos por mail a ${query.cancelled} reserva(s).` });
  if (query.failed && query.failed !== "0") notices.push({ tone: "error", text: `${query.failed} mail(s) no se pudieron enviar. Revisá la configuración de Mailgun.` });

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-20 pt-10 md:px-8">
      <Link href="/admin" className="text-sm text-muted hover:text-foreground">
        ← Salidas
      </Link>

      <div className="mt-4 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold text-accent-gold">
            {formatDate(outing.date, "es")} · encuentro {formatTime(meetingTime(outing), "es")} · clase {formatTime(outing.classTime, "es")}
          </p>
          <h1 className="font-display mt-1 text-4xl italic md:text-5xl">{outing.milongaName}</h1>
          {outing.cancelledAt ? <p className="mt-2 text-sm font-semibold text-danger">Cancelada</p> : null}
        </div>
        {outing.published && !outing.cancelledAt ? (
          <Link href={`/es/nights/${outing.slug}`} target="_blank" className="text-sm text-muted hover:text-foreground">
            Ver en el sitio ↗
          </Link>
        ) : null}
      </div>

      {notices.map((notice) => (
        <p
          key={notice.text}
          role="status"
          className={`mt-4 rounded-lg border px-4 py-3 text-sm ${notice.tone === "ok" ? "border-success/40 bg-success/10" : "border-danger/40 bg-danger/10"}`}
        >
          {notice.text}
        </p>
      ))}

      {/* ── Numbers ── */}
      <section className="mt-8 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-line bg-surface p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Anotados</p>
          <p className="mt-1 text-3xl font-semibold">
            {peopleBooked} <span className="text-base font-normal text-muted">/ {TARGET_GROUP_SIZE} de referencia</span>
          </p>
          <p className="text-sm text-muted">{active.length} reservas activas</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Confirmados</p>
          <p className="mt-1 text-3xl font-semibold">{peopleConfirmed}</p>
          <p className="text-sm text-muted">{awaiting.length} reservas sin responder</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Pedido de confirmación</p>
          <p className="mt-1 text-base">
            {notYetAsked > 0 ? `${notYetAsked} reserva(s) todavía no lo recibieron.` : "Todas las reservas sin responder ya lo recibieron."}
          </p>
          {notYetAsked > 0 && !outing.cancelledAt ? (
            <form action={sendAttendanceNowAction} className="mt-3">
              <input type="hidden" name="id" value={outing.id} />
              <button type="submit" className="liquid-button rounded-full px-4 py-2 text-sm font-semibold">
                Enviar ahora
              </button>
            </form>
          ) : null}
        </div>
      </section>

      {/* ── Bookings ── */}
      <section id="reservas" className="mt-12">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="font-display text-3xl italic">Reservas</h2>
          {emails ? (
            <a href={`mailto:?bcc=${encodeURIComponent(emails)}`} className="text-sm text-accent-gold hover:underline">
              Escribirle a todo el grupo
            </a>
          ) : null}
        </div>

        {bookings.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-line p-6 text-muted">Todavía no hay reservas.</p>
        ) : (
          <ul className="mt-4 divide-y divide-line rounded-xl border border-line">
            {bookings.map((booking) => (
              <li key={booking.id} className="grid gap-3 p-4 md:grid-cols-[1.5fr_0.6fr_1fr_1.3fr] md:items-center">
                <div>
                  <p className="font-semibold">{booking.name}</p>
                  <a href={`mailto:${booking.email}`} className="text-sm text-muted hover:text-foreground">
                    {booking.email}
                  </a>
                  <p className="text-xs text-muted">
                    {levelLabels[booking.danceLevel]} · {booking.locale.toUpperCase()} · {formatTimestamp(booking.createdAt)}
                    {booking.bookingEmailSent ? "" : " · ⚠ mail de reserva no enviado"}
                  </p>
                </div>
                <div className="text-sm">
                  <p>
                    {booking.partySize} {booking.partySize === 1 ? "persona" : "personas"}
                  </p>
                  {booking.status === "confirmed" && booking.confirmedCount !== booking.partySize ? (
                    <p className="text-xs text-muted">confirmó {booking.confirmedCount}</p>
                  ) : null}
                </div>
                <div>
                  <span className={`inline-block rounded-full border px-3 py-1 text-xs font-semibold ${statusLabels[booking.status].className}`}>
                    {statusLabels[booking.status].label}
                  </span>
                  {booking.status === "booked" && booking.attendanceRequestedAt ? (
                    <p className="mt-1 text-xs text-muted">pedido enviado {formatTimestamp(booking.attendanceRequestedAt)}</p>
                  ) : null}
                </div>
                <div className="flex flex-wrap gap-2 md:justify-end">
                  <StatusButton booking={booking} status="confirmed" label="Marcar confirmó" />
                  <StatusButton booking={booking} status="declined" label="Marcar no viene" />
                  <StatusButton booking={booking} status="booked" label="Sin responder" />
                  <form action={deleteBookingAction}>
                    <input type="hidden" name="bookingId" value={booking.id} />
                    <input type="hidden" name="outingId" value={booking.outingId} />
                    <ConfirmButton message={`¿Borrar la reserva de ${booking.name}?`} className="rounded-full border border-line px-3 py-1 text-xs text-danger hover:border-danger/50">
                      Borrar
                    </ConfirmButton>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ── Edit ── */}
      <section className="mt-16 rounded-xl border border-line bg-panel p-6 md:p-8">
        <h2 className="font-display mb-8 text-3xl italic">Editar salida</h2>
        <OutingForm outing={outing} action={updateOutingAction} submitLabel="Guardar cambios" />
      </section>

      {/* ── Danger zone ── */}
      <section className="mt-10 grid gap-4 rounded-xl border border-danger/30 p-6 md:grid-cols-2">
        {!outing.cancelledAt ? (
          <form action={cancelOutingAction}>
            <input type="hidden" name="id" value={outing.id} />
            <p className="font-semibold">Cancelar la salida</p>
            <p className="mt-1 text-sm text-muted">
              Se deja de mostrar en el sitio y se avisa por mail a las {active.length} reserva(s) activas.
            </p>
            <ConfirmButton
              message="¿Cancelar la salida y mandar el mail de cancelación a todas las reservas?"
              className="mt-3 rounded-full border border-danger/50 px-4 py-2 text-sm font-semibold text-danger hover:bg-danger/10"
            >
              Cancelar y avisar
            </ConfirmButton>
          </form>
        ) : (
          <p className="text-sm text-muted">Esta salida ya está cancelada.</p>
        )}
        <form action={deleteOutingAction}>
          <input type="hidden" name="id" value={outing.id} />
          <p className="font-semibold">Borrar la salida</p>
          <p className="mt-1 text-sm text-muted">Borra la salida y sus reservas, sin avisar a nadie. Usalo solo para pruebas o errores de carga.</p>
          <ConfirmButton
            message="¿Borrar la salida y todas sus reservas? No se puede deshacer."
            className="mt-3 rounded-full border border-danger/50 px-4 py-2 text-sm font-semibold text-danger hover:bg-danger/10"
          >
            Borrar definitivamente
          </ConfirmButton>
        </form>
      </section>
    </main>
  );
}
