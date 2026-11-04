/**
 * Helpers for the generated photo variants.
 *
 * `scripts/build-photos.mjs` writes every photo at three widths
 * (`name-480.webp`, `name-960.webp`, `name-1440.webp`). Templates use
 * `photoSrcset()` so a phone downloads the small version and a retina screen
 * picks the sharp one, instead of the same file everywhere.
 */
const WIDTHS = [480, 640, 960, 1440] as const;

/**
 * `srcset` for a photo variant, or `null` when the source is artwork (SVG)
 * that has no smaller versions.
 */
export function photoSrcset(src: string | null | undefined): string | null {
  if (!src) return null;
  const match = /^(.*)-(\d+)\.webp$/.exec(src);
  if (!match) return null;

  const [, base, declared] = match;
  const max = Number(declared);
  return WIDTHS.filter((width) => width <= max)
    .map((width) => `${base}-${width}.webp ${width}w`)
    .join(', ');
}

/**
 * The logo is a transparent mark rather than a photo, so it has its own
 * trimmed 240/480/960 variants. Keeping a small 240 px file stops the header
 * from downloading a hero-sized image on every visit.
 */
export function logoSrcset(src: string | null | undefined): string | null {
  if (!src) return null;
  const match = /^(.*)-480\.webp$/.exec(src);
  if (!match) return null;

  const [, base] = match;
  return `${base}-240.webp 240w, ${base}-480.webp 480w, ${base}-720.webp 720w`;
}

/** The 480 px variant, used to warm the first page before it is shown. */
export function photoPreview(src: string | null | undefined): string | null {
  if (!src) return null;
  return src.replace(/-960\.webp$/, '-480.webp');
}
