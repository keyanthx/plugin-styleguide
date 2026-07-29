/**
 * The style guide data model.
 *
 * This one object is the whole plugin. The form edits it, the preview renders
 * it, and the markdown generator turns it into the document an AI reads.
 * Everything else is a view onto what's here.
 *
 * Token names deliberately mirror the website-framework starter templates
 * (`~/website-framework/templates/`) so the generated guide describes the site
 * that actually exists instead of inventing a parallel naming scheme:
 *
 *   Tier 1 (static)  --color-bg, --color-accent, --text-xl, --space-section, …
 *   Tier 2 (Next.js) --background, --accent, plus the Tailwind @theme block
 */

/** Which starter template this project is built on. Decides token naming. */
export type Tier = 'tier1' | 'tier2' | 'unknown';

/** The site archetypes the design-direction skill knows about. */
export type Archetype = 'marketing' | 'architecture' | 'agency' | 'culture' | 'other';

/** Sentence case ("Our new studio") vs Title Case ("Our New Studio"). */
export type HeadingCase = 'sentence' | 'title';

export interface FontChoice {
  /** Family name exactly as Google Fonts spells it, e.g. "Space Grotesk". */
  family: string;
  /** Load it from Google Fonts? False for system stacks and self-hosted files. */
  google: boolean;
  /** Weights to load. Fewer weights = faster page. */
  weights: number[];
  /** Generic family appended to the CSS stack, e.g. "sans-serif". */
  fallback: string;
}

export interface ButtonSpec {
  variants: string[];
  sizes: string[];
  /** Free text: how hover / focus / disabled behave. */
  states: string;
  radius: string;
}

export interface StyleGuide {
  /** Bump when this shape changes so an old stored blob is ignored, not half-read. */
  schema: 2;

  meta: {
    siteName: string;
    tier: Tier;
    /** ISO timestamp of the last edit. Shown in the document's header. */
    updatedAt: string;
  };

  brand: {
    /** Exactly three, per the design-direction method. */
    adjectives: string[];
    archetype: Archetype;
    audience: string;
    /** The ONE distinctive choice this site is built around. */
    memorableMove: string;
    /** One sentence: "This site is X, expressed through Y and Z." */
    direction: string;
  };

  color: {
    /** 60% — dominant background + its text. */
    bg: string;
    text: string;
    /** 30% — alternate sections, cards. */
    secondary: string;
    secondaryText: string;
    /** 10% — CTAs, links, the pop. */
    accent: string;
    accentContrast: string;
    /** Supporting colours. */
    border: string;
    muted: string;
    /** Where each colour may and may not be used. The part AI gets wrong. */
    usage: string[];
  };

  type: {
    display: FontChoice;
    body: FontChoice;
    /** Fluid sizes as CSS clamp() strings, matching the templates' token names. */
    scale: {
      xl: string;
      lg: string;
      md: string;
      base: string;
      small: string;
    };
    headingCase: HeadingCase;
    bodyLineHeight: string;
    displayLineHeight: string;
    /** e.g. "65ch" — stops paragraphs running the full container width. */
    maxLineLength: string;
  };

  layout: {
    maxWidth: string;
    sectionSpace: string;
    gutter: string;
    radius: string;
    /** Free text: grid habits, alignment rhythm, what to avoid. */
    gridNotes: string;
    /**
     * What sections a page is made of, in order — the marketing conversion
     * flow, the architecture project index, the culture "what's on" block.
     * Archetype-specific, and one of the most useful things an AI can be told.
     */
    sectionArchitecture: string;
  };

  components: {
    buttons: ButtonSpec;
    links: string;
    forms: string;
    cards: string;
    nav: string;
    footer: string;
  };

  voice: {
    tone: string;
    /** Hard cap so an AI stops writing 14-word headlines. */
    headlineMaxWords: number;
    ctaExamples: string[];
    bannedWords: string[];
  };

  motion: {
    duration: string;
    easing: string;
    reducedMotion: string;
    /** How much movement this site is allowed to have, in total. */
    effectBudget: string;
  };

  imagery: {
    style: string;
    treatment: string;
    aspectRatios: string;
    altTextRule: string;
  };

  a11y: {
    contrastMin: string;
    focusRing: string;
    tapTarget: string;
  };

  /** The highest-leverage part of the document for AI output quality. */
  rules: {
    always: string[];
    never: string[];
  };
}

/**
 * The anti-generic list from the design-direction skill.
 *
 * These ship pre-filled rather than as an empty box: they are the lines that
 * actually stop an AI producing another purple-gradient SaaS page, and nobody
 * would think to type them from scratch. Removable in the UI.
 */
export const DEFAULT_NEVER: string[] = [
  'Never use default Tailwind blue (#3B82F6) or any purple→blue gradient hero.',
  'Never write raw hex values in markup or components — every colour comes from a token.',
  'Never use a 3-column feature grid with generic icons. Alternate image/text, bento, or an asymmetric 60/40 split instead.',
  'Never add abstract blob SVGs, wave dividers, or dot-grid backgrounds.',
  'Never centre everything — vary alignment and spacing rhythm across sections.',
  'Never stack more than one attention-grabbing effect on a single page.',
  'Never invent a new colour, font, or spacing value that is not in this guide. Ask first.',
];

export const DEFAULT_ALWAYS: string[] = [
  'Always reference design tokens by name; if a value is missing from this guide, ask rather than inventing one.',
  'Always keep the one memorable move as the single loudest thing on the page.',
  'Always write mobile-first and check the layout at 375px before anything else.',
  'Always give interactive elements a visible :focus-visible state.',
  'Always use semantic HTML (header, nav, main, section, footer) over generic divs.',
];

export const DEFAULT_COLOR_USAGE: string[] = [
  'Accent is for CTAs, links and highlights only — never large background areas.',
  'Body text is always the text colour on the background colour, never a mid-grey.',
  'Secondary is for alternate sections and cards, to break up long pages.',
  'Backgrounds are off-white / off-black, never pure #FFFFFF or #000000.',
];

/**
 * A neutral, valid starting point.
 *
 * The values match the starter templates so a brand-new project's guide is
 * already true on day one, before anything has been customised.
 */
export function defaultGuide(siteName = 'Untitled site', tier: Tier = 'unknown'): StyleGuide {
  return {
    schema: 2,
    meta: { siteName, tier, updatedAt: new Date().toISOString() },
    brand: {
      adjectives: ['', '', ''],
      archetype: 'marketing',
      audience: '',
      memorableMove: '',
      direction: '',
    },
    color: {
      bg: '#fafaf9',
      text: '#1c1917',
      secondary: '#e7e5e4',
      secondaryText: '#44403c',
      accent: '#b45309',
      accentContrast: '#ffffff',
      border: '#d6d3d1',
      muted: '#78716c',
      usage: [...DEFAULT_COLOR_USAGE],
    },
    type: {
      display: { family: 'Fraunces', google: true, weights: [400, 700], fallback: 'serif' },
      body: { family: 'Work Sans', google: true, weights: [400, 600], fallback: 'sans-serif' },
      scale: {
        xl: 'clamp(2.2rem, 6vw, 3.8rem)',
        lg: 'clamp(1.5rem, 3.5vw, 2.2rem)',
        md: 'clamp(1.2rem, 2vw, 1.4rem)',
        base: '1rem',
        small: '0.875rem',
      },
      headingCase: 'sentence',
      bodyLineHeight: '1.6',
      displayLineHeight: '1.15',
      maxLineLength: '65ch',
    },
    layout: {
      maxWidth: '72rem',
      sectionSpace: 'clamp(4rem, 10vw, 8rem)',
      gutter: 'clamp(1rem, 4vw, 2.5rem)',
      radius: '6px',
      gridNotes:
        'Mobile-first single column; two columns from 768px. Vary the rhythm — not every section is a centred stack.',
      sectionArchitecture: '',
    },
    components: {
      buttons: {
        variants: ['primary', 'secondary', 'ghost'],
        sizes: ['small', 'default', 'large'],
        states:
          'Hover darkens the fill by ~8%. Focus shows the focus ring, never removes the outline. Disabled drops to 50% opacity and loses the pointer cursor.',
        radius: '6px',
      },
      links: 'Accent colour, underlined on hover, never underlined-by-default inside body copy.',
      forms:
        'Labels above inputs, never placeholder-only. 1px border in the border colour, accent border on focus. Errors in red below the field with plain-language text.',
      cards:
        'Secondary background, no drop shadow, radius from the token, generous internal padding.',
      nav: 'Left logo, right links. Mobile: a toggle that reveals a full-width list.',
      footer: 'Contact details, legal links, and nothing that belongs in the main navigation.',
    },
    voice: {
      tone: '',
      headlineMaxWords: 8,
      ctaExamples: [],
      bannedWords: [
        'seamless',
        'cutting-edge',
        'revolutionary',
        'game-changing',
        'unlock',
        'elevate',
        'empower',
        'leverage',
      ],
    },
    motion: {
      duration: '200ms for UI, 600ms for entrances',
      easing: 'ease-out for entrances, ease-in-out for state changes',
      reducedMotion:
        'Respect prefers-reduced-motion: reduce — disable all animation and transition, provide a static fallback for any effect.',
      effectBudget: 'One effect moment per page. Everything else stays still.',
    },
    imagery: {
      style: '',
      treatment: 'No heavy filters. Consistent warmth across the set.',
      aspectRatios: '16:9 for wide, 4:5 for portrait, 1:1 for avatars.',
      altTextRule:
        'Every image has alt text describing what it shows, not what it is ("timber staircase in the atrium", not "image1").',
    },
    a11y: {
      contrastMin: '4.5:1 for body text, 3:1 for large text and UI borders',
      focusRing: '2px solid accent, 3px offset — never removed',
      tapTarget: '44×44px minimum for anything tappable',
    },
    rules: { always: [...DEFAULT_ALWAYS], never: [...DEFAULT_NEVER] },
  };
}

/**
 * Merge a partial guide (from storage, a scan, a preset, or an AI draft) onto a
 * base one.
 *
 * Section-by-section rather than a blind `{...a, ...b}` because a spread at the
 * top level would let a patch containing only `color` wipe out every other
 * section. Arrays are replaced wholesale, not concatenated — a preset that
 * offers three button variants means three, not three more.
 */
export function mergeGuide(base: StyleGuide, patch: DeepPartial<StyleGuide>): StyleGuide {
  const section = <K extends keyof StyleGuide>(key: K): StyleGuide[K] => {
    const incoming = patch[key];
    if (incoming === undefined || incoming === null) return base[key];
    if (typeof incoming !== 'object' || Array.isArray(incoming)) return incoming as StyleGuide[K];
    return { ...(base[key] as object), ...(incoming as object) } as StyleGuide[K];
  };

  return {
    schema: 2,
    meta: section('meta'),
    brand: section('brand'),
    color: section('color'),
    // `type` nests one level deeper (display / body / scale), so merge those too.
    type: {
      ...base.type,
      ...(patch.type as object),
      display: { ...base.type.display, ...(patch.type?.display as object) },
      body: { ...base.type.body, ...(patch.type?.body as object) },
      scale: { ...base.type.scale, ...(patch.type?.scale as object) },
    },
    layout: section('layout'),
    components: {
      ...base.components,
      ...(patch.components as object),
      buttons: { ...base.components.buttons, ...(patch.components?.buttons as object) },
    },
    voice: section('voice'),
    motion: section('motion'),
    imagery: section('imagery'),
    a11y: section('a11y'),
    rules: section('rules'),
  };
}

/** Recursively optional — what a scan, preset or AI draft is allowed to supply. */
export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends Array<infer U>
    ? Array<U>
    : T[K] extends object
      ? DeepPartial<T[K]>
      : T[K];
};

/**
 * Accept a stored or AI-produced blob only if it is the shape we understand.
 *
 * Deliberately shallow: it checks that the top-level sections exist so a
 * malformed draft is rejected as a whole, then `mergeGuide` fills any gaps from
 * the defaults. A field-by-field validator would reject useful drafts over one
 * bad key.
 */
export function isGuideLike(value: unknown): value is DeepPartial<StyleGuide> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const keys = Object.keys(value as object);
  const known = [
    'schema', 'meta', 'brand', 'color', 'type', 'layout',
    'components', 'voice', 'motion', 'imagery', 'a11y', 'rules',
  ];
  return keys.some((key) => known.includes(key));
}

/** True when the user has filled in enough for the document to be worth generating. */
export function isUsable(guide: StyleGuide): boolean {
  return Boolean(guide.meta.siteName.trim() && guide.color.accent && guide.type.body.family);
}
