/**
 * The form itself, one component per tab.
 *
 * These are deliberately dumb: they receive the current guide and a `patch`
 * function, and never own any part of it. All state lives in `index.tsx`, which
 * is what keeps the preview and the exported document in lockstep with what the
 * fields show.
 */
import { useTheme } from '../context.ts';
import {
  ChipList,
  ColorField,
  Field,
  FontPicker,
  Note,
  NumberInput,
  SectionTitle,
  Select,
  TextArea,
  TextInput,
} from './fields.tsx';
import { STYLE_PRESETS } from '../presets.ts';
import type { Archetype, DeepPartial, HeadingCase, StyleGuide, Tier } from '../model.ts';

export type TabId =
  | 'start'
  | 'brand'
  | 'colour'
  | 'type'
  | 'layout'
  | 'components'
  | 'voice'
  | 'rules'
  | 'export';

export const TABS: Array<{ id: TabId; label: string }> = [
  { id: 'start', label: 'Start' },
  { id: 'brand', label: 'Brand' },
  { id: 'colour', label: 'Colour' },
  { id: 'type', label: 'Type' },
  { id: 'layout', label: 'Layout' },
  { id: 'components', label: 'Components' },
  { id: 'voice', label: 'Voice' },
  { id: 'rules', label: 'Rules' },
  { id: 'export', label: 'Export' },
];

/** Every tab receives these. */
export interface TabProps {
  guide: StyleGuide;
  patch: (value: DeepPartial<StyleGuide>) => void;
}

// ---------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------

export interface StartProps extends TabProps {
  onScan: () => void;
  onPreset: (presetId: string) => void;
  onArchetypeDefaults: () => void;
  onDraftWithClaude: () => void;
  onAskAgent: () => void;
  onImportDraft: () => void;
  onReset: () => void;
  description: string;
  onDescriptionChange: (value: string) => void;
  busy: string | null;
  scanReport: { found: string[]; missing: string[] } | null;
}

export function StartTab(props: StartProps) {
  const theme = useTheme();
  const { busy } = props;

  const card = {
    background: theme.bgSecondary,
    color: theme.textPrimary,
    border: `1px solid ${theme.border}`,
  };

  return (
    <div>
      <Note>
        Four ways in. They stack — scan the project first, then let AI fill the gaps, then adjust
        anything by hand. Nothing here is final; every value stays editable.
      </Note>

      <SectionTitle>1 · Read what's already there</SectionTitle>
      <button
        type="button"
        className="styleg-card"
        style={card}
        onClick={props.onScan}
        disabled={busy !== null}
      >
        <strong>{busy === 'scan' ? 'Scanning…' : 'Scan this project'}</strong>
        <span style={{ color: theme.textMuted }}>
          Reads the stylesheet, SITE.md and package.json, and fills the form with the tokens the site
          actually uses.
        </span>
      </button>

      {props.scanReport ? (
        <div style={{ marginTop: 8, fontSize: 11, color: theme.textMuted, lineHeight: 1.6 }}>
          {props.scanReport.found.map((item) => (
            <div key={item}>✓ {item}</div>
          ))}
          {props.scanReport.missing.map((item) => (
            <div key={item}>· {item}</div>
          ))}
        </div>
      ) : null}

      <SectionTitle>2 · Let AI draft the rest</SectionTitle>
      <Field
        label="Describe this site in a sentence or two"
        hint="Who it's for, what it does, and how it should feel. The more specific, the less generic the draft."
      >
        <TextArea
          value={props.description}
          onChange={props.onDescriptionChange}
          rows={3}
          placeholder="A four-person architecture practice in Munich. Restrained, image-led, aimed at private clients planning a renovation."
        />
      </Field>

      <div className="styleg-row" style={{ marginBottom: 8 }}>
        <button
          type="button"
          className="styleg-btn"
          style={{ background: theme.action, color: theme.actionText }}
          onClick={props.onDraftWithClaude}
          disabled={busy !== null}
        >
          {busy === 'draft' ? <span className="styleg-spinner" /> : null}
          {busy === 'draft' ? 'Claude is drafting…' : 'Draft with Claude'}
        </button>
        <button
          type="button"
          className="styleg-btn"
          style={{ background: theme.bgTertiary, color: theme.textSecondary }}
          onClick={props.onAskAgent}
          disabled={busy !== null}
        >
          Ask the agent instead
        </button>
        <button
          type="button"
          className="styleg-btn"
          style={{ background: theme.bgTertiary, color: theme.textSecondary }}
          onClick={props.onImportDraft}
          disabled={busy !== null}
        >
          Import draft
        </button>
      </div>
      <p className="styleg-hint" style={{ color: theme.textMuted, marginBottom: 4 }}>
        <strong>Draft with Claude</strong> runs the <code>claude</code> CLI on your machine and uses
        your normal Claude usage — it can take up to a minute. <strong>Ask the agent instead</strong>{' '}
        writes the same brief to <code>.shipstudio/styleguide/brief.md</code> and hands it to the
        terminal; press <strong>Import draft</strong> once the agent has written its answer.
      </p>

      <SectionTitle>3 · Or start from a direction</SectionTitle>
      <div className="styleg-cards">
        {STYLE_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className="styleg-card"
            style={card}
            onClick={() => props.onPreset(preset.id)}
            disabled={busy !== null}
          >
            <strong>{preset.label}</strong>
            <span style={{ color: theme.textMuted }}>{preset.blurb}</span>
          </button>
        ))}
      </div>

      <SectionTitle>4 · Apply archetype conventions</SectionTitle>
      <p className="styleg-hint" style={{ color: theme.textMuted, marginTop: 0, marginBottom: 8 }}>
        Fills the section architecture, grid habits, imagery and motion budget for a{' '}
        <strong>{props.guide.brand.archetype}</strong> site. Change the archetype on the Brand tab
        first if that's not right.
      </p>
      <button
        type="button"
        className="styleg-btn"
        style={{ background: theme.bgTertiary, color: theme.textSecondary }}
        onClick={props.onArchetypeDefaults}
        disabled={busy !== null}
      >
        Apply {props.guide.brand.archetype} conventions
      </button>

      <SectionTitle>Start over</SectionTitle>
      <button
        type="button"
        className="styleg-btn"
        style={{ background: theme.bgTertiary, color: theme.error }}
        onClick={props.onReset}
        disabled={busy !== null}
      >
        Reset to a blank guide
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Brand
// ---------------------------------------------------------------------------

const ARCHETYPE_OPTIONS: Array<{ value: Archetype; label: string }> = [
  { value: 'marketing', label: 'Marketing — convert visitors' },
  { value: 'architecture', label: 'Architecture / portfolio — let the work speak' },
  { value: 'agency', label: 'Agency / studio — the site is the portfolio piece' },
  { value: 'culture', label: 'Culture — museums, theatres, festivals' },
  { value: 'other', label: 'Other' },
];

export function BrandTab({ guide, patch }: TabProps) {
  const setAdjective = (index: number, value: string) => {
    const adjectives = [...guide.brand.adjectives];
    adjectives[index] = value;
    patch({ brand: { adjectives } });
  };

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
        label="Three adjectives"
        hint="Every visual decision has to be defensible against these. Plain words a person would use — not marketing language."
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
        <Select
          value={guide.brand.archetype}
          options={ARCHETYPE_OPTIONS}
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

      <Field
        label="The one memorable move"
        hint="A single distinctive choice, executed precisely, beats five timid ones. Everything else on the page stays quieter than this."
      >
        <TextArea
          value={guide.brand.memorableMove}
          onChange={(memorableMove) => patch({ brand: { memorableMove } })}
          rows={2}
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
        />
      </Field>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Colour
// ---------------------------------------------------------------------------

export function ColourTab({ guide, patch }: TabProps) {
  const { color } = guide;
  const set = (key: keyof StyleGuide['color'], value: string) =>
    patch({ color: { [key]: value } as DeepPartial<StyleGuide>['color'] });

  return (
    <div>
      <Note>
        60 / 30 / 10: the background dominates, secondary surfaces break up the page, and the accent
        appears only on CTAs, links and highlights. The number beside each pair is its contrast
        ratio — 4.5:1 is the minimum for body text.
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
      <ColorField
        label="Border"
        value={color.border}
        onChange={(v) => set('border', v)}
        against={color.bg}
        againstLabel="the background"
        advisory
        hint="A decorative hairline can sit well below 3:1. Only a border that outlines an input has to reach it."
      />
      <ColorField
        label="Muted"
        value={color.muted}
        onChange={(v) => set('muted', v)}
        against={color.bg}
        againstLabel="the background"
        hint="Captions and metadata. Still has to be readable."
      />

      <ChipList
        label="Usage rules"
        values={color.usage}
        onChange={(usage) => patch({ color: { usage } })}
        placeholder="Accent never fills a full section"
        hint="Where each colour may and may not be used. This is what stops an AI painting a hero in the accent."
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Type
// ---------------------------------------------------------------------------

const CASE_OPTIONS: Array<{ value: HeadingCase; label: string }> = [
  { value: 'sentence', label: 'Sentence case — "Our new studio"' },
  { value: 'title', label: 'Title Case — "Our New Studio"' },
];

export function TypeTab({ guide, patch }: TabProps) {
  const { type } = guide;
  const setScale = (key: keyof StyleGuide['type']['scale'], value: string) =>
    patch({ type: { scale: { [key]: value } } as DeepPartial<StyleGuide>['type'] });

  return (
    <div>
      <FontPicker
        label="Display / headings"
        value={type.display}
        onChange={(display) => patch({ type: { display } })}
        hint="Start typing to search the curated Google Fonts list, or type any family name for a self-hosted face."
      />
      <FontPicker
        label="Body"
        value={type.body}
        onChange={(body) => patch({ type: { body } })}
        hint="Should contrast with the display face rather than being a near-twin of it."
      />

      <SectionTitle>Scale</SectionTitle>
      <Note>
        <code>clamp(min, preferred, max)</code> grows the size with the viewport — one value covers
        mobile and desktop, so there are no breakpoint overrides to keep in sync.
      </Note>
      <Field label="--text-xl · h1">
        <TextInput value={type.scale.xl} onChange={(v) => setScale('xl', v)} mono />
      </Field>
      <Field label="--text-lg · h2">
        <TextInput value={type.scale.lg} onChange={(v) => setScale('lg', v)} mono />
      </Field>
      <Field label="--text-md · h3 and lead paragraphs">
        <TextInput value={type.scale.md} onChange={(v) => setScale('md', v)} mono />
      </Field>
      <div className="styleg-grid-2">
        <Field label="--text-base · body">
          <TextInput value={type.scale.base} onChange={(v) => setScale('base', v)} mono />
        </Field>
        <Field label="--text-small · captions">
          <TextInput value={type.scale.small} onChange={(v) => setScale('small', v)} mono />
        </Field>
      </div>

      <SectionTitle>Rules</SectionTitle>
      <Field label="Heading case">
        <Select
          value={type.headingCase}
          options={CASE_OPTIONS}
          onChange={(headingCase) => patch({ type: { headingCase } })}
        />
      </Field>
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

// ---------------------------------------------------------------------------
// Layout
// ---------------------------------------------------------------------------

export function LayoutTab({ guide, patch }: TabProps) {
  const { layout } = guide;
  const set = (key: keyof StyleGuide['layout'], value: string) =>
    patch({ layout: { [key]: value } as DeepPartial<StyleGuide>['layout'] });

  return (
    <div>
      <div className="styleg-grid-2">
        <Field label="Content max width">
          <TextInput value={layout.maxWidth} onChange={(v) => set('maxWidth', v)} mono />
        </Field>
        <Field label="Corner radius">
          <TextInput value={layout.radius} onChange={(v) => set('radius', v)} mono />
        </Field>
        <Field label="Section rhythm">
          <TextInput value={layout.sectionSpace} onChange={(v) => set('sectionSpace', v)} mono />
        </Field>
        <Field label="Horizontal gutter">
          <TextInput value={layout.gutter} onChange={(v) => set('gutter', v)} mono />
        </Field>
      </div>

      <Field
        label="Grid and rhythm"
        hint="How the page is built and where it's allowed to break its own grid. One idea per line."
      >
        <TextArea value={layout.gridNotes} onChange={(v) => set('gridNotes', v)} rows={4} />
      </Field>

      <Field
        label="Section architecture"
        hint="What a page is made of, in order. One line per rule — this is the single most useful thing you can tell an AI about a page."
      >
        <TextArea
          value={layout.sectionArchitecture}
          onChange={(v) => set('sectionArchitecture', v)}
          rows={8}
          placeholder="Homepage, in order: hero → proof → problem → solution → how it works → testimonials → FAQ → final CTA."
        />
      </Field>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Components
// ---------------------------------------------------------------------------

export function ComponentsTab({ guide, patch }: TabProps) {
  const { components } = guide;
  const setButtons = (value: DeepPartial<StyleGuide['components']['buttons']>) =>
    patch({ components: { buttons: value } });
  const set = (key: keyof StyleGuide['components'], value: string) =>
    patch({ components: { [key]: value } as DeepPartial<StyleGuide>['components'] });

  return (
    <div>
      <SectionTitle>Buttons</SectionTitle>
      <ChipList
        label="Variants"
        values={components.buttons.variants}
        onChange={(variants) => setButtons({ variants })}
        placeholder="primary"
        hint="In order of prominence — the first is the filled one. The preview updates as you add them."
      />
      <ChipList
        label="Sizes"
        values={components.buttons.sizes}
        onChange={(sizes) => setButtons({ sizes })}
        placeholder="large"
      />
      <Field label="Button radius">
        <TextInput
          value={components.buttons.radius}
          onChange={(radius) => setButtons({ radius })}
          mono
        />
      </Field>
      <Field label="States" hint="Hover, focus and disabled — describe them once, precisely.">
        <TextArea
          value={components.buttons.states}
          onChange={(states) => setButtons({ states })}
          rows={3}
        />
      </Field>

      <SectionTitle>Everything else</SectionTitle>
      <Field label="Links">
        <TextArea value={components.links} onChange={(v) => set('links', v)} rows={2} />
      </Field>
      <Field label="Forms">
        <TextArea value={components.forms} onChange={(v) => set('forms', v)} rows={3} />
      </Field>
      <Field label="Cards">
        <TextArea value={components.cards} onChange={(v) => set('cards', v)} rows={2} />
      </Field>
      <Field label="Navigation">
        <TextArea value={components.nav} onChange={(v) => set('nav', v)} rows={2} />
      </Field>
      <Field label="Footer">
        <TextArea value={components.footer} onChange={(v) => set('footer', v)} rows={2} />
      </Field>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Voice
// ---------------------------------------------------------------------------

export function VoiceTab({ guide, patch }: TabProps) {
  const { voice } = guide;

  return (
    <div>
      <Note>
        Tokens alone still produce generic sites. This tab is what stops an AI writing in default
        SaaS enthusiasm.
      </Note>

      <Field label="Tone" hint="How this site sounds. One or two sentences.">
        <TextArea
          value={voice.tone}
          onChange={(tone) => patch({ voice: { tone } })}
          rows={3}
          placeholder="Plain and specific. Short sentences. Explains rather than sells, and never uses an exclamation mark."
        />
      </Field>

      <Field
        label="Headline maximum words"
        hint="A hard cap. Without one, headlines drift to fourteen words."
      >
        <NumberInput
          value={voice.headlineMaxWords}
          onChange={(headlineMaxWords) => patch({ voice: { headlineMaxWords } })}
        />
      </Field>

      <ChipList
        label="Call-to-action examples"
        values={voice.ctaExamples}
        onChange={(ctaExamples) => patch({ voice: { ctaExamples } })}
        placeholder="See the projects"
        hint="Real button labels in this site's register. An AI copies the register far more reliably than it follows a description of it."
      />

      <ChipList
        label="Banned words"
        values={voice.bannedWords}
        onChange={(bannedWords) => patch({ voice: { bannedWords } })}
        placeholder="seamless"
        hint="Never to appear, in any form. The defaults are the usual marketing-fluff offenders."
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Rules
// ---------------------------------------------------------------------------

export function RulesTab({ guide, patch }: TabProps) {
  const { motion, imagery, a11y, rules } = guide;

  return (
    <div>
      <SectionTitle>Motion</SectionTitle>
      <div className="styleg-grid-2">
        <Field label="Duration">
          <TextInput value={motion.duration} onChange={(duration) => patch({ motion: { duration } })} />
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

      <SectionTitle>Imagery</SectionTitle>
      <Field label="Style" hint="What the photography is of, and how it looks.">
        <TextArea value={imagery.style} onChange={(style) => patch({ imagery: { style } })} rows={2} />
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

      <SectionTitle>Accessibility</SectionTitle>
      <Field label="Minimum contrast">
        <TextInput
          value={a11y.contrastMin}
          onChange={(contrastMin) => patch({ a11y: { contrastMin } })}
        />
      </Field>
      <div className="styleg-grid-2">
        <Field label="Focus ring">
          <TextInput value={a11y.focusRing} onChange={(focusRing) => patch({ a11y: { focusRing } })} />
        </Field>
        <Field label="Tap targets">
          <TextInput value={a11y.tapTarget} onChange={(tapTarget) => patch({ a11y: { tapTarget } })} />
        </Field>
      </div>

      <SectionTitle>Always / Never</SectionTitle>
      <Note>
        The highest-leverage part of the whole document. The defaults are the anti-generic rules from
        the design-direction skill — remove any that don't apply, and add the ones specific to this
        site.
      </Note>
      <ChipList
        label="Always"
        values={rules.always}
        onChange={(always) => patch({ rules: { always } })}
        placeholder="Always check the layout at 375px first"
      />
      <ChipList
        label="Never"
        values={rules.never}
        onChange={(never) => patch({ rules: { never } })}
        placeholder="Never use a drop shadow"
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Export
// ---------------------------------------------------------------------------

const TIER_OPTIONS: Array<{ value: Tier; label: string }> = [
  { value: 'tier1', label: 'Tier 1 — static (--color-bg, --text-xl, …)' },
  { value: 'tier2', label: 'Tier 2 — Next.js + Tailwind (--background, @theme)' },
  { value: 'unknown', label: 'Not sure — use Tier 1 names' },
];

export interface ExportProps extends TabProps {
  document: string;
  onCopy: () => void;
  onSave: () => void;
  onAddPointer: (file: string) => void;
  pointerLine: string;
  busy: string | null;
}

export function ExportTab(props: ExportProps) {
  const theme = useTheme();
  const { guide, patch, busy } = props;

  return (
    <div>
      <Field
        label="Token naming"
        hint="Which starter template this project uses. It decides the variable names in the exported token block — getting it wrong produces CSS that doesn't match the stylesheet."
      >
        <Select
          value={guide.meta.tier}
          options={TIER_OPTIONS}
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

      <SectionTitle>Make sure the agent reads it</SectionTitle>
      <p className="styleg-hint" style={{ color: theme.textMuted, marginTop: 0, marginBottom: 8 }}>
        A file in the repo does nothing unless something points at it. This appends one line —{' '}
        <em>{props.pointerLine}</em> — to the instructions file your agent already reads. It's added
        once; pressing it twice changes nothing.
      </p>
      <div className="styleg-row" style={{ marginBottom: 4 }}>
        <button
          type="button"
          className="styleg-btn"
          style={{ background: theme.bgTertiary, color: theme.textSecondary }}
          onClick={() => props.onAddPointer('CLAUDE.md')}
          disabled={busy !== null}
        >
          Add to CLAUDE.md
        </button>
        <button
          type="button"
          className="styleg-btn"
          style={{ background: theme.bgTertiary, color: theme.textSecondary }}
          onClick={() => props.onAddPointer('AGENTS.md')}
          disabled={busy !== null}
        >
          Add to AGENTS.md
        </button>
      </div>

      <SectionTitle>The document</SectionTitle>
      <div
        className="styleg-doc"
        style={{ background: theme.bgSecondary, color: theme.textSecondary, border: `1px solid ${theme.border}` }}
      >
        {props.document}
      </div>
    </div>
  );
}
