"use server";

import { redirect } from "next/navigation";
import {
  clearAdminSession,
  createAdminSession,
  requireAdminAccess,
  validateAdminCredentials,
} from "@/lib/admin-auth";
import { deleteBooking, setBookingStatus, type BookingStatus } from "@/lib/bookings";
import { getBaseUrl } from "@/lib/emails";
import { cancelOutingAndNotify, sendAttendanceChecks } from "@/lib/notifications";
import { createOuting, deleteOuting, updateOuting, type OutingInput } from "@/lib/outings";

export async function loginAdminAction(formData: FormData) {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!validateAdminCredentials(username, password)) {
    redirect("/admin/login?error=invalid");
  }

  await createAdminSession();
  redirect("/admin");
}

export async function logoutAdminAction() {
  await clearAdminSession();
  redirect("/admin/login");
}

// ── Outings ─────────────────────────────────────────────────────

function text(formData: FormData, name: string) {
  return String(formData.get(name) ?? "").trim();
}

function readOutingForm(formData: FormData): OutingInput | null {
  const input: OutingInput = {
    milongaName: text(formData, "milongaName"),
    neighborhood: text(formData, "neighborhood"),
    milongaAddress: text(formData, "milongaAddress"),
    date: text(formData, "date"),
    classTime: text(formData, "classTime"),
    hasExhibition: formData.get("hasExhibition") === "on",
    hasLiveOrchestra: formData.get("hasLiveOrchestra") === "on",
    descriptions: {
      en: text(formData, "descriptionEn"),
      es: text(formData, "descriptionEs"),
      pt: text(formData, "descriptionPt"),
    },
    meetingPoint: {
      name: text(formData, "meetingPointName"),
      address: text(formData, "meetingPointAddress"),
      url: text(formData, "meetingPointUrl"),
    },
    published: formData.get("published") === "on",
  };

  const valid =
    input.milongaName &&
    input.neighborhood &&
    /^\d{4}-\d{2}-\d{2}$/.test(input.date) &&
    /^\d{2}:\d{2}$/.test(input.classTime) &&
    (!input.meetingPoint.url || /^https?:\/\//.test(input.meetingPoint.url));

  return valid ? input : null;
}

export async function createOutingAction(formData: FormData) {
  await requireAdminAccess();
  const input = readOutingForm(formData);
  if (!input) {
    redirect("/admin/outings/new?error=invalid");
  }
  const id = await createOuting(input);
  redirect(`/admin/outings/${id}?saved=1`);
}

export async function updateOutingAction(formData: FormData) {
  await requireAdminAccess();
  const id = text(formData, "id");
  const input = readOutingForm(formData);
  if (!input) {
    redirect(`/admin/outings/${id}?error=invalid`);
  }
  await updateOuting(id, input);
  redirect(`/admin/outings/${id}?saved=1`);
}

export async function deleteOutingAction(formData: FormData) {
  await requireAdminAccess();
  await deleteOuting(text(formData, "id"));
  redirect("/admin");
}

export async function cancelOutingAction(formData: FormData) {
  await requireAdminAccess();
  const id = text(formData, "id");
  const summary = await cancelOutingAndNotify(id, await getBaseUrl());
  redirect(`/admin/outings/${id}?cancelled=${summary.sent}&failed=${summary.failed}`);
}

export async function sendAttendanceNowAction(formData: FormData) {
  await requireAdminAccess();
  const id = text(formData, "id");
  const summary = await sendAttendanceChecks(await getBaseUrl(), id);
  redirect(`/admin/outings/${id}?reminded=${summary.sent}&failed=${summary.failed}`);
}

// ── Bookings ────────────────────────────────────────────────────

export async function setBookingStatusAction(formData: FormData) {
  await requireAdminAccess();
  const status = text(formData, "status") as BookingStatus;
  if (["booked", "confirmed", "declined"].includes(status)) {
    await setBookingStatus(text(formData, "bookingId"), status);
  }
  redirect(`/admin/outings/${text(formData, "outingId")}#reservas`);
}

export async function deleteBookingAction(formData: FormData) {
  await requireAdminAccess();
  await deleteBooking(text(formData, "bookingId"));
  redirect(`/admin/outings/${text(formData, "outingId")}#reservas`);
}
