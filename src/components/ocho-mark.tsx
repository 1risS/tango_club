/**
 * La Yunta's mark: "el ocho", the figure the foot draws on the floor, with the pivot in red.
 * Poster-weight stroke so it holds up next to the condensed headings and at favicon size.
 */
export const OCHO_PATH =
  "M100 100 C 140 92, 150 30, 100 26 C 50 30, 60 92, 100 100 C 140 108, 152 172, 100 176 C 48 172, 60 108, 100 100";

export function OchoMark({
  className = "",
  title,
  ringColor = "var(--background)",
}: {
  className?: string;
  /** Accessible name; omit when the mark sits next to the written name (decorative). */
  title?: string;
  /** Color of the gap around the pivot dot: the background it sits on. */
  ringColor?: string;
}) {
  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <g transform="rotate(-16 100 100)">
        <path d={OCHO_PATH} fill="none" stroke="var(--accent-gold)" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="100" cy="100" r="13" fill="var(--accent)" stroke={ringColor} strokeWidth="5" />
      </g>
    </svg>
  );
}
