/**
 * Read the project and describe the site that already exists.
 *
 * A style guide that contradicts the stylesheet is worse than none at all, so
 * the scan is the honest starting point: it pulls the real tokens out of the
 * real CSS, the archetype and brand direction out of SITE.md, and the tier out
 * of package.json.
 *
 * The parsers are pure and exported so they can be tested without a filesystem;
 * `scanProject` is the thin async shell that feeds them.
 */
import { readFile } from './files.ts';
import { findFont } from './fonts.ts';
import type { Archetype, DeepPartial, StyleGuide, Tier } from './model.ts';
import type { Shell } from './types.ts';

export interface ScanResult {
  patch: DeepPartial<StyleGuide>;
  /** Human-readable list of what was found, shown in the UI. */
  found: string[];
  /** Files that were looked for and weren't there. */
  missing: string[];
}

// ---------------------------------------------------------------------------
// package.json → tier
// ---------------------------------------------------------------------------

/**
 * Which starter template is this?
 *
 * The framework has exactly two tiers, so this is a binary question: Next.js in
 * the dependencies means Tier 2, and anything else — including no package.json
 * at all — means Tier 1. The stylesheet's location is used as a second opinion
 * in `scanProject`, since `app/globals.css` is a stronger signal than a
 * dependency list that might be there only for tooling.
 */
export function detectTier(packageJsonText: string | null, cssPath = ''): Tier {
  if (cssPath.endsWith('app/globals.css') || cssPath === 'styles/globals.css') return 'tier2';
  if (cssPath === 'css/style.css') return 'tier1';

  if (!packageJsonText) return 'tier1'; // no package.json at all = plain static site
  try {
    const pkg = JSON.parse(packageJsonText) as {
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
    };
    const deps = { ...pkg.dependencies, ...pkg.devDependencies };
    return deps.next ? 'tier2' : 'tier1';
  } catch {
    return 'tier1';
  }
}

// ---------------------------------------------------------------------------
// CSS → tokens
// ---------------------------------------------------------------------------

/**
 * Pull `--name: value;` pairs out of a stylesheet.
 *
 * Deliberately simple: it reads declarations anywhere in the file rather than
 * trying to parse CSS properly. Design tokens live in one `:root` block by
 * convention in both templates, and a real parser would be a lot of code to
 * handle a case that doesn't arise.
 */
export function parseCssVariables(css: string): Record<string, string> {
  const tokens: Record<string, string> = {};
  const pattern = /--([a-z0-9-]+)\s*:\s*([^;]+);/gi;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(css)) !== null) {
    const name = match[1].toLowerCase();
    const value = match[2].trim();
    // First definition wins — later ones are usually dark-mode or media overrides.
    if (!(name in tokens)) tokens[name] = value;
  }
  return tokens;
}

/** Split `"Outfit", system-ui, sans-serif` into the family and its fallback. */
export function parseFontStack(stack: string): { family: string; fallback: string } | null {
  const parts = stack
    .split(',')
    .map((part) => part.trim().replace(/^["']|["']$/g, ''))
    .filter(Boolean);
  if (!parts.length) return null;
  const [family, ...rest] = parts;
  // A stack that starts with a CSS variable tells us nothing useful.
  if (family.startsWith('var(')) return null;
  return {
    family,
    fallback: rest.length ? rest.join(', ') : 'sans-serif',
  };
}

/**
 * Map scanned CSS variables onto the guide, handling both tiers' names.
 *
 * Tier 1 calls the background `--color-bg`; Tier 2 calls it `--background`.
 * Accepting both means the scan works whichever template the site came from.
 */
export function tokensToPatch(
  tokens: Record<string, string>,
  googleFamilies: string[] = []
): DeepPartial<StyleGuide> {
  const pick = (...names: string[]): string | undefined => {
    for (const name of names) {
      const value = tokens[name];
      // Skip values that point at another variable — they carry no colour.
      if (value && !value.startsWith('var(')) return value;
    }
    return undefined;
  };

  const color: Record<string, string> = {};
  const set = (key: string, value: string | undefined) => {
    if (value) color[key] = value;
  };

  set('bg', pick('color-bg', 'background'));
  set('text', pick('color-text', 'foreground'));
  set('secondary', pick('color-secondary', 'secondary'));
  set('secondaryText', pick('color-secondary-text', 'secondary-foreground'));
  set('accent', pick('color-accent', 'accent'));
  set('accentContrast', pick('color-accent-contrast', 'accent-foreground'));
  set('border', pick('color-border', 'border'));
  set('muted', pick('color-muted', 'muted'));

  const patch: DeepPartial<StyleGuide> = {};
  if (Object.keys(color).length) patch.color = color as DeepPartial<StyleGuide>['color'];

  // Typography
  const displayStack = pick('font-display');
  const bodyStack = pick('font-body');
  const type: Record<string, unknown> = {};

  const toFontChoice = (stack: string | undefined) => {
    const parsed = stack ? parseFontStack(stack) : null;
    if (!parsed) return undefined;
    const known = findFont(parsed.family);
    return {
      family: parsed.family,
      fallback: parsed.fallback,
      // If the family appears in the site's Google Fonts link, believe that.
      google: googleFamilies.some(
        (name) => name.toLowerCase() === parsed.family.toLowerCase()
      ),
      weights: known?.weights ?? [400, 700],
    };
  };

  const display = toFontChoice(displayStack);
  const body = toFontChoice(bodyStack);
  if (display) type.display = display;
  if (body) type.body = body;

  const scale: Record<string, string> = {};
  const scaleSet = (key: string, name: string) => {
    const value = pick(name);
    if (value) scale[key] = value;
  };
  scaleSet('xl', 'text-xl');
  scaleSet('lg', 'text-lg');
  scaleSet('md', 'text-md');
  scaleSet('base', 'text-base');
  scaleSet('small', 'text-small');
  if (Object.keys(scale).length) type.scale = scale;
  if (Object.keys(type).length) patch.type = type as DeepPartial<StyleGuide>['type'];

  const layout: Record<string, string> = {};
  const layoutSet = (key: string, ...names: string[]) => {
    const value = pick(...names);
    if (value) layout[key] = value;
  };
  layoutSet('maxWidth', 'max-width');
  layoutSet('sectionSpace', 'space-section');
  layoutSet('gutter', 'space-gutter');
  layoutSet('radius', 'radius');
  if (Object.keys(layout).length) patch.layout = layout as DeepPartial<StyleGuide>['layout'];

  return patch;
}

/** Families named in a Google Fonts `<link>` anywhere in the given text. */
export function parseGoogleFontFamilies(html: string): string[] {
  const families: string[] = [];
  const pattern = /family=([^&":;)\s]+)/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(html)) !== null) {
    const name = decodeURIComponent(match[1]).replace(/\+/g, ' ').split(':')[0].trim();
    if (name && !families.includes(name)) families.push(name);
  }
  return families;
}

// ---------------------------------------------------------------------------
// SITE.md → brand
// ---------------------------------------------------------------------------

const ARCHETYPES: Archetype[] = ['marketing', 'architecture', 'agency', 'culture', 'other'];

/**
 * Pull the brand answers out of SITE.md.
 *
 * SITE.md is written by the site-onboarding skill, so the shape is predictable
 * but not rigid — every field here is optional and a miss simply leaves the
 * form blank rather than failing the scan.
 */
export function parseSiteMd(markdown: string): DeepPartial<StyleGuide> {
  const brand: Record<string, unknown> = {};
  const meta: Record<string, unknown> = {};

  const title = markdown.match(/^#\s+(.+)$/m);
  if (title) meta.siteName = title[1].trim();

  const archetype = markdown.match(/^[-*]?\s*Archetype:\s*([a-z]+)/im);
  if (archetype) {
    const value = archetype[1].toLowerCase() as Archetype;
    if (ARCHETYPES.includes(value)) brand.archetype = value;
  }

  // "Audience:" often shares a line with Goal and Problem, separated by pipes.
  const audience = markdown.match(/Audience:\s*([^|\n]+)/i);
  if (audience) brand.audience = audience[1].trim();

  // The committed one-sentence direction, as written by design-direction.
  const direction = markdown.match(/^.*This site is\s+(.+)$/im);
  if (direction) {
    brand.direction = direction[0].replace(/^[-*]\s*/, '').trim();

    // "This site is warm, precise, unhurried, expressed through …"
    const adjectivePart = direction[1].split(/,?\s*expressed\s/i)[0];
    const adjectives = adjectivePart
      .split(/,|\sand\s/)
      .map((word) => word.trim())
      .filter(Boolean);
    if (adjectives.length >= 2) brand.adjectives = adjectives.slice(0, 3);
  }

  // Fall back to the shorter "Direction: a, b, c — …" line for the adjectives.
  if (!brand.adjectives) {
    const short = markdown.match(/^[-*]?\s*Direction:\s*([^—\n]+)/im);
    if (short) {
      const adjectives = short[1].split(',').map((word) => word.trim()).filter(Boolean);
      if (adjectives.length >= 2) brand.adjectives = adjectives.slice(0, 3);
    }
  }

  const patch: DeepPartial<StyleGuide> = {};
  if (Object.keys(brand).length) patch.brand = brand as DeepPartial<StyleGuide>['brand'];
  if (Object.keys(meta).length) patch.meta = meta as DeepPartial<StyleGuide>['meta'];
  return patch;
}

// ---------------------------------------------------------------------------
// Orchestration
// ---------------------------------------------------------------------------

/** Where each tier keeps its stylesheet and its font link. */
const CSS_CANDIDATES = ['css/style.css', 'app/globals.css', 'styles/globals.css', 'src/app/globals.css'];
const FONT_LINK_CANDIDATES = ['index.html', 'app/layout.tsx', 'src/app/layout.tsx'];

export async function scanProject(shell: Shell): Promise<ScanResult> {
  const found: string[] = [];
  const missing: string[] = [];

  const packageJson = await readFile(shell, 'package.json');

  // Stylesheet — first candidate that exists wins. Found before the tier is
  // decided, because where the stylesheet lives is the better evidence.
  let css: string | null = null;
  let cssPath = '';
  for (const candidate of CSS_CANDIDATES) {
    css = await readFile(shell, candidate);
    if (css) {
      cssPath = candidate;
      break;
    }
  }

  const tier = detectTier(packageJson, cssPath);

  // Google Fonts link, so we know which families are actually loaded remotely.
  let googleFamilies: string[] = [];
  for (const candidate of FONT_LINK_CANDIDATES) {
    const text = await readFile(shell, candidate);
    if (text) {
      const families = parseGoogleFontFamilies(text);
      if (families.length) {
        googleFamilies = families;
        found.push(`Google Fonts in ${candidate}: ${families.join(', ')}`);
        break;
      }
    }
  }

  let patch: DeepPartial<StyleGuide> = { meta: { tier } };

  if (css) {
    const tokens = parseCssVariables(css);
    const cssPatch = tokensToPatch(tokens, googleFamilies);
    patch = { ...patch, ...cssPatch };
    const count = Object.keys(tokens).length;
    found.push(`${count} CSS custom ${count === 1 ? 'property' : 'properties'} in ${cssPath}`);
  } else {
    missing.push(`No stylesheet found (looked for ${CSS_CANDIDATES.join(', ')})`);
  }

  const siteMd = await readFile(shell, 'SITE.md');
  if (siteMd) {
    const sitePatch = parseSiteMd(siteMd);
    patch = {
      ...patch,
      brand: { ...patch.brand, ...sitePatch.brand },
      meta: { ...patch.meta, ...sitePatch.meta },
    };
    const bits = [
      sitePatch.brand?.archetype && 'archetype',
      sitePatch.brand?.adjectives && 'adjectives',
      sitePatch.brand?.audience && 'audience',
      sitePatch.brand?.direction && 'direction',
    ].filter(Boolean);
    found.push(`SITE.md: ${bits.length ? bits.join(', ') : 'title only'}`);
  } else {
    missing.push('No SITE.md — brand fields left blank');
  }

  found.unshift(
    tier === 'tier2'
      ? 'Tier 2 (Next.js) — token names like --background. Change it on the Export tab if that is wrong.'
      : 'Tier 1 (static) — token names like --color-bg. Change it on the Export tab if that is wrong.'
  );

  return { patch, found, missing };
}
