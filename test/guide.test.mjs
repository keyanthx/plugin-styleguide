/**
 * Unit tests for the pure layers: the model, contrast maths, and the document
 * generator. No DOM, no Ship Studio — which is what makes it possible to change
 * the wording of the guide without a full app round-trip.
 *
 * Node ≥ 22 imports TypeScript directly, so these import the real modules.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { defaultGuide, mergeGuide, isGuideLike, isUsable } from '../src/model.ts';
import { contrastRatio, parseHex, verdict, formatRatio, readableOn } from '../src/color.ts';
import { buildGuide, buildPrompt, buildTokenBlock } from '../src/markdown.ts';
import { googleFontsUrl, fontStack, findFont } from '../src/fonts.ts';
import { STYLE_PRESETS, ARCHETYPE_DEFAULTS } from '../src/presets.ts';
import {
  detectTier,
  parseCssVariables,
  parseFontStack,
  parseGoogleFontFamilies,
  parseSiteMd,
  tokensToPatch,
} from '../src/scan.ts';
import { buildBrief, extractJson, unwrapCliOutput, unwrapOpenCodeJson, PROVIDERS } from '../src/ai.ts';

/** A fixed guide, so the generated document is byte-stable across runs. */
function fixture(overrides = {}) {
  const guide = defaultGuide('Example Studio', 'tier1');
  guide.meta.updatedAt = '2026-07-29T10:00:00.000Z';
  guide.brand.adjectives = ['warm', 'precise', 'unhurried'];
  guide.brand.audience = 'Homeowners planning a renovation';
  guide.brand.memorableMove = 'An oversized typographic hero with no image at all';
  return mergeGuide(guide, overrides);
}

// ---------------------------------------------------------------------------
// Colour
// ---------------------------------------------------------------------------

test('hex parsing accepts 3- and 6-digit forms, with or without the hash', () => {
  assert.deepEqual(parseHex('#fff'), { r: 255, g: 255, b: 255 });
  assert.deepEqual(parseHex('000000'), { r: 0, g: 0, b: 0 });
  assert.deepEqual(parseHex('#B45309'), { r: 180, g: 83, b: 9 });
});

test('non-hex colour values are rejected rather than guessed at', () => {
  assert.equal(parseHex('var(--accent)'), null);
  assert.equal(parseHex('oklch(0.7 0.1 200)'), null);
  assert.equal(contrastRatio('var(--x)', '#fff'), null);
  assert.equal(formatRatio(null), '—');
});

test('contrast ratio matches the WCAG reference values', () => {
  // Black on white is the maximum possible ratio.
  assert.equal(Math.round(contrastRatio('#000000', '#ffffff')), 21);
  // A colour against itself is the minimum.
  assert.equal(contrastRatio('#b45309', '#b45309'), 1);
  // Order must not matter.
  assert.equal(contrastRatio('#000', '#fff'), contrastRatio('#fff', '#000'));
});

test('verdicts follow the AA thresholds', () => {
  assert.equal(verdict(21), 'pass');
  assert.equal(verdict(4.5), 'pass');
  assert.equal(verdict(3.2), 'large-only');
  assert.equal(verdict(1.4), 'fail');
  assert.equal(verdict(null), 'unknown');
});

test('label colour flips with background lightness', () => {
  assert.equal(readableOn('#ffffff'), '#000000');
  assert.equal(readableOn('#111111'), '#ffffff');
});

// ---------------------------------------------------------------------------
// Model
// ---------------------------------------------------------------------------

test('the default guide is internally consistent and usable', () => {
  const guide = defaultGuide('Site', 'tier1');
  assert.equal(guide.schema, 2);
  assert.equal(guide.brand.adjectives.length, 3);
  assert.ok(guide.rules.never.length > 0, 'anti-generic rules ship pre-filled');
  assert.ok(isUsable(guide));
});

test('merging a partial patch leaves untouched sections alone', () => {
  const base = fixture();
  const next = mergeGuide(base, { color: { accent: '#123456' } });

  assert.equal(next.color.accent, '#123456');
  assert.equal(next.color.bg, base.color.bg, 'other colours survive');
  assert.equal(next.type.body.family, base.type.body.family, 'other sections survive');
  assert.deepEqual(next.rules.never, base.rules.never);
});

test('merging reaches the second level of type and components', () => {
  const base = fixture();
  const next = mergeGuide(base, {
    type: { display: { family: 'Anton' } },
    components: { buttons: { radius: '999px' } },
  });

  assert.equal(next.type.display.family, 'Anton');
  assert.equal(next.type.display.fallback, base.type.display.fallback, 'partial font keeps its fallback');
  assert.equal(next.type.body.family, base.type.body.family);
  assert.equal(next.components.buttons.radius, '999px');
  assert.deepEqual(next.components.buttons.variants, base.components.buttons.variants);
});

test('arrays are replaced wholesale, not concatenated', () => {
  const next = mergeGuide(fixture(), { rules: { never: ['Only this one.'] } });
  assert.deepEqual(next.rules.never, ['Only this one.']);
});

test('junk is rejected before it can be merged', () => {
  assert.equal(isGuideLike(null), false);
  assert.equal(isGuideLike('a string'), false);
  assert.equal(isGuideLike([]), false);
  assert.equal(isGuideLike({ nonsense: 1 }), false);
  assert.equal(isGuideLike({ color: { accent: '#fff' } }), true);
});

// ---------------------------------------------------------------------------
// Fonts
// ---------------------------------------------------------------------------

test('the Google Fonts URL encodes families and weights', () => {
  const url = googleFontsUrl([
    { family: 'Space Grotesk', weights: [700, 400] },
    { family: 'DM Sans', weights: [400] },
  ]);
  assert.equal(
    url,
    'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;700&family=DM+Sans:wght@400&display=swap'
  );
});

test('an empty font selection produces no URL rather than a broken one', () => {
  assert.equal(googleFontsUrl([]), null);
  assert.equal(googleFontsUrl([{ family: '  ', weights: [400] }]), null);
});

test('multi-word families are quoted in the CSS stack', () => {
  assert.equal(fontStack('Space Grotesk', 'sans-serif'), '"Space Grotesk", sans-serif');
  assert.equal(fontStack('Inter', 'sans-serif'), 'Inter, sans-serif');
});

test('every preset font exists in the curated list', () => {
  for (const preset of STYLE_PRESETS) {
    for (const font of [preset.patch.type?.display, preset.patch.type?.body]) {
      if (!font) continue;
      assert.ok(findFont(font.family), `${font.family} (${preset.id}) is missing from GOOGLE_FONTS`);
    }
  }
});

// ---------------------------------------------------------------------------
// The document
// ---------------------------------------------------------------------------

test('the document is deterministic', () => {
  assert.equal(buildGuide(fixture()), buildGuide(fixture()));
});

test('the document carries the parts an AI needs', () => {
  const doc = buildGuide(fixture());

  assert.match(doc, /^# Style guide — Example Studio/);
  for (const heading of ['## How to use this file', '## Brand', '## Colour', '## Typography', '## Layout', '## Components', '## Motion, imagery and accessibility', '## Always', '## Never', '## Design tokens']) {
    assert.ok(doc.includes(heading), `missing ${heading}`);
  }
  assert.ok(doc.includes('| Token | Value | Role |'), 'colours are a table with roles');
  assert.ok(doc.includes('warm, precise, unhurried'));
  assert.ok(doc.includes('Never use default Tailwind blue'), 'anti-generic rules reach the output');
});

test('the token block uses the tier-appropriate variable names', () => {
  const tier1 = buildTokenBlock(fixture());
  assert.ok(tier1.includes('--color-bg:'));
  assert.ok(tier1.includes('--space-section:'));
  assert.ok(!tier1.includes('@theme'));

  const tier2 = buildTokenBlock(fixture({ meta: { tier: 'tier2' } }));
  assert.ok(tier2.includes('--background:'));
  assert.ok(tier2.includes('--accent-foreground:'));
  assert.ok(tier2.includes('@theme inline'), 'Tailwind mapping is included');
});

test('the Google Fonts link tag is embedded when both faces come from Google', () => {
  const doc = buildGuide(fixture());
  assert.ok(doc.includes('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?'));
});

test('self-hosted fonts produce no Google link', () => {
  const doc = buildGuide(
    fixture({
      type: {
        display: { family: 'Helvetica', google: false, weights: [400], fallback: 'sans-serif' },
        body: { family: 'Helvetica', google: false, weights: [400], fallback: 'sans-serif' },
      },
    })
  );
  assert.ok(!doc.includes('fonts.googleapis.com'));
});

test('empty optional fields are omitted, not rendered blank', () => {
  const doc = buildGuide(fixture({ imagery: { style: '' } }));
  assert.ok(!doc.includes('- **Style:** \n'), 'no empty labelled lines');
});

test('the clipboard prompt wraps the document in an instruction', () => {
  const prompt = buildPrompt(fixture());
  assert.ok(prompt.startsWith('Below is the style guide for the website "Example Studio"'));
  assert.ok(prompt.includes(buildGuide(fixture())));
});

test('archetype defaults supply a section architecture', () => {
  for (const archetype of ['marketing', 'architecture', 'agency', 'culture']) {
    const patch = ARCHETYPE_DEFAULTS[archetype];
    assert.ok(patch.layout?.sectionArchitecture, `${archetype} has no section architecture`);
  }

  const doc = buildGuide(mergeGuide(fixture(), ARCHETYPE_DEFAULTS.culture));
  assert.ok(doc.includes('**Section architecture**'));
  assert.ok(doc.includes("What's on"));
});

// ---------------------------------------------------------------------------
// Project scanning
// ---------------------------------------------------------------------------

test('the stylesheet location decides the tier, ahead of package.json', () => {
  assert.equal(detectTier(null, 'css/style.css'), 'tier1');
  assert.equal(detectTier(null, 'app/globals.css'), 'tier2');
  assert.equal(detectTier(JSON.stringify({ dependencies: { next: '16' } }), ''), 'tier2');
  assert.equal(detectTier(JSON.stringify({ dependencies: { vite: '6' } }), ''), 'tier1');
  assert.equal(detectTier(null, ''), 'tier1', 'no package.json at all is a static site');
  assert.equal(detectTier('not json', ''), 'tier1', 'a broken package.json does not throw');
});

test('CSS custom properties are read, first definition winning', () => {
  const tokens = parseCssVariables(`
    :root { --color-bg: #fafaf9; --color-accent: #b45309; }
    @media (prefers-color-scheme: dark) { :root { --color-bg: #111; } }
  `);
  assert.equal(tokens['color-bg'], '#fafaf9', 'the dark-mode override does not win');
  assert.equal(tokens['color-accent'], '#b45309');
});

test('both tiers’ token names map onto the same guide fields', () => {
  const tier1 = tokensToPatch({ 'color-bg': '#fff', 'color-accent': '#b45309' });
  assert.equal(tier1.color.bg, '#fff');
  assert.equal(tier1.color.accent, '#b45309');

  const tier2 = tokensToPatch({ background: '#fff', accent: '#b45309', 'accent-foreground': '#000' });
  assert.equal(tier2.color.bg, '#fff');
  assert.equal(tier2.color.accentContrast, '#000');
});

test('tokens that only point at other variables are skipped', () => {
  const patch = tokensToPatch({ 'color-bg': 'var(--background)', background: '#faf8f5' });
  assert.equal(patch.color.bg, '#faf8f5', 'falls through to the value that is a real colour');
});

test('a font stack is split into family and fallback', () => {
  assert.deepEqual(parseFontStack('"Source Sans 3", system-ui, sans-serif'), {
    family: 'Source Sans 3',
    fallback: 'system-ui, sans-serif',
  });
  assert.equal(parseFontStack('var(--font-body)'), null);
});

test('families in a Google Fonts link are recognised', () => {
  const families = parseGoogleFontFamilies(
    '<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;600&family=Source+Sans+3:wght@400&display=swap">'
  );
  assert.deepEqual(families, ['Outfit', 'Source Sans 3']);
});

test('a scanned font is marked as Google-hosted only when the link says so', () => {
  const patch = tokensToPatch({ 'font-body': '"Outfit", sans-serif' }, ['Outfit']);
  assert.equal(patch.type.body.google, true);

  const selfHosted = tokensToPatch({ 'font-body': '"Outfit", sans-serif' }, []);
  assert.equal(selfHosted.type.body.google, false);
});

test('SITE.md yields the brand answers the onboarding skill writes', () => {
  const patch = parseSiteMd(`# Fahrschule Weber

## Site
- Goal: Leads | Audience: Fahranfaenger 17-25 | Problem: Unsicherheit
- Archetype: marketing

## Brand
- This site is zuverlaessig, nahbar, klar, expressed through Outfit, warm neutrals, and a big number.
`);
  assert.equal(patch.meta.siteName, 'Fahrschule Weber');
  assert.equal(patch.brand.archetype, 'marketing');
  assert.equal(patch.brand.audience, 'Fahranfaenger 17-25');
  assert.deepEqual(patch.brand.adjectives, ['zuverlaessig', 'nahbar', 'klar']);
  assert.match(patch.brand.direction, /^This site is/);
});

test('a SITE.md with none of those sections yields nothing rather than junk', () => {
  const patch = parseSiteMd('# Just a title\n\nSome prose.\n');
  assert.equal(patch.meta.siteName, 'Just a title');
  assert.equal(patch.brand, undefined);
});

// ---------------------------------------------------------------------------
// AI draft handling
// ---------------------------------------------------------------------------

test('JSON is recovered from a bare object, a fence, or a chatty reply', () => {
  assert.deepEqual(extractJson('{"a":1}'), { a: 1 });
  assert.deepEqual(extractJson('```json\n{"a":1}\n```'), { a: 1 });
  assert.deepEqual(extractJson('Here you go:\n{"a":1}\nHope that helps.'), { a: 1 });
  assert.equal(extractJson('no json at all'), null);
});

test('the CLI envelope is unwrapped, and plain output passes through', () => {
  assert.equal(unwrapCliOutput(JSON.stringify({ type: 'result', result: '{"a":1}' })), '{"a":1}');
  assert.equal(unwrapCliOutput('{"a":1}'), '{"a":1}');
});

test('the brief names the schema and the taste constraints', () => {
  const brief = buildBrief({ siteName: 'Studio', description: 'An architecture practice.' });
  assert.ok(brief.includes('"adjectives"'));
  assert.ok(brief.includes('60/30/10'));
  assert.ok(brief.includes('#3B82F6'), 'the default-blue prohibition is passed on');
  assert.ok(brief.includes('An architecture practice.'));
});

// ---------------------------------------------------------------------------
// Provider system
// ---------------------------------------------------------------------------

test('unwrapping OpenCode NDJSON recovers the assistant text', () => {
  const draftJson = JSON.stringify({ brand: { adjectives: ['a', 'b', 'c'] } });
  const nDjson = [
    JSON.stringify({ type: 'step_start', part: { type: 'step-start' } }),
    JSON.stringify({ type: 'text', part: { type: 'text', text: draftJson } }),
    JSON.stringify({ type: 'text', part: { type: 'text', text: 'more text' } }),
    JSON.stringify({ type: 'step_finish', part: { type: 'step-finish' } }),
  ].join('\n');

  const result = unwrapOpenCodeJson(nDjson);
  assert.equal(result, draftJson + '\n' + 'more text');
});

test('a plain stdout with no NDJSON events passes through', () => {
  assert.equal(unwrapOpenCodeJson('{"a":1}'), '{"a":1}');
  assert.equal(unwrapOpenCodeJson(''), '');
});

test('every provider has a unique cmd and a brief placeholder in args', () => {
  const ids = ['claude', 'opencode', 'codex', 'gemini'];
  const seenCmds = new Set();

  for (const id of ids) {
    const p = PROVIDERS[id];
    assert.ok(p, `missing provider: ${id}`);
    assert.ok(p.label, `${id} needs a label`);
    assert.ok(!seenCmds.has(p.cmd), `${id} shares cmd "${p.cmd}" with another provider`);
    seenCmds.add(p.cmd);
    assert.ok(p.args.includes('<brief>'), `${id} args missing <brief> placeholder`);
  }
});
