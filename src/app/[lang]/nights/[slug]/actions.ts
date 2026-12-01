"use server";

import { createBooking, danceLevels, markBookingEmailSent, type DanceLevel } from "@/lib/bookings";
import { buildBookingEmail, getBaseUrl, notifyHostOfBooking } from "@/lib/emails";
import { hasLocale } from "@/lib/i18n/config";
import { sendEmail } from "@/lib/mailgun";
import { getPublishedOutingBySlug, getTodayInBuenosAires } from "@/lib/outings";
import { MAX_PARTY_SIZE } from "@/lib/site";

export type BookingFormField = "name" | "email" | "party" | "level" | "punctuality";

export type BookingFormState =
  | { status: "idle" }
  | {
      status: "error";
      /** Keys into dict.form.errors */
      errors: Partial<Record<BookingFormField, true>>;
      formError?: "unavailable" | "generic";
      values: { name: string; email: string; party: string; level: string };
    }
  | { status: "success"; email: string; emailSent: boolean };

export async function bookOutingAction(_previous: BookingFormState, formData: FormData): Promise<BookingFormState> {
  const values = {
    name: String(formData.get("name") ?? "").trim().slice(0, 120),
    email: String(formData.get("email") ?? "").trim().toLowerCase().slice(0, 200),
    party: String(formData.get("party") ?? ""),
    level: String(formData.get("level") ?? ""),
  };
  const slug = String(formData.get("slug") ?? "");
  const localeValue = String(formData.get("locale") ?? "");
  const locale = hasLocale(localeValue) ? localeValue : "en";
  const partySize = Number(values.party);

  const errors: Partial<Record<BookingFormField, true>> = {};
  if (values.name.length < 2) errors.name = true;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = true;
  if (!Number.isInteger(partySize) || partySize < 1 || partySize > MAX_PARTY_SIZE) errors.party = true;
  if (!(danceLevels as readonly string[]).includes(values.level)) errors.level = true;
  if (formData.get("punctuality") !== "on") errors.punctuality = true;

  if (Object.keys(errors).length > 0) {
    return { status: "error", errors, values };
  }

  try {
    const outing = await getPublishedOutingBySlug(slug);
    if (!outing || outing.cancelledAt || outing.date < (await getTodayInBuenosAires())) {
      return { status: "error", errors: {}, formError: "unavailable", values };
    }

    const booking = await createBooking({
      outingId: outing.id,
      name: values.name,
      email: values.email,
      partySize,
      danceLevel: values.level as DanceLevel,
      locale,
    });

    const baseUrl = await getBaseUrl();
    const result = await sendEmail(buildBookingEmail(outing, booking));
    if (result.sent) {
      await markBookingEmailSent(booking.id);
    }
    await notifyHostOfBooking(outing, booking, baseUrl);

    return { status: "success", email: booking.email, emailSent: result.sent };
  } catch (error) {
    console.error("[booking] failed", error);
    return { status: "error", errors: {}, formError: "generic", values };
  }
}
