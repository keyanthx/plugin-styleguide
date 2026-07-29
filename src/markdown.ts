/**
 * StyleGuide → the document an AI reads.
 *
 * Deterministic assembly from a hand-written template: the same guide always
 * produces the same bytes, and no model is involved in producing it. That
 * matters because the output is meant to be committed, diffed, and trusted.
 *
 * Shape choices are all about machine readability:
 *   - Headed sections, so an agent can be pointed at "## Colour".
 *   - Tables with a `Role` column, because a hex value without its role is
 *     something an AI will happily misuse.
 *   - Explicit "Always" / "Never" lists in the imperative.
 *   - A paste-ready token block in this project's real variable names.
 */
import { fontStack, googleFontsLinkTag } from './fonts.ts';
import type { FontChoice, StyleGuide, Tier } from './model.ts';

/** Drop empty strings so a half-filled guide doesn't emit blank bullets. */
function clean(values: string[]): string[] {
  return values.map((value) => value.trim()).filter(Boolean);
}

/** A markdown bullet list, or a placeholder when there is nothing to list. */
function bullets(values: string[], empty = '_Not specified._'): string {
  const items = clean(values);
  return items.length ? items.map((item) => `- ${item}`).join('\n') : empty;
}

/** A labelled line, omitted entirely when the value is blank. */
function line(label: string, value: string): string | null {
  return value.trim() ? `- **${label}:** ${value.trim()}` : null;
}

function section(...lines: Array<string | null>): string {
  return lines.filter((value): value is string => Boolean(value)).join('\n');
}

/**
 * Render a free-text field that may contain several lines.
 *
 * Consecutive lines in markdown collapse into one paragraph, which would run
 * a five-point section architecture together into a wall of text. So anything
 * multi-line becomes a bullet list; a single line stays a paragraph.
 */
function prose(value: string): string {
  const lines = clean(value.split('\n'));
  if (lines.length === 0) return '';
  if (lines.length === 1) return lines[0];
  return lines.map((item) => `- ${item.replace(/^[-•]\s*/, '')}`).join('\n');
}

function describeFont(font: FontChoice): string {
  const weights = font.weights.length ? ` (weights ${font.weights.join(', ')})` : '';
  const source = font.google ? 'Google Fonts' : 'self-hosted / system';
  return `\`${fontStack(font.family, font.fallback)}\`${weights} — ${source}`;
}

// ---------------------------------------------------------------------------
// The token block
// ---------------------------------------------------------------------------

/**
 * CSS custom properties in the names this project actually uses.
 *
 * Tier 1 and Tier 2 name the same concepts differently (`--color-bg` vs
 * `--background`), and getting that wrong is exactly the kind of near-miss that
 * makes an AI's output not compile into the existing stylesheet.
 */
export function buildTokenBlock(guide: StyleGuide): string {
  const { color, type, layout } = guide;
  const display = fontStack(type.display.family, type.display.fallback);
  const body = fontStack(type.body.family, type.body.fallback);

  if (guide.meta.tier === 'tier2') {
    return [
      ':root {',
      '  /* 60% — dominant */',
      `  --background: ${color.bg};`,
      `  --foreground: ${color.text};`,
      '  /* 30% — secondary sections and cards */',
      `  --secondary: ${color.secondary};`,
      `  --secondary-foreground: ${color.secondaryText};`,
      '  /* 10% — CTAs, links, highlights */',
      `  --accent: ${color.accent};`,
      `  --accent-foreground: ${color.accentContrast};`,
      '  /* supporting */',
      `  --border: ${color.border};`,
      `  --muted: ${color.muted};`,
      `  --radius: ${layout.radius};`,
      '}',
      '',
      '@theme inline {',
      '  --color-background: var(--background);',
      '  --color-foreground: var(--foreground);',
      '  --color-secondary: var(--secondary);',
      '  --color-secondary-foreground: var(--secondary-foreground);',
      '  --color-accent: var(--accent);',
      '  --color-accent-foreground: var(--accent-foreground);',
      '  --color-border: var(--border);',
      '  --color-muted: var(--muted);',
      '  --font-body: var(--font-body);',
      '  --font-display: var(--font-display, var(--font-body));',
      '}',
      '',
      `/* Fonts are loaded with next/font in layout.tsx and exposed as`,
      `   --font-display (${type.display.family}) and --font-body (${type.body.family}). */`,
    ].join('\n');
  }

  return [
    ':root {',
    '  /* 60% — dominant (page background + main text) */',
    `  --color-bg: ${color.bg};`,
    `  --color-text: ${color.text};`,
    '',
    '  /* 30% — secondary (alternate sections, cards) */',
    `  --color-secondary: ${color.secondary};`,
    `  --color-secondary-text: ${color.secondaryText};`,
    '',
    '  /* 10% — accent (CTAs, links, highlights) */',
    `  --color-accent: ${color.accent};`,
    `  --color-accent-contrast: ${color.accentContrast};`,
    '',
    '  /* supporting */',
    `  --color-border: ${color.border};`,
    `  --color-muted: ${color.muted};`,
    '',
    '  /* Typography */',
    `  --font-display: ${display};`,
    `  --font-body: ${body};`,
    '',
    '  /* Fluid type scale */',
    `  --text-xl: ${type.scale.xl};`,
    `  --text-lg: ${type.scale.lg};`,
    `  --text-md: ${type.scale.md};`,
    `  --text-base: ${type.scale.base};`,
    `  --text-small: ${type.scale.small};`,
    '',
    '  /* Spacing rhythm */',
    `  --space-section: ${layout.sectionSpace};`,
    `  --space-gutter: ${layout.gutter};`,
    `  --max-width: ${layout.maxWidth};`,
    `  --radius: ${layout.radius};`,
    '}',
  ].join('\n');
}

/** Human label for the tier, used in prose. */
function tierLabel(tier: Tier): string {
  if (tier === 'tier2') return 'Tier 2 — Next.js + Tailwind';
  if (tier === 'tier1') return 'Tier 1 — static HTML/CSS/JS';
  // Say what will happen rather than what is unknown: the token block below is
  // written in Tier 1 names either way, and the reader needs to know that.
  return 'not detected — the token names below assume Tier 1 (static)';
}

// ---------------------------------------------------------------------------
// The document
// ---------------------------------------------------------------------------

export function buildGuide(guide: StyleGuide): string {
  const { meta, brand, color, type, layout, components, voice, motion, imagery, a11y, rules } = guide;

  const adjectives = clean(brand.adjectives);
  const fontLink = googleFontsLinkTag(
    [type.display, type.body]
      .filter((font) => font.google && font.family.trim())
      .map((font) => ({ family: font.family, weights: font.weights }))
  );

  const colorRows = [
    ['`bg`', color.bg, 'Page background. 60% of the surface.'],
    ['`text`', color.text, 'Body text on the background.'],
    ['`secondary`', color.secondary, 'Alternate sections and cards. 30%.'],
    ['`secondary-text`', color.secondaryText, 'Text on the secondary surface.'],
    ['`accent`', color.accent, 'CTAs, links, highlights. 10% — never a large area.'],
    ['`accent-contrast`', color.accentContrast, 'Text/icons placed on the accent.'],
    ['`border`', color.border, 'Hairlines, input borders, dividers.'],
    ['`muted`', color.muted, 'Captions, metadata, disabled text.'],
  ];

  const typeRows = [
    ['`--text-xl`', type.scale.xl, 'h1'],
    ['`--text-lg`', type.scale.lg, 'h2'],
    ['`--text-md`', type.scale.md, 'h3 and lead paragraphs'],
    ['`--text-base`', type.scale.base, 'body'],
    ['`--text-small`', type.scale.small, 'captions, metadata'],
  ];

  return `# Style guide — ${meta.siteName}

> This file is the design contract for this website. It was generated by the
> Ship Studio **Style Guide** plugin on ${meta.updatedAt.slice(0, 10)}.

## How to use this file

You are building or editing this website. Treat everything below as binding.

1. Use the design tokens by name. Never introduce a colour, font, size or
   spacing value that is not defined here.
2. Follow the **Always** and **Never** lists exactly — they matter more than
   your own defaults.
3. If something you need is genuinely missing from this guide, **ask** instead
   of inventing it, and offer to add the decision here afterwards.
4. When you finish a change, check it against the **Never** list before saying
   you are done.

Project tier: ${tierLabel(meta.tier)}.

## Brand

${section(
  adjectives.length ? `- **Three adjectives:** ${adjectives.join(', ')}` : null,
  line('Archetype', brand.archetype),
  line('Audience', brand.audience),
  line('Direction', brand.direction),
  line('The one memorable move', brand.memorableMove)
) || '_Not specified._'}

${brand.memorableMove.trim() ? 'Everything else on the page stays quieter than the memorable move. It is the single loudest thing, and there is only one of it.' : ''}

## Colour

A 60 / 30 / 10 palette: 60% background, 30% secondary surfaces, 10% accent.

| Token | Value | Role |
|---|---|---|
${colorRows.map(([token, value, role]) => `| ${token} | \`${value}\` | ${role} |`).join('\n')}

**Usage rules**

${bullets(color.usage)}

## Typography

- **Display / headings:** ${describeFont(type.display)}
- **Body:** ${describeFont(type.body)}
${fontLink ? `\nLoad them with:\n\n\`\`\`html\n${fontLink}\n\`\`\`\n` : ''}
| Token | Value | Used for |
|---|---|---|
${typeRows.map(([token, value, role]) => `| ${token} | \`${value}\` | ${role} |`).join('\n')}

${section(
  line('Heading case', type.headingCase === 'sentence' ? 'Sentence case — only the first word and proper nouns are capitalised.' : 'Title Case — capitalise the principal words.'),
  line('Body line height', type.bodyLineHeight),
  line('Display line height', type.displayLineHeight),
  line('Maximum line length', `${type.maxLineLength} — paragraphs never run the full container width.`)
)}

## Layout

${section(
  line('Content max width', layout.maxWidth),
  line('Vertical section rhythm', layout.sectionSpace),
  line('Horizontal gutter', layout.gutter),
  line('Corner radius', layout.radius)
)}

${layout.gridNotes.trim() ? `**Grid and rhythm**\n\n${prose(layout.gridNotes)}\n` : ''}
${layout.sectionArchitecture.trim() ? `**Section architecture**\n\n${prose(layout.sectionArchitecture)}\n` : ''}
## Components

**Buttons**

${section(
  line('Variants', components.buttons.variants.join(', ')),
  line('Sizes', components.buttons.sizes.join(', ')),
  line('Radius', components.buttons.radius),
  line('States', components.buttons.states)
) || '_Not specified._'}

**Everything else**

${section(
  line('Links', components.links),
  line('Forms', components.forms),
  line('Cards', components.cards),
  line('Navigation', components.nav),
  line('Footer', components.footer)
)}

## Voice and tone

${section(
  line('Tone', voice.tone),
  line('Headline length', `${voice.headlineMaxWords} words maximum.`)
)}

${clean(voice.ctaExamples).length ? `**Calls to action — use these, or write in this register**\n\n${bullets(voice.ctaExamples)}\n` : ''}
${clean(voice.bannedWords).length ? `**Banned words** — never use these, in any form:\n\n${clean(voice.bannedWords).map((word) => `\`${word}\``).join(', ')}\n` : ''}
## Motion, imagery and accessibility

**Motion**

${section(
  line('Duration', motion.duration),
  line('Easing', motion.easing),
  line('Effect budget', motion.effectBudget),
  line('Reduced motion', motion.reducedMotion)
)}

**Imagery**

${section(
  line('Style', imagery.style),
  line('Treatment', imagery.treatment),
  line('Aspect ratios', imagery.aspectRatios),
  line('Alt text', imagery.altTextRule)
)}

**Accessibility**

${section(
  line('Minimum contrast', a11y.contrastMin),
  line('Focus ring', a11y.focusRing),
  line('Tap targets', a11y.tapTarget)
)}

## Always

${bullets(rules.always, '_No rules added._')}

## Never

${bullets(rules.never, '_No rules added._')}

## Design tokens

Paste into ${meta.tier === 'tier2' ? '`app/globals.css`' : '`css/style.css`'}. Every colour, size and spacing value in the site comes from here — nothing is hard-coded downstream.

\`\`\`css
${buildTokenBlock(guide)}
\`\`\`
`;
}

/**
 * The clipboard version: the same document with an instruction header.
 *
 * The header exists because pasted text arrives with no filename and no
 * context — without it, a model can read the guide as something to summarise
 * rather than something to obey.
 */
export function buildPrompt(guide: StyleGuide): string {
  return `Below is the style guide for the website "${guide.meta.siteName}". Read all of it before you write any markup, CSS, or copy. Follow it exactly — the Always and Never lists override your own defaults. If something you need is missing, ask me rather than inventing a value.

---

${buildGuide(guide)}`;
}

/**
 * The one line appended to CLAUDE.md / AGENTS.md.
 *
 * Without a pointer like this, an agent has no reason to ever open the file.
 */
export const POINTER_LINE =
  'Read `STYLEGUIDE.md` in the project root before making any visual, layout, or copy decision. It is binding.';
