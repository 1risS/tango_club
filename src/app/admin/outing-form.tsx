import type { Outing } from "@/lib/outings";

const inputClass = "liquid-input rounded-lg px-4 py-2.5 text-base font-normal";
const labelClass = "flex flex-col gap-1.5 text-sm font-semibold";
const hintClass = "text-xs font-normal text-muted";

type OutingFormProps = {
  outing?: Outing;
  action: (formData: FormData) => Promise<void>;
  submitLabel: string;
};

/** Shared create/edit form for an outing. Field names are read by readOutingForm in actions.ts. */
export function OutingForm({ outing, action, submitLabel }: OutingFormProps) {
  return (
    <form action={action} className="flex flex-col gap-10">
      {outing ? <input type="hidden" name="id" value={outing.id} /> : null}

      <fieldset className="grid gap-5 md:grid-cols-2">
        <legend className="mb-4 font-display text-2xl italic">La milonga</legend>
        <label className={labelClass}>
          Nombre de la milonga *
          <input name="milongaName" required defaultValue={outing?.milongaName} className={inputClass} />
        </label>
        <label className={labelClass}>
          Barrio *
          <input name="neighborhood" required defaultValue={outing?.neighborhood} placeholder="San Telmo" className={inputClass} />
          <span className={hintClass}>Es lo único de la ubicación que se ve en el sitio.</span>
        </label>
        <label className={labelClass}>
          Fecha *
          <input type="date" name="date" required defaultValue={outing?.date} className={inputClass} />
        </label>
        <label className={labelClass}>
          Hora de la clase *
          <input type="time" name="classTime" required defaultValue={outing?.classTime} className={inputClass} />
          <span className={hintClass}>El encuentro se calcula solo: 30 minutos antes.</span>
        </label>
        <label className={`${labelClass} md:col-span-2`}>
          Dirección de la milonga
          <input name="milongaAddress" defaultValue={outing?.milongaAddress} className={inputClass} />
          <span className={hintClass}>Privada: solo para vos (no se publica ni se manda por mail).</span>
        </label>
        <div className="flex flex-wrap gap-6 md:col-span-2">
          <label className="flex items-center gap-2 text-base">
            <input type="checkbox" name="hasExhibition" defaultChecked={outing?.hasExhibition ?? true} className="h-4 w-4 accent-(--accent-gold)" />
            Hay exhibición
          </label>
          <label className="flex items-center gap-2 text-base">
            <input type="checkbox" name="hasLiveOrchestra" defaultChecked={outing?.hasLiveOrchestra ?? true} className="h-4 w-4 accent-(--accent-gold)" />
            Hay orquesta en vivo
          </label>
        </div>
      </fieldset>

      <fieldset className="grid gap-5 md:grid-cols-2">
        <legend className="mb-1 font-display text-2xl italic">Punto de encuentro</legend>
        <p className="text-sm text-muted md:col-span-2">
          No se muestra en el sitio. Va en el mail de reserva y en el del día anterior. Si todavía no lo sabés, dejalo vacío: el mail
          de reserva avisa que la dirección llega el día anterior.
        </p>
        <label className={labelClass}>
          Bar o café
          <input name="meetingPointName" defaultValue={outing?.meetingPoint.name} placeholder="Café …" className={inputClass} />
        </label>
        <label className={labelClass}>
          Dirección
          <input name="meetingPointAddress" defaultValue={outing?.meetingPoint.address} className={inputClass} />
        </label>
        <label className={`${labelClass} md:col-span-2`}>
          Link de Google Maps
          <input type="url" name="meetingPointUrl" defaultValue={outing?.meetingPoint.url} placeholder="https://maps.app.goo.gl/…" className={inputClass} />
        </label>
      </fieldset>

      <fieldset className="grid gap-5">
        <legend className="mb-1 font-display text-2xl italic">Descripción</legend>
        <p className="text-sm text-muted">
          Opcional. Si un idioma queda vacío se usa el inglés; si no hay ninguna, un texto genérico.
        </p>
        <label className={labelClass}>
          Inglés
          <textarea name="descriptionEn" rows={3} defaultValue={outing?.descriptions.en} className={inputClass} />
        </label>
        <label className={labelClass}>
          Español
          <textarea name="descriptionEs" rows={3} defaultValue={outing?.descriptions.es} className={inputClass} />
        </label>
        <label className={labelClass}>
          Portugués
          <textarea name="descriptionPt" rows={3} defaultValue={outing?.descriptions.pt} className={inputClass} />
        </label>
      </fieldset>

      <div className="flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <label className="flex items-center gap-2 text-base">
          <input type="checkbox" name="published" defaultChecked={outing?.published ?? true} className="h-4 w-4 accent-(--accent-gold)" />
          Publicada (visible en el sitio)
        </label>
        <button type="submit" className="liquid-button liquid-button-primary min-h-12 rounded-full px-8 text-base font-semibold">
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
