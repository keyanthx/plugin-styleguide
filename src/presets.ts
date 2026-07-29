/**
 * Starting points, lifted from the design-direction skill.
 *
 * Two independent axes, because they answer different questions:
 *
 *   STYLE_PRESETS   — what should it look like? (fonts + a 60/30/10 palette)
 *   ARCHETYPE_DEFAULTS — what kind of site is it? (section architecture,
 *                        layout habits, imagery and motion budget)
 *
 * Picking one of each gets a usable guide in two clicks. Everything stays
 * editable afterwards — these are suggestions, never locks.
 */
import type { Archetype, DeepPartial, StyleGuide } from './model.ts';

export interface StylePreset {
  id: string;
  label: string;
  /** One line, shown under the label in the picker. */
  blurb: string;
  /** Three adjectives to start from — the user is expected to rewrite these. */
  adjectives: string[];
  /** 3 colour hexes [bg, secondary, accent] for the preset card preview. */
  swatches: [string, string, string];
  /** Display Family · Body Family line for the card. */
  fontPair: string;
  patch: DeepPartial<StyleGuide>;
}

/**
 * The five pairings from the design-direction skill, each given a palette that
 * follows its own rules: 60/30/10, off-white or off-black rather than pure
 * #fff / #000, and an accent with actual character.
 */
export const STYLE_PRESETS: StylePreset[] = [
  {
    id: 'modern-clean',
    label: 'Modern & clean',
    blurb: 'Space Grotesk + DM Sans · cool neutrals, deep teal accent',
    adjectives: ['precise', 'calm', 'current'],
    swatches: ['#fbfbfa', '#eef0f2', '#0e7c7b'],
    fontPair: 'Space Grotesk · DM Sans',
    patch: {
      color: {
        bg: '#fbfbfa',
        text: '#101418',
        secondary: '#eef0f2',
        secondaryText: '#48525c',
        accent: '#0e7c7b',
        accentContrast: '#ffffff',
        border: '#dfe3e7',
        muted: '#6b7680',
      },
      type: {
        display: { family: 'Space Grotesk', google: true, weights: [500, 700], fallback: 'sans-serif' },
        body: { family: 'DM Sans', google: true, weights: [400, 500], fallback: 'sans-serif' },
      },
    },
  },
  {
    id: 'elegant-refined',
    label: 'Elegant & refined',
    blurb: 'Fraunces + Work Sans · warm paper, bronze accent',
    adjectives: ['warm', 'considered', 'unhurried'],
    swatches: ['#faf8f5', '#ece5da', '#8c5a3c'],
    fontPair: 'Fraunces · Work Sans',
    patch: {
      color: {
        bg: '#faf8f5',
        text: '#1f1b16',
        secondary: '#ece5da',
        secondaryText: '#5b5147',
        accent: '#8c5a3c',
        accentContrast: '#ffffff',
        border: '#ddd3c5',
        muted: '#7d7266',
      },
      type: {
        display: { family: 'Fraunces', google: true, weights: [400, 600], fallback: 'serif' },
        body: { family: 'Work Sans', google: true, weights: [400, 600], fallback: 'sans-serif' },
        scale: { xl: 'clamp(2.4rem, 6vw, 4rem)', lg: 'clamp(1.6rem, 3.5vw, 2.4rem)' },
      },
    },
  },
  {
    id: 'bold-energetic',
    label: 'Bold & energetic',
    blurb: 'Archivo Black + Albert Sans · near-black, acid accent',
    adjectives: ['bold', 'direct', 'confident'],
    swatches: ['#111111', '#1d1d1d', '#d8f526'],
    fontPair: 'Archivo Black · Albert Sans',
    patch: {
      color: {
        bg: '#111111',
        text: '#f5f5f3',
        secondary: '#1d1d1d',
        secondaryText: '#b8b8b4',
        accent: '#d8f526',
        accentContrast: '#111111',
        border: '#2b2b2b',
        muted: '#8b8b87',
      },
      type: {
        display: { family: 'Archivo Black', google: true, weights: [400], fallback: 'sans-serif' },
        body: { family: 'Albert Sans', google: true, weights: [400, 600], fallback: 'sans-serif' },
        scale: {
          xl: 'clamp(2.8rem, 9vw, 6rem)',
          lg: 'clamp(1.8rem, 4.5vw, 3rem)',
        },
        displayLineHeight: '1.02',
      },
    },
  },
  {
    id: 'warm-approachable',
    label: 'Warm & approachable',
    blurb: 'Poppins + Nunito Sans · cream, terracotta accent',
    adjectives: ['friendly', 'clear', 'human'],
    swatches: ['#fffbf5', '#fdefdd', '#e07a3f'],
    fontPair: 'Poppins · Nunito Sans',
    patch: {
      color: {
        bg: '#fffbf5',
        text: '#26201a',
        secondary: '#fdefdd',
        secondaryText: '#6b5847',
        accent: '#e07a3f',
        accentContrast: '#ffffff',
        border: '#f0dfc9',
        muted: '#8a7867',
      },
      type: {
        display: { family: 'Poppins', google: true, weights: [500, 600], fallback: 'sans-serif' },
        body: { family: 'Nunito Sans', google: true, weights: [400, 600], fallback: 'sans-serif' },
      },
      layout: { radius: '14px' },
      components: { buttons: { radius: '999px' } },
    },
  },
  {
    id: 'editorial-cultural',
    label: 'Editorial / cultural',
    blurb: 'Unbounded + Figtree · newsprint grey, crimson accent',
    adjectives: ['expressive', 'organised', 'public'],
    swatches: ['#f4f2ed', '#e2dfd6', '#b3123c'],
    fontPair: 'Unbounded · Figtree',
    patch: {
      color: {
        bg: '#f4f2ed',
        text: '#17171a',
        secondary: '#e2dfd6',
        secondaryText: '#4b4b52',
        accent: '#b3123c',
        accentContrast: '#ffffff',
        border: '#d5d1c6',
        muted: '#6f6f76',
      },
      type: {
        display: { family: 'Unbounded', google: true, weights: [400, 700], fallback: 'sans-serif' },
        body: { family: 'Figtree', google: true, weights: [400, 600], fallback: 'sans-serif' },
        scale: { xl: 'clamp(2.6rem, 8vw, 5rem)' },
      },
    },
  },
];

export function findPreset(id: string): StylePreset | undefined {
  return STYLE_PRESETS.find((preset) => preset.id === id);
}

/**
 * Archetype defaults, condensed from the design-direction reference files.
 *
 * `sectionArchitecture` is the payload here — telling an AI what a page is
 * *made of* does more for the result than any colour value.
 */
export const ARCHETYPE_DEFAULTS: Record<Archetype, DeepPartial<StyleGuide>> = {
  marketing: {
    layout: {
      sectionArchitecture: [
        'Homepage, in order: hero (outcome headline + primary CTA) → social proof bar → problem, in their words → solution/features, benefit first → how it works, 3 steps max → testimonials with real names → pricing if applicable → FAQ of real objections → final CTA.',
        'CTA rhythm: hero, after features, after testimonials, and sticky in the nav.',
        'Features are alternating image/text rows, a bento grid, or a single-feature focus — never a 3-column icon grid.',
      ].join('\n'),
      gridNotes:
        'Z-pattern on landing pages: logo top-left, nav CTA top-right, primary CTA bottom-right of the fold.',
    },
    motion: { effectBudget: 'Subtle. One effect moment; motion supports the CTA, never competes with it.' },
    imagery: { style: 'Product screenshots and real people. No stock handshakes, no abstract 3D shapes.' },
  },

  architecture: {
    layout: {
      sectionArchitecture: [
        'The project index IS the homepage (or one breath of hero, then the index): a large-image 2-col/1-col grid with 4–8rem gaps, alternating editorial rows, or a text-only list that reveals an image on hover.',
        'Case study template, repeated: full-bleed lead image → project facts in small tabular type (year, location, program, status) → narrative paragraphs interleaved with images at varying widths → next-project link.',
      ].join('\n'),
      gridNotes:
        'Whitespace is a material — 8–12rem section padding on desktop is normal. Pick a 12-column grid and let images break it deliberately: one full-bleed per case study.',
    },
    motion: { effectBudget: 'Almost none. Quiet fades at most; the work is the event.' },
    imagery: {
      style: 'Photography is the site. Consistent treatment across the whole set — all colour or all muted, never mixed filters.',
      aspectRatios: 'Generous and varied. Never crop a building to a square without a reason.',
    },
    components: {
      nav: 'Minimal — wordmark and a short list. One typographic gesture (all-lowercase OR letterspaced caps), not both.',
    },
  },

  agency: {
    layout: {
      sectionArchitecture: [
        'Homepage: one oversized positioning statement → selected work (3–6 pieces) → capabilities as plain text, no icon grid → client list as a typographic block → contact CTA.',
        'Work index: big hover-reactive rows or an irregular grid, with hover states that actually do something (image reveal, colour flip).',
        'Case study: challenge → approach → outcome with real numbers, big imagery between short text blocks, team credits.',
      ].join('\n'),
      gridNotes:
        'Grid-breaking is expected: overlap, diagonals, sticky elements, the occasional horizontal-scroll section with an obvious affordance.',
    },
    motion: {
      effectBudget:
        'Motion is identity here. Pick a coherent set — page transitions, staggered reveals, one statement effect — not all of them. Work images stay clean.',
    },
    imagery: { style: 'The work itself, presented large and uncropped. A typographic hero with no image is a legitimate choice.' },
  },

  culture: {
    layout: {
      sectionArchitecture: [
        'Events are structured data before they are design: title · date(s) · time · venue/room · price · ticket link · image · blurb. Design the event card once and reuse it everywhere.',
        'Homepage: current/next event as a poster-style hero → "What\'s on" (next 3–6 events, date-led cards) → visit block (hours, address, tickets) → newsletter → footer with the boring-but-vital info.',
        'Programme page: chronological list grouped by date; list view beats grid when times matter.',
        'Event detail: hero image → essentials table (when/where/price/tickets) ABOVE the description → prominent ticket CTA → "more like this".',
        'A "plan your visit" page that never hides: hours, admission, address, transit, accessibility.',
      ].join('\n'),
      gridNotes:
        'Poster energy in the heroes, timetable clarity in the structure. Dates are typographic objects: big day numbers, small month caps.',
    },
    motion: { effectBudget: 'One poster-scale moment on the hero. Programme listings stay perfectly still and scannable.' },
    imagery: { style: 'Production and exhibition photography, credited. Season-based colour is welcome; keep one constant anchor in nav and footer so wayfinding survives it.' },
  },

  other: {},
};
