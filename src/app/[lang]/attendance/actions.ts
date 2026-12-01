"use server";

import { redirect } from "next/navigation";
import { getBookingByToken, respondToAttendance } from "@/lib/bookings";
import { hasLocale } from "@/lib/i18n/config";
import { getOutingById } from "@/lib/outings";
import { MAX_PARTY_SIZE } from "@/lib/site";

export async function respondAttendanceAction(formData: FormData) {
  const token = String(formData.get("token") ?? "");
  const lang = String(formData.get("lang") ?? "");
  const answer = formData.get("answer") === "yes" ? "yes" : "no";
  const count = Math.min(Math.max(Math.trunc(Number(formData.get("count"))) || 1, 1), MAX_PARTY_SIZE);

  const booking = await getBookingByToken(token);
  if (booking) {
    const outing = await getOutingById(booking.outingId);
    if (outing && !outing.cancelledAt) {
      await respondToAttendance(token, answer, count);
    }
  }

  redirect(`/${hasLocale(lang) ? lang : "en"}/attendance?token=${encodeURIComponent(token)}`);
}
