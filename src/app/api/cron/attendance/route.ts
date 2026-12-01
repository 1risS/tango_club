import { NextResponse } from "next/server";
import { sendAttendanceChecks } from "@/lib/notifications";

/**
 * Daily job: emails "are you still coming?" to every booking for an outing happening
 * today or tomorrow (Buenos Aires time) that hasn't received it yet.
 *
 * Protected by CRON_SECRET. On Vercel, vercel.json schedules it and Vercel sends
 * the secret automatically as "Authorization: Bearer <CRON_SECRET>".
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const baseUrl = process.env.SITE_URL?.trim().replace(/\/$/, "") || new URL(request.url).origin;
  const summary = await sendAttendanceChecks(baseUrl);
  return NextResponse.json(summary);
}
