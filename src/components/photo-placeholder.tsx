/**
 * Stand-in for a real photo. Shows what the photo should be so it's easy to replace.
 * When the photo exists, swap this for next/image with the same aspect ratio.
 */
export function PhotoPlaceholder({
  description,
  soonLabel,
  className = "",
  reveal = false,
}: {
  description: string;
  soonLabel: string;
  className?: string;
  /** Uncover it with a mask when it scrolls into view (motion system). */
  reveal?: boolean;
}) {
  return (
    <div
      role="img"
      aria-label={description}
      data-reveal={reveal ? "clip" : undefined}
      className={`flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-foreground/15 bg-wine/25 p-6 text-center ${className}`}
    >
      <svg viewBox="0 0 24 24" className="h-8 w-8 text-accent-gold/70" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
        <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.2-2h6.6L16.5 7h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z" />
        <circle cx="12" cy="13" r="3.5" />
      </svg>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">{soonLabel}</p>
      <p className="max-w-xs text-sm text-foreground/75">{description}</p>
    </div>
  );
}
