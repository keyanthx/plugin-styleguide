/**
 * Google Fonts: a curated list to pick from, and a loader for the live preview.
 *
 * The list is baked into the bundle rather than fetched from the Google Fonts
 * API — no key to manage, works offline, and it stays opinionated: the pairings
 * the design-direction skill already recommends come first, the safe workhorses
 * after them.
 */

export type FontCategory = 'sans' | 'serif' | 'display' | 'mono';

export interface FontEntry {
  family: string;
  category: FontCategory;
  /** Generic family to append to the CSS stack. */
  fallback: string;
  /** Weights worth offering. Fewer loaded weights = faster page. */
  weights: number[];
}

const sans = (family: string, weights = [400, 500, 700]): FontEntry => ({
  family,
  category: 'sans',
  fallback: 'sans-serif',
  weights,
});
const serif = (family: string, weights = [400, 600, 700]): FontEntry => ({
  family,
  category: 'serif',
  fallback: 'serif',
  weights,
});
const display = (family: string, weights = [400, 700]): FontEntry => ({
  family,
  category: 'display',
  fallback: 'sans-serif',
  weights,
});
const mono = (family: string, weights = [400, 700]): FontEntry => ({
  family,
  category: 'mono',
  fallback: 'monospace',
  weights,
});

/**
 * The pickable families.
 *
 * Ordered by usefulness rather than alphabetically: the design-direction
 * pairings sit at the top of each group because those are the ones with a
 * reason behind them.
 */
export const GOOGLE_FONTS: FontEntry[] = [
  // — display / heading faces with character —
  display('Fraunces', [400, 600, 900]),
  display('Playfair Display'),
  display('Cormorant Garamond', [300, 400, 600]),
  display('Space Grotesk', [400, 500, 700]),
  display('Outfit', [300, 400, 600, 800]),
  display('Sora', [400, 600, 800]),
  display('Unbounded', [400, 600, 800]),
  display('Archivo Black', [400]),
  display('Bebas Neue', [400]),
  display('Anton', [400]),
  display('Syne', [400, 600, 800]),
  display('Bricolage Grotesque', [400, 600, 800]),
  display('DM Serif Display', [400]),
  display('Instrument Serif', [400]),
  display('Marcellus', [400]),
  display('Comfortaa', [400, 600, 700]),
  display('Oswald', [400, 600]),

  // — body sans —
  sans('Work Sans'),
  sans('DM Sans', [400, 500, 700]),
  sans('Inter', [400, 500, 700]),
  sans('Inter Tight', [400, 500, 700]),
  sans('Figtree', [400, 500, 700]),
  sans('Albert Sans'),
  sans('Public Sans'),
  sans('Source Sans 3'),
  sans('Nunito Sans'),
  sans('Nunito'),
  sans('Mulish'),
  sans('Rubik'),
  sans('Poppins', [400, 500, 600]),
  sans('Montserrat', [400, 500, 700]),
  sans('Lato', [400, 700]),
  sans('Manrope', [400, 500, 700]),
  sans('Plus Jakarta Sans'),
  sans('Karla'),
  sans('Epilogue'),
  sans('Chivo'),
  sans('Barlow'),
  sans('Cabin'),
  sans('Raleway'),
  sans('Archivo'),
  sans('Schibsted Grotesk'),
  sans('IBM Plex Sans'),
  sans('Roboto'),
  sans('Open Sans'),

  // — body serif —
  serif('Libre Caslon Text', [400, 700]),
  serif('Libre Baskerville', [400, 700]),
  serif('Lora'),
  serif('Merriweather', [400, 700]),
  serif('Source Serif 4'),
  serif('EB Garamond'),
  serif('Crimson Pro'),
  serif('Newsreader'),
  serif('IBM Plex Serif'),

  // — mono, for code or a technical accent —
  mono('JetBrains Mono'),
  mono('IBM Plex Mono'),
  mono('Space Mono'),
];

/** Look a family up in the curated list. */
export function findFont(family: string): FontEntry | undefined {
  return GOOGLE_FONTS.find((entry) => entry.family.toLowerCase() === family.trim().toLowerCase());
}

/** "Space Grotesk" → "Space+Grotesk", as the css2 API wants it. */
function urlName(family: string): string {
  return family.trim().replace(/\s+/g, '+');
}

/**
 * The `<link href>` for one or more families.
 *
 * This exact string also goes into the generated style guide, so an AI can
 * paste it straight into the site's `<head>`.
 */
export function googleFontsUrl(
  families: Array<{ family: string; weights: number[] }>
): string | null {
  const parts = families
    .filter((entry) => entry.family.trim())
    .map((entry) => {
      const weights = [...new Set(entry.weights)].sort((a, b) => a - b);
      return weights.length
        ? `family=${urlName(entry.family)}:wght@${weights.join(';')}`
        : `family=${urlName(entry.family)}`;
    });
  if (!parts.length) return null;
  return `https://fonts.googleapis.com/css2?${parts.join('&')}&display=swap`;
}

/** The full `<link>` tag, ready for a Tier 1 site's head. */
export function googleFontsLinkTag(
  families: Array<{ family: string; weights: number[] }>
): string | null {
  const href = googleFontsUrl(families);
  return href ? `<link rel="stylesheet" href="${href}" />` : null;
}

/** The CSS `font-family` stack for a chosen face. */
export function fontStack(family: string, fallback: string): string {
  const name = family.trim();
  if (!name) return fallback;
  // Quote multi-word names, as CSS requires.
  return /\s/.test(name) ? `"${name}", ${fallback}` : `${name}, ${fallback}`;
}

// ---------------------------------------------------------------------------
// Preview loading
// ---------------------------------------------------------------------------

const PREVIEW_LINK_ID = 'styleg-google-fonts';

/**
 * Point the preview's font `<link>` at the currently chosen families.
 *
 * One link element, reused — swapping its href is how the specimens re-render
 * in a new face without piling up stylesheets. Removed again by
 * `unloadPreviewFonts()` on deactivate.
 */
export function loadPreviewFonts(families: Array<{ family: string; weights: number[] }>): void {
  const href = googleFontsUrl(families);
  if (!href) return;

  let link = document.getElementById(PREVIEW_LINK_ID) as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.id = PREVIEW_LINK_ID;
    link.rel = 'stylesheet';
    document.head.appendChild(link);
  }
  if (link.href !== href) link.href = href;
}

export function unloadPreviewFonts(): void {
  document.getElementById(PREVIEW_LINK_ID)?.remove();
}

/**
 * Did the font actually arrive?
 *
 * Ship Studio's webview may block requests to fonts.googleapis.com. When it
 * does we say so in the preview rather than silently rendering a fallback face
 * and letting the user think that's what they picked.
 *
 * The test is whether any `@font-face` for the family got *registered*, because
 * that is exactly what a blocked stylesheet prevents. `document.fonts.check()`
 * looks tempting but answers a different question: it asks whether one specific
 * weight is downloaded, and browsers only download the weights a page actually
 * paints — so it reports a false alarm for every weight the specimen doesn't
 * happen to use.
 */
export async function fontIsAvailable(family: string): Promise<boolean> {
  const name = family.trim().toLowerCase();
  if (!name || !('fonts' in document)) return false;
  try {
    await document.fonts.ready;
    for (const face of document.fonts) {
      if (face.family.trim().toLowerCase() === name) return true;
    }
    return false;
  } catch {
    return false;
  }
}
