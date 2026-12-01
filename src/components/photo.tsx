import Image from "next/image";

/**
 * A photo in a rounded frame that fills its box (object-cover).
 * Files live in public/photos and are already compressed, so they're served as-is
 * (no image optimizer on Cloudflare Workers).
 */
export function Photo({
  src,
  alt,
  className = "",
  sizes = "100vw",
  preload = false,
  reveal = false,
  position = "center",
}: {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  preload?: boolean;
  /** Uncover it with a mask when it scrolls into view (motion system). */
  reveal?: boolean;
  /** CSS object-position, to keep the important part in frame. */
  position?: string;
}) {
  return (
    <div data-reveal={reveal ? "clip" : undefined} className={`relative overflow-hidden rounded-xl bg-wine/25 ${className}`}>
      <Image
        src={src}
        alt={alt}
        fill
        unoptimized
        preload={preload}
        sizes={sizes}
        className="object-cover"
        style={{ objectPosition: position }}
      />
    </div>
  );
}
