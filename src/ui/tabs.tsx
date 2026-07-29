/**
 * Section components, one per nav item.
 * These receive the current guide and a `patch` function.
 */
import { useState } from 'react';
import { useTheme } from '../context.ts';
import {
  Accordion,
  Badge,
  ChipList,
  ColorField,
  Field,
  FontPicker,
  IconPicker,
  Note,
  NumberInput,
  ScaleLadder,
  SectionTitle,
  Select,
  TextArea,
  TextInput,
  ToggleButtons,
  TokenStrip,
} from './fields.tsx';
import { Icon } from './icons.tsx';
import { fontStack } from '../fonts.ts';
import type { Archetype, DeepPartial, HeadingCase, StyleGuide, Tier } from '../model.ts';

/** Every section receives these. */
export interface SectionProps {
  guide: StyleGuide;
  patch: (value: DeepPartial<StyleGuide>) => void;
}

// ---------------------------------------------------------------------------
// Direction — Brand + Voice merged
// ---------------------------------------------------------------------------

const ARCHETYPE_ITEMS: Array<{
  value: Archetype;
  label: string;
  icon: import('./icons.tsx').IconName;
  sub: string;
}> = [
  { value: 'marketing', label: 'Marketing', icon: 'chart', sub: 'Convert visitors' },
  { value: 'architecture', label: 'Architecture', icon: 'building', sub: 'Let the work speak' },
  { value: 'agency', label: 'Agency', icon: 'cube', sub: 'Site is the portfolio' },
  { value: 'culture', label: 'Culture', icon: 'ticket', sub: 'Museums, festivals' },
  { value: 'other', label: 'Other', icon: 'dots', sub: '' },
];

const CASE_TOGGLE_ITEMS: Array<{
  value: HeadingCase;
  label: string;
  icon: import('./icons.tsx').IconName;
}> = [
  { value: 'sentence', label: 'Sentence case', icon: 'case-sentence' },
  { value: 'title', label: 'Title Case', icon: 'case-title' },
];

export function DirectionTab({ guide, patch }: SectionProps) {
  const setAdjective = (index: number, value: string) => {
    const adjectives = [...guide.brand.adjectives];
    adjectives[index] = value;
    patch({ brand: { adjectives } });
  };

  const hasMemorableMove = Boolean(guide.brand.memorableMove.trim());

  return (
    <div>
      <Field label="Site name">
        <TextInput
          value={guide.meta.siteName}
          onChange={(siteName) => patch({ meta: { siteName } })}
          placeholder="Studio Weber"
        />
      </Field>

      <Field
        label={
          <>
            The one memorable move{' '}
            {!hasMemorableMove ? <Badge tone="accent">the one brand lever</Badge> : null}
          </>
        }
        hint="A single distinctive choice, executed precisely, beats five timid ones. Everything else on the page stays quieter than this."
      >
        <TextArea
          value={guide.brand.memorableMove}
          onChange={(memorableMove) => patch({ brand: { memorableMove } })}
          rows={2}
          hero
          placeholder="An oversized typographic hero with no image at all"
        />
      </Field>

      <Field
        label="Direction — one sentence"
        hint='"This site is [adjectives], expressed through [type], [palette], and [the memorable move]."'
      >
        <TextArea
          value={guide.brand.direction}
          onChange={(direction) => patch({ brand: { direction } })}
          rows={3}
          hero
        />
      </Field>

      <Field label="Tone" hint="How this site sounds. One or two sentences.">
        <TextArea
          value={guide.voice.tone}
          onChange={(tone) => patch({ voice: { tone } })}
          rows={3}
          hero
          placeholder="Plain and specific. Short sentences. Explains rather than sells, and never uses an exclamation mark."
        />
      </Field>

      <SectionTitle>Identity</SectionTitle>

      <Field
        label="Three adjectives"
        hint="Every visual decision has to be defensible against these. Plain words a person would use."
      >
        <div className="styleg-row">
          {[0, 1, 2].map((index) => (
            <TextInput
              key={index}
              value={guide.brand.adjectives[index] ?? ''}
              onChange={(value) => setAdjective(index, value)}
              placeholder={['warm', 'precise', 'unhurried'][index]}
            />
          ))}
        </div>
      </Field>

      <Field label="Archetype" hint="Decides the section architecture and layout conventions.">
        <IconPicker
          value={guide.brand.archetype}
          items={ARCHETYPE_ITEMS}
          onChange={(archetype) => patch({ brand: { archetype } })}
        />
      </Field>

      <Field label="Audience">
        <TextInput
          value={guide.brand.audience}
          onChange={(audience) => patch({ brand: { audience } })}
          placeholder="Private clients planning a renovation"
        />
      </Field>

      <SectionTitle>Voice register</SectionTitle>

      <div className="styleg-grid-2">
        <Field label="Headline max words" hint="Hard cap stops 14-word headlines.">
          <NumberInput
            value={guide.voice.headlineMaxWords}
            onChange={(headlineMaxWords) => patch({ voice: { headlineMaxWords } })}
          />
        </Field>
        <Field label="Heading case">
          <ToggleButtons
            value={guide.type.headingCase}
            items={CASE_TOGGLE_ITEMS}
            onChange={(headingCase) => patch({ type: { headingCase } })}
          />
        </Field>
      </div>

      <ChipList
        label="Call-to-action examples"
        values={guide.voice.ctaExamples}
        onChange={(ctaExamples) => patch({ voice: { ctaExamples } })}
        placeholder="See the projects"
        hint="Real button labels in this site's register. An AI copies the register more reliably than it follows a description of it."
      />

      <ChipList
        label="Banned words"
        values={guide.voice.bannedWords}
        onChange={(bannedWords) => patch({ voice: { bannedWords } })}
        placeholder="seamless"
        hint="Never to appear, in any form. The defaults are the usual marketing-fluff offenders."
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tokens — Colour / Type / Layout as internal sub-tabs
// ---------------------------------------------------------------------------

type TokenSubTab = 'colour' | 'type' | 'layout';

const TOKEN_SUBTABS: Array<{ id: TokenSubTab; label: string }> = [
  { id: 'colour', label: 'Colour' },
  { id: 'type', label: 'Type' },
  { id: 'layout', label: 'Layout' },
];

export function TokensTab({ guide, patch }: SectionProps) {
  const [sub, setSub] = useState<TokenSubTab>('colour');
  const theme = useTheme();

  return (
    <div>
      <div className="styleg-subtabs">
        {TOKEN_SUBTABS.map((item) => (
          <button
            key={item.id}
            className="styleg-subtab"
            style={{
              background: sub === item.id ? theme.action : theme.bgTertiary,
              color: sub === item.id ? theme.actionText : theme.textMuted,
            }}
            onClick={() => setSub(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {sub === 'colour' ? <ColourSection guide={guide} patch={patch} /> : null}
      {sub === 'type' ? <TypeSection guide={guide} patch={patch} /> : null}
      {sub === 'layout' ? <LayoutSection guide={guide} patch={patch} /> : null}
    </div>
  );
}

// ---- Colour sub-section ----

function ColourSection({ guide, patch }: SectionProps) {
  const { color } = guide;
  const set = (key: keyof typeof color, value: string) =>
    patch({ color: { [key]: value } as DeepPartial<typeof color> });

  return (
    <div>
      <Note>
        60 / 30 / 10: background dominates, secondary surfaces break up the page, accent only on CTAs
        and links. Contrast ratios check readability — 4.5:1 is the minimum for body text.
      </Note>

      <SectionTitle>60% · dominant</SectionTitle>
      <ColorField label="Background" value={color.bg} onChange={(v) => set('bg', v)} />
      <ColorField
        label="Text"
        value={color.text}
        onChange={(v) => set('text', v)}
        against={color.bg}
        againstLabel="the background"
      />

      <SectionTitle>30% · secondary surfaces</SectionTitle>
      <ColorField label="Secondary" value={color.secondary} onChange={(v) => set('secondary', v)} />
      <ColorField
        label="Secondary text"
        value={color.secondaryText}
        onChange={(v) => set('secondaryText', v)}
        against={color.secondary}
        againstLabel="the secondary surface"
      />

      <SectionTitle>10% · accent</SectionTitle>
      <ColorField
        label="Accent"
        value={color.accent}
        onChange={(v) => set('accent', v)}
        against={color.bg}
        againstLabel="the background"
        hint="Also used for links, so it needs to be readable on the background."
      />
      <ColorField
        label="On-accent"
        value={color.accentContrast}
        onChange={(v) => set('accentContrast', v)}
        against={color.accent}
        againstLabel="the accent"
        hint="Button labels and icons sitting on the accent colour."
      />

      <SectionTitle>Supporting</SectionTitle>
      <div className="styleg-grid-2">
        <ColorField
          label="Border"
          value={color.border}
          onChange={(v) => set('border', v)}
          against={color.bg}
          againstLabel="the background"
          advisory
          hint="Decorative hairline can sit below 3:1. Only a border that outlines an input has to reach it."
        />
        <ColorField
          label="Muted"
          value={color.muted}
          onChange={(v) => set('muted', v)}
          against={color.bg}
          againstLabel="the background"
          hint="Captions and metadata."
        />
      </div>

      <ChipList
        label="Usage rules"
        values={color.usage}
        onChange={(usage) => patch({ color: { usage } })}
        placeholder="Accent never fills a full section"
        hint="Where each colour may and may not be used. This stops an AI painting a hero in the accent."
      />
    </div>
  );
}

// ---- Type sub-section ----

function TypeSection({ guide, patch }: SectionProps) {
  const { type } = guide;
  const setScale = (key: keyof typeof type.scale, value: string) =>
    patch({ type: { scale: { [key]: value } } as DeepPartial<typeof type> });

  const displayStack = fontStack(type.display.family, type.display.fallback);

  return (
    <div>
      <SectionTitle>Type pair</SectionTitle>
      <FontPicker
        label="Display / headings"
        value={type.display}
        onChange={(display) => patch({ type: { display } })}
        hint="Start typing to search the curated Google Fonts list."
      />
      <FontPicker
        label="Body"
        value={type.body}
        onChange={(body) => patch({ type: { body } })}
        hint="Should contrast with the display face rather than being a near-twin of it."
      />

      <SectionTitle>Scale</SectionTitle>
      <ScaleLadder
        steps={[
          {
            label: 'h1',
            value: type.scale.xl,
            onChange: (v) => setScale('xl', v),
            specimen: (
              <span style={{ fontFamily: displayStack, fontSize: tryResolveClamp(type.scale.xl), lineHeight: 1.1 }}>
                Ag
              </span>
            ),
          },
          {
            label: 'h2',
            value: type.scale.lg,
            onChange: (v) => setScale('lg', v),
            specimen: (
              <span style={{ fontFamily: displayStack, fontSize: tryResolveClamp(type.scale.lg), lineHeight: 1.1 }}>
                Ag
              </span>
            ),
          },
          {
            label: 'h3',
            value: type.scale.md,
            onChange: (v) => setScale('md', v),
            specimen: (
              <span style={{ fontFamily: displayStack, fontSize: tryResolveClamp(type.scale.md), lineHeight: 1.2 }}>
                Ag
              </span>
            ),
          },
          {
            label: 'body',
            value: type.scale.base,
            onChange: (v) => setScale('base', v),
            specimen: (
              <span style={{ fontSize: tryResolveCssSize(type.scale.base), lineHeight: 1 }}>
                Ag
              </span>
            ),
          },
          {
            label: 'small',
            value: type.scale.small,
            onChange: (v) => setScale('small', v),
            specimen: (
              <span style={{ fontSize: tryResolveCssSize(type.scale.small), lineHeight: 1 }}>
                Ag
              </span>
            ),
          },
        ]}
      />

      <SectionTitle>Reading settings</SectionTitle>
      <div className="styleg-grid-2">
        <Field label="Body line height">
          <TextInput
            value={type.bodyLineHeight}
            onChange={(bodyLineHeight) => patch({ type: { bodyLineHeight } })}
            mono
          />
        </Field>
        <Field label="Display line height">
          <TextInput
            value={type.displayLineHeight}
            onChange={(displayLineHeight) => patch({ type: { displayLineHeight } })}
            mono
          />
        </Field>
      </div>
      <Field
        label="Maximum line length"
        hint="Paragraphs never run the full container width. 60–75 characters is the comfortable range."
      >
        <TextInput
          value={type.maxLineLength}
          onChange={(maxLineLength) => patch({ type: { maxLineLength } })}
          mono
        />
      </Field>
    </div>
  );
}

// ---- Layout sub-section ----

function LayoutSection({ guide, patch }: SectionProps) {
  const { layout } = guide;
  const set = (key: keyof typeof layout, value: string) =>
    patch({ layout: { [key]: value } as DeepPartial<typeof layout> });

  return (
    <div>
      <SectionTitle>Spacing tokens</SectionTitle>
      <TokenStrip
        items={[
          {
            label: 'maxW',
            value: layout.maxWidth,
            onChange: (v) => set('maxWidth', v),
            visual: <Icon name="ruler" size={14} />,
          },
          {
            label: 'gap',
            value: layout.sectionSpace,
            onChange: (v) => set('sectionSpace', v),
            visual: <Icon name="arrows-v" size={14} />,
          },
          {
            label: 'gutter',
            value: layout.gutter,
            onChange: (v) => set('gutter', v),
            visual: <Icon name="gap" size={14} />,
          },
          {
            label: 'radius',
            value: layout.radius,
            onChange: (v) => set('radius', v),
            visual: (
              <span
                style={{
                  display: 'inline-block',
                  width: 18,
                  height: 18,
                  borderRadius: layout.radius,
                  marginRight: 2,
                }}
              />
            ),
          },
        ]}
      />

      <Field
        label="Section architecture"
        hint="What a page is made of, in order. This is the single most useful thing you can tell an AI about a page. One line per rule."
      >
        <TextArea
          value={layout.sectionArchitecture}
          onChange={(v) => set('sectionArchitecture', v)}
          rows={8}
          hero
          placeholder="Homepage, in order: hero → proof → problem → solution → how it works → testimonials → FAQ → final CTA."
        />
      </Field>

      <Field
        label="Grid and rhythm"
        hint="How the page is built and where it's allowed to break its own grid."
      >
        <TextArea value={layout.gridNotes} onChange={(v) => set('gridNotes', v)} rows={4} />
      </Field>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Components
// ---------------------------------------------------------------------------

export function ComponentsTab({ guide, patch }: SectionProps) {
  const { components } = guide;
  const setButtons = (value: DeepPartial<typeof components.buttons>) =>
    patch({ components: { buttons: value } });
  const set = (key: keyof typeof components, value: string) =>
    patch({ components: { [key]: value } as DeepPartial<typeof components> });

  return (
    <div>
      <SectionTitle>Buttons</SectionTitle>
      <ChipList
        label="Variants"
        values={components.buttons.variants}
        onChange={(variants) => setButtons({ variants })}
        placeholder="primary"
        hint="In order of prominence — the first is the filled one."
      />
      <ChipList
        label="Sizes"
        values={components.buttons.sizes}
        onChange={(sizes) => setButtons({ sizes })}
        placeholder="large"
      />
      <div className="styleg-grid-2">
        <Field label="Button radius">
          <TextInput
            value={components.buttons.radius}
            onChange={(radius) => setButtons({ radius })}
            mono
          />
        </Field>
      </div>
      <Field label="States" hint="Hover, focus and disabled — describe them once, precisely.">
        <TextArea
          value={components.buttons.states}
          onChange={(states) => setButtons({ states })}
          rows={3}
        />
      </Field>

      <SectionTitle>Everything else</SectionTitle>

      <Accordion label="Links" defaultOpen={Boolean(components.links.trim())}>
        <TextArea value={components.links} onChange={(v) => set('links', v)} rows={2} />
      </Accordion>
      <Accordion label="Forms" defaultOpen={Boolean(components.forms.trim())}>
        <TextArea value={components.forms} onChange={(v) => set('forms', v)} rows={3} />
      </Accordion>
      <Accordion label="Cards" defaultOpen={Boolean(components.cards.trim())}>
        <TextArea value={components.cards} onChange={(v) => set('cards', v)} rows={2} />
      </Accordion>
      <Accordion label="Navigation">
        <TextArea value={components.nav} onChange={(v) => set('nav', v)} rows={2} />
      </Accordion>
      <Accordion label="Footer">
        <TextArea value={components.footer} onChange={(v) => set('footer', v)} rows={2} />
      </Accordion>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Guardrails — Always/Never promoted, MIA collapsed
// ---------------------------------------------------------------------------

export function GuardrailsTab({ guide, patch }: SectionProps) {
  const theme = useTheme();
  const { motion, imagery, a11y, rules } = guide;

  return (
    <div>
      <div
        className="styleg-guardrails-block"
        style={{
          background: theme.bgSecondary,
          borderColor: theme.accent,
        }}
      >
        <SectionTitle>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, verticalAlign: 'middle' }}>
            <Icon name="check-text" size={12} /> Always
          </span>
        </SectionTitle>
        <ChipList
          label=""
          values={rules.always}
          onChange={(always) => patch({ rules: { always } })}
          placeholder="Always check the layout at 375px first"
        />
      </div>

      <div
        className="styleg-guardrails-block"
        style={{
          background: theme.bgSecondary,
          borderColor: theme.error,
        }}
      >
        <SectionTitle>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, verticalAlign: 'middle' }}>
            <Icon name="x-mark" size={12} /> Never
          </span>
        </SectionTitle>
        <ChipList
          label=""
          values={rules.never}
          onChange={(never) => patch({ rules: { never } })}
          placeholder="Never use a drop shadow"
        />
      </div>

      <Note tone="warn">
        The highest-leverage part of the whole document. The defaults are the anti-generic rules from
        the design-direction skill — remove any that don't apply, and add the ones specific to this
        site.
      </Note>

      <Accordion label="Motion" defaultOpen={false}>
        <div className="styleg-grid-2">
          <Field label="Duration">
            <TextInput
              value={motion.duration}
              onChange={(duration) => patch({ motion: { duration } })}
            />
          </Field>
          <Field label="Easing">
            <TextInput value={motion.easing} onChange={(easing) => patch({ motion: { easing } })} />
          </Field>
        </div>
        <Field label="Effect budget" hint="How much movement this site gets in total.">
          <TextArea
            value={motion.effectBudget}
            onChange={(effectBudget) => patch({ motion: { effectBudget } })}
            rows={2}
          />
        </Field>
        <Field label="Reduced motion">
          <TextArea
            value={motion.reducedMotion}
            onChange={(reducedMotion) => patch({ motion: { reducedMotion } })}
            rows={2}
          />
        </Field>
      </Accordion>

      <Accordion label="Imagery" defaultOpen={false}>
        <Field label="Style" hint="What the photography is of, and how it looks.">
          <TextArea
            value={imagery.style}
            onChange={(style) => patch({ imagery: { style } })}
            rows={2}
          />
        </Field>
        <Field label="Treatment">
          <TextInput
            value={imagery.treatment}
            onChange={(treatment) => patch({ imagery: { treatment } })}
          />
        </Field>
        <Field label="Aspect ratios">
          <TextInput
            value={imagery.aspectRatios}
            onChange={(aspectRatios) => patch({ imagery: { aspectRatios } })}
          />
        </Field>
        <Field label="Alt text rule">
          <TextArea
            value={imagery.altTextRule}
            onChange={(altTextRule) => patch({ imagery: { altTextRule } })}
            rows={2}
          />
        </Field>
      </Accordion>

      <Accordion label="Accessibility" defaultOpen={false}>
        <Field label="Minimum contrast">
          <TextInput
            value={a11y.contrastMin}
            onChange={(contrastMin) => patch({ a11y: { contrastMin } })}
          />
        </Field>
        <div className="styleg-grid-2">
          <Field label="Focus ring">
            <TextInput
              value={a11y.focusRing}
              onChange={(focusRing) => patch({ a11y: { focusRing } })}
            />
          </Field>
          <Field label="Tap targets">
            <TextInput
              value={a11y.tapTarget}
              onChange={(tapTarget) => patch({ a11y: { tapTarget } })}
            />
          </Field>
        </div>
      </Accordion>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Export
// ---------------------------------------------------------------------------

const TIER_TOGGLE_ITEMS: Array<{
  value: Tier;
  label: string;
  icon: import('./icons.tsx').IconName;
}> = [
  { value: 'tier1', label: 'Tier 1 · static', icon: 'file' },
  { value: 'tier2', label: 'Tier 2 · Next.js', icon: 'code' },
  { value: 'unknown', label: 'Auto-detect', icon: 'dots' },
];

export interface ExportProps extends SectionProps {
  document: string;
  onCopy: () => void;
  onSave: () => void;
  busy: string | null;
}

export function ExportTab(props: ExportProps) {
  const theme = useTheme();
  const { guide, patch, busy } = props;

  return (
    <div>
      <Field
        label="Token naming"
        hint="Which starter template this project uses. Decides the variable names in the exported token block."
      >
        <ToggleButtons
          value={guide.meta.tier}
          items={TIER_TOGGLE_ITEMS}
          onChange={(tier) => patch({ meta: { tier } })}
        />
      </Field>

      <SectionTitle>Hand it to an AI</SectionTitle>
      <div className="styleg-row" style={{ marginBottom: 10 }}>
        <button
          type="button"
          className="styleg-btn"
          style={{ background: theme.action, color: theme.actionText }}
          onClick={props.onCopy}
          disabled={busy !== null}
        >
          Copy AI prompt
        </button>
        <button
          type="button"
          className="styleg-btn"
          style={{ background: theme.bgTertiary, color: theme.textSecondary }}
          onClick={props.onSave}
          disabled={busy !== null}
        >
          {busy === 'save' ? <span className="styleg-spinner" /> : null}
          Save STYLEGUIDE.md
        </button>
      </div>

      <SectionTitle>The document</SectionTitle>
      <div
        className="styleg-doc"
        style={{
          background: theme.bgSecondary,
          color: theme.textSecondary,
          border: `1px solid ${theme.border}`,
        }}
      >
        {props.document}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Best-effort resolution of a clamp(min, pref, max) to a usable pixel size.
 * Takes the preferred value if available, or the max if only min+max.
 */
function tryResolveClamp(input: string): string {
  const match = input.match(/clamp\(([^,]+),\s*([^,]+),\s*([^)]+)\)/);
  if (!match) return tryResolveCssSize(input);
  return tryResolveCssSize(match[2].trim());
}

/**
 * Try to convert a CSS length to something the specimen can use.
 * Rem units become px equivalent (1rem = 16px), vw becomes a nominal desktop value.
 */
function tryResolveCssSize(input: string): string {
  const trimmed = input.trim();
  const px = parseFloat(trimmed);
  if (!isNaN(px) && trimmed.endsWith('px')) return trimmed;
  if (trimmed.endsWith('rem')) return `${(parseFloat(trimmed) * 16)}px`;
  if (trimmed.endsWith('ch')) return trimmed;
  // For clamp() leftovers, vw, or unrecognised — just use the raw value.
  return px ? `${px}px` : trimmed;
}
