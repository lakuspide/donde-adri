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
