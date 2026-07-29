/**
 * Colour maths — just enough to show a WCAG contrast ratio next to each swatch.
 *
 * Pure functions with no DOM and no React, so they can be unit-tested directly
 * with `node --test`.
 */

export interface Rgb {
  r: number;
  g: number;
  b: number;
}

/**
 * Parse `#rgb`, `#rrggbb` (with or without the hash). Returns null for anything
 * else — including the `var(--x)` and `oklch(...)` values a project scan might
 * turn up, which we then simply don't show a ratio for.
 */
export function parseHex(input: string): Rgb | null {
  const hex = input.trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(hex)) {
    return {
      r: parseInt(hex[0] + hex[0], 16),
      g: parseInt(hex[1] + hex[1], 16),
      b: parseInt(hex[2] + hex[2], 16),
    };
  }
  if (/^[0-9a-f]{6}$/i.test(hex)) {
    return {
      r: parseInt(hex.slice(0, 2), 16),
      g: parseInt(hex.slice(2, 4), 16),
      b: parseInt(hex.slice(4, 6), 16),
    };
  }
  return null;
}

/**
 * Relative luminance, per the WCAG 2.x definition.
 *
 * The channel values are "linearised" first (undoing the sRGB gamma curve)
 * because perceived brightness isn't proportional to the stored 0–255 numbers.
 */
export function luminance({ r, g, b }: Rgb): number {
  const channel = (value: number) => {
    const v = value / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/**
 * Contrast ratio between two colours: 1 (identical) to 21 (black on white).
 * WCAG AA wants 4.5 for body text and 3 for large text and UI borders.
 */
export function contrastRatio(foreground: string, background: string): number | null {
  const fg = parseHex(foreground);
  const bg = parseHex(background);
  if (!fg || !bg) return null;

  const lighter = Math.max(luminance(fg), luminance(bg));
  const darker = Math.min(luminance(fg), luminance(bg));
  return (lighter + 0.05) / (darker + 0.05);
}

export type ContrastVerdict = 'pass' | 'large-only' | 'fail' | 'unknown';

/** Turn a ratio into the verdict shown next to a swatch pair. */
export function verdict(ratio: number | null): ContrastVerdict {
  if (ratio === null) return 'unknown';
  if (ratio >= 4.5) return 'pass';
  if (ratio >= 3) return 'large-only';
  return 'fail';
}

/** "12.6:1" — one decimal is plenty for a UI readout. */
export function formatRatio(ratio: number | null): string {
  return ratio === null ? '—' : `${ratio.toFixed(1)}:1`;
}

/**
 * Pick black or white text for an arbitrary background.
 * Used by the preview so a swatch label stays readable whatever the colour is.
 */
export function readableOn(background: string): string {
  const rgb = parseHex(background);
  if (!rgb) return '#000000';
  return luminance(rgb) > 0.45 ? '#000000' : '#ffffff';
}
