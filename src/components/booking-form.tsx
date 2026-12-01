"use client";

import { useActionState, useState } from "react";
import { bookOutingAction, type BookingFormState } from "@/app/[lang]/nights/[slug]/actions";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import type { Locale } from "@/lib/i18n/config";

type BookingFormProps = {
  slug: string;
  locale: Locale;
  meetingTimeLabel: string;
  price: number;
  maxPartySize: number;
  t: Dictionary["form"];
};

const initialState: BookingFormState = { status: "idle" };

export function BookingForm(props: BookingFormProps) {
  // Remounting with a new key resets the action state, for "make another booking".
  const [formKey, setFormKey] = useState(0);
  return <BookingFormInner key={formKey} {...props} onReset={() => setFormKey((key) => key + 1)} />;
}

function BookingFormInner({
  slug,
  locale,
  meetingTimeLabel,
  price,
  maxPartySize,
  t,
  onReset,
}: BookingFormProps & { onReset: () => void }) {
  const [state, formAction, isPending] = useActionState(bookOutingAction, initialState);

  if (state.status === "success") {
    return (
      <div role="status" className="rounded-xl border border-success/40 bg-success/10 p-6">
        <p className="font-display text-3xl italic text-foreground">{t.successTitle}</p>
        <p className="mt-3 text-base leading-7 text-foreground/85">
          {fill(state.emailSent ? t.successText : t.successNoEmail, { email: state.email })}
        </p>
        <button
          type="button"
          onClick={onReset}
          className="mt-5 text-sm font-semibold text-accent-gold hover:underline"
        >
          {t.another}
        </button>
      </div>
    );
  }

  const errors = state.status === "error" ? state.errors : {};
  const values = state.status === "error" ? state.values : undefined;
  const fieldError = (field: keyof typeof errors) =>
    errors[field] ? (
      <p id={`${field}-error`} className="text-sm text-danger">
        {t.errors[field]}
      </p>
    ) : null;

  return (
    <form action={formAction} noValidate className="flex flex-col gap-5">
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="locale" value={locale} />

      <div className="flex flex-col gap-2">
        <label htmlFor="booking-name" className="text-sm font-semibold text-foreground">
          {t.name}
        </label>
        <input
          id="booking-name"
          name="name"
          autoComplete="name"
          required
          defaultValue={values?.name}
          placeholder={t.namePlaceholder}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? "name-error" : undefined}
          className="liquid-input rounded-lg px-4 py-3 text-base"
        />
        {fieldError("name")}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="booking-email" className="text-sm font-semibold text-foreground">
          {t.email}
        </label>
        <input
          id="booking-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          defaultValue={values?.email}
          placeholder={t.emailPlaceholder}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? "email-error email-help" : "email-help"}
          className="liquid-input rounded-lg px-4 py-3 text-base"
        />
        <p id="email-help" className="text-sm text-muted">
          {t.emailHelp}
        </p>
        {fieldError("email")}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="booking-party" className="text-sm font-semibold text-foreground">
          {t.party}
        </label>
        <select
          id="booking-party"
          name="party"
          defaultValue={values?.party ?? "1"}
          aria-invalid={errors.party ? true : undefined}
          className="liquid-input rounded-lg px-4 py-3 text-base"
        >
          {Array.from({ length: maxPartySize }, (_, index) => index + 1).map((count) => (
            <option key={count} value={count}>
              {count === 1 ? t.personOne : fill(t.personMany, { count })}
            </option>
          ))}
        </select>
        {fieldError("party")}
      </div>

      <fieldset className="flex flex-col gap-2" aria-describedby={errors.level ? "level-error" : undefined}>
        <legend className="mb-2 text-sm font-semibold text-foreground">{t.level}</legend>
        {(["first", "some", "dancer"] as const).map((level) => (
          <label key={level} className="flex cursor-pointer items-center gap-3 rounded-lg border border-line bg-panel px-4 py-3 text-base text-foreground/90 has-checked:border-accent-gold">
            <input
              type="radio"
              name="level"
              value={level}
              defaultChecked={values?.level === level}
              className="h-4 w-4 accent-(--accent-gold)"
            />
            {t.levels[level]}
          </label>
        ))}
        {fieldError("level")}
      </fieldset>

      <div className="flex flex-col gap-2">
        <label className="flex cursor-pointer items-start gap-3 text-sm leading-6 text-foreground/90">
          <input
            type="checkbox"
            name="punctuality"
            required
            aria-invalid={errors.punctuality ? true : undefined}
            aria-describedby={errors.punctuality ? "punctuality-error" : undefined}
            className="mt-1 h-4 w-4 shrink-0 accent-(--accent-gold)"
          />
          {fill(t.punctuality, { time: meetingTimeLabel })}
        </label>
        {fieldError("punctuality")}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="liquid-button liquid-button-primary inline-flex min-h-13 w-full items-center justify-center rounded-full px-8 text-base font-semibold disabled:cursor-wait disabled:opacity-60"
      >
        {isPending ? t.submitting : t.submit}
      </button>
      <p className="text-center text-sm text-muted">{fill(t.payNote, { price })}</p>

      <div aria-live="polite">
        {state.status === "error" && state.formError ? (
          <p className="rounded-lg border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-foreground">
            {t.errors[state.formError]}
          </p>
        ) : null}
      </div>
    </form>
  );
}
