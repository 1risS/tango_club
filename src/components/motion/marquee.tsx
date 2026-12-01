/**
 * Endless band of tango words. The words are the same in every language: they're the milonga's own vocabulary.
 * Motion is added by MotionProvider ([data-marquee]); without it, the band simply sits still.
 */
const WORDS = ["Milonga", "Tanda", "Cabeceo", "Abrazo", "Cortina", "Orquesta", "Pista", "Bandoneón", "Vals", "Ronda"];

export function Marquee() {
  const sequence = [...WORDS, ...WORDS];
  return (
    <div data-marquee className="overflow-hidden border-y border-line py-6 md:py-8" aria-hidden="true">
      {/* Two identical halves so moving by -50% loops seamlessly. */}
      <div data-marquee-track className="flex w-max">
        {[0, 1].map((half) => (
          <div key={half} className="flex shrink-0 items-center">
            {sequence.map((word, index) => (
              <span key={`${half}-${index}`} className="flex items-center">
                {/* Alternating faces, like a hand-made milonga poster. */}
                <span
                  className={`px-6 text-4xl md:px-10 md:text-6xl ${index % 2 === 0 ? "font-display text-foreground/85" : "font-accent"}`}
                >
                  {word}
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-accent-gold" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
