import "server-only";

import {
  listActiveBookingsForOuting,
  listBookingsAwaitingAttendanceCheck,
  markAttendanceRequested,
} from "@/lib/bookings";
import { buildAttendanceEmail, buildCancellationEmail } from "@/lib/emails";
import { sendEmail } from "@/lib/mailgun";
import { getOutingById, markOutingCancelled, type Outing } from "@/lib/outings";

export type DispatchSummary = { sent: number; failed: number };

/**
 * Sends the "are you still coming?" email to every booking that hasn't received it yet.
 * Without outingId: all outings happening today or tomorrow (used by the daily cron).
 * With outingId: that outing only (the "send now" button in the admin).
 */
export async function sendAttendanceChecks(baseUrl: string, outingId?: string): Promise<DispatchSummary> {
  const bookings = await listBookingsAwaitingAttendanceCheck(outingId);
  const outings = new Map<string, Outing | null>();
  const summary: DispatchSummary = { sent: 0, failed: 0 };

  for (const booking of bookings) {
    if (!outings.has(booking.outingId)) {
      outings.set(booking.outingId, await getOutingById(booking.outingId));
    }
    const outing = outings.get(booking.outingId);
    if (!outing) {
      continue;
    }

    const result = await sendEmail(buildAttendanceEmail(outing, booking, baseUrl));
    if (result.sent) {
      await markAttendanceRequested(booking.id);
      summary.sent += 1;
    } else {
      summary.failed += 1;
    }
  }

  return summary;
}

export async function cancelOutingAndNotify(outingId: string, baseUrl: string): Promise<DispatchSummary> {
  const outing = await getOutingById(outingId);
  if (!outing) {
    return { sent: 0, failed: 0 };
  }

  await markOutingCancelled(outingId);

  const summary: DispatchSummary = { sent: 0, failed: 0 };
  for (const booking of await listActiveBookingsForOuting(outingId)) {
    const result = await sendEmail(buildCancellationEmail(outing, booking, baseUrl));
    summary[result.sent ? "sent" : "failed"] += 1;
  }
  return summary;
}
