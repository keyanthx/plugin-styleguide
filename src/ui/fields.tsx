/**
 * Form primitives.
 *
 * Every one of these is a *controlled* component: it renders the value it is
 * given and reports changes upward. None of them keeps a copy of the guide, so
 * there is only ever one source of truth (the `guide` state in index.tsx) and
 * no way for a field to drift out of sync with the preview.
 *
 * Colours come from the host theme so the form always matches Ship Studio.
 */
import { useState } from 'react';
import { useTheme } from '../context.ts';
import { contrastRatio, formatRatio, verdict } from '../color.ts';
import { GOOGLE_FONTS } from '../fonts.ts';
import type { FontChoice } from '../model.ts';

// ---------------------------------------------------------------------------
// Layout helpers
// ---------------------------------------------------------------------------

export function SectionTitle({ children }: { children: React.ReactNode }) {
  const theme = useTheme();
  return (
    <div className="styleg-section-title" style={{ color: theme.textMuted }}>
      {children}
    </div>
  );
}

export function Note({
  children,
  tone = 'info',
}: {
  children: React.ReactNode;
  tone?: 'info' | 'warn' | 'error';
}) {
  const theme = useTheme();
  const border =
    tone === 'error' ? theme.error : tone === 'warn' ? 'var(--warning, #f59e0b)' : theme.border;
  return (
    <div
      className="styleg-note"
      style={{
        background: theme.bgSecondary,
        color: theme.textSecondary,
        border: `1px solid ${border}`,
      }}
    >
      {children}
    </div>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  const theme = useTheme();
  return (
    <div className="styleg-field">
      <label className="styleg-label" style={{ color: theme.textMuted }}>
        {label}
      </label>
      {children}
      {hint ? (
        <p className="styleg-hint" style={{ color: theme.textMuted }}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** Shared visual treatment for anything the user types into. */
function inputStyle(theme: ReturnType<typeof useTheme>) {
  return {
    background: theme.bgSecondary,
    color: theme.textPrimary,
    border: `1px solid ${theme.border}`,
  };
}

// ---------------------------------------------------------------------------
// Inputs
// ---------------------------------------------------------------------------

export function TextInput({
  value,
  onChange,
  placeholder,
  mono,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  mono?: boolean;
}) {
  const theme = useTheme();
  return (
    <input
      className={`styleg-input${mono ? ' mono' : ''}`}
      style={inputStyle(theme)}
      value={value}
      placeholder={placeholder}
      spellCheck={false}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

export function TextArea({
  value,
  onChange,
  placeholder,
  rows = 3,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  const theme = useTheme();
  return (
    <textarea
      className="styleg-textarea"
      style={inputStyle(theme)}
      value={value}
      rows={rows}
      placeholder={placeholder}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

export function NumberInput({
  value,
  onChange,
  min = 1,
  max = 40,
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
}) {
  const theme = useTheme();
  return (
    <input
      type="number"
      className="styleg-input"
      style={inputStyle(theme)}
      value={value}
      min={min}
      max={max}
      onChange={(event) => {
        const next = Number(event.target.value);
        if (Number.isFinite(next)) onChange(next);
      }}
    />
  );
}

export function Select<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (value: T) => void;
}) {
  const theme = useTheme();
  return (
    <select
      className="styleg-select"
      style={inputStyle(theme)}
      value={value}
      onChange={(event) => onChange(event.target.value as T)}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

// ---------------------------------------------------------------------------
// Colour
// ---------------------------------------------------------------------------

/** Green / amber / red for a contrast verdict, using the host theme's colours. */
function verdictColor(theme: ReturnType<typeof useTheme>, ratio: number | null): string {
  const result = verdict(ratio);
  if (result === 'pass') return theme.success;
  if (result === 'large-only') return 'var(--warning, #f59e0b)';
  if (result === 'fail') return theme.error;
  return theme.textMuted;
}

/**
 * A colour with its hex, a native picker, and — when a partner colour is given
 * — the WCAG contrast ratio between them.
 *
 * The ratio is the point: it's the difference between choosing a colour and
 * choosing a colour that works.
 */
export function ColorField({
  label,
  value,
  onChange,
  against,
  againstLabel,
  hint,
  advisory,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  against?: string;
  againstLabel?: string;
  hint?: string;
  /** Show the number without judging it — see the Ratio note in preview.tsx. */
  advisory?: boolean;
}) {
  const theme = useTheme();
  const ratio = against ? contrastRatio(value, against) : null;
  const isHex = /^#?[0-9a-f]{3}([0-9a-f]{3})?$/i.test(value.trim());

  return (
    <Field label={label} hint={hint}>
      <div className="styleg-color-row">
        <input
          type="color"
          className="styleg-swatch-input"
          // A native colour input only accepts #rrggbb; fall back to black for
          // anything else (a var() or oklch() picked up by a project scan) so
          // the control still renders instead of throwing.
          value={isHex ? normaliseHex(value) : '#000000'}
          onChange={(event) => onChange(event.target.value)}
          title={`Pick ${label.toLowerCase()}`}
        />
        <input
          className="styleg-input mono"
          style={inputStyle(theme)}
          value={value}
          spellCheck={false}
          onChange={(event) => onChange(event.target.value)}
        />
        {against ? (
          <span
            className="styleg-contrast"
            style={{ color: advisory ? theme.textMuted : verdictColor(theme, ratio) }}
            title={`Contrast against ${againstLabel ?? 'the paired colour'}`}
          >
            {formatRatio(ratio)}
          </span>
        ) : null}
      </div>
    </Field>
  );
}

/** `#abc` → `#aabbcc`, and add a missing hash. Native pickers need the long form. */
function normaliseHex(input: string): string {
  const hex = input.trim().replace(/^#/, '');
  if (hex.length === 3) {
    return `#${hex[0]}${hex[0]}${hex[1]}${hex[1]}${hex[2]}${hex[2]}`;
  }
  return `#${hex}`;
}

// ---------------------------------------------------------------------------
// Chip lists
// ---------------------------------------------------------------------------

/**
 * An editable list of short strings — banned words, CTA examples, the Never
 * rules.
 *
 * The draft text lives in local state on purpose: it is genuinely transient
 * (nothing outside this component cares about a half-typed rule) and keeping it
 * out of the guide avoids a re-render of the whole preview on every keystroke.
 */
export function ChipList({
  label,
  values,
  onChange,
  placeholder,
  hint,
}: {
  label: string;
  values: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  hint?: string;
}) {
  const theme = useTheme();
  const [draft, setDraft] = useState('');

  const add = () => {
    const text = draft.trim();
    if (!text) return;
    if (!values.includes(text)) onChange([...values, text]);
    setDraft('');
  };

  return (
    <Field label={label} hint={hint}>
      {values.length ? (
        <div className="styleg-chips">
          {values.map((item, index) => (
            <span
              key={`${item}-${index}`}
              className="styleg-chip"
              style={{ background: theme.bgTertiary, color: theme.textSecondary }}
            >
              <span>{item}</span>
              <button
                type="button"
                title="Remove"
                onClick={() => onChange(values.filter((_, i) => i !== index))}
              >
                ✕
              </button>
            </span>
          ))}
        </div>
      ) : null}
      <div className="styleg-row">
        <input
          className="styleg-input"
          style={inputStyle(theme)}
          value={draft}
          placeholder={placeholder ?? 'Add one and press Enter'}
          spellCheck={false}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              add();
            }
          }}
        />
        <button
          type="button"
          className="styleg-btn"
          style={{ background: theme.bgTertiary, color: theme.textSecondary }}
          onClick={add}
          disabled={!draft.trim()}
        >
          Add
        </button>
      </div>
    </Field>
  );
}

// ---------------------------------------------------------------------------
// Fonts
// ---------------------------------------------------------------------------

const WEIGHT_OPTIONS = [300, 400, 500, 600, 700, 800, 900];

/**
 * Pick a family, say whether it comes from Google Fonts, and choose weights.
 *
 * The family is a free-text input backed by a `<datalist>` rather than a
 * `<select>`: the curated list is a strong suggestion, but a site using a
 * self-hosted or system face still has to be describable.
 */
export function FontPicker({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: FontChoice;
  onChange: (next: FontChoice) => void;
  hint?: string;
}) {
  const theme = useTheme();
  const listId = `styleg-fonts-${label.replace(/\s+/g, '-').toLowerCase()}`;

  const toggleWeight = (weight: number) => {
    const next = value.weights.includes(weight)
      ? value.weights.filter((item) => item !== weight)
      : [...value.weights, weight].sort((a, b) => a - b);
    // Never end up with zero weights — that would produce a broken font URL.
    onChange({ ...value, weights: next.length ? next : [400] });
  };

  return (
    <Field label={label} hint={hint}>
      <div className="styleg-row">
        <input
          className="styleg-input"
          style={inputStyle(theme)}
          list={listId}
          value={value.family}
          spellCheck={false}
          placeholder="Family name"
          onChange={(event) => {
            const family = event.target.value;
            const known = GOOGLE_FONTS.find(
              (entry) => entry.family.toLowerCase() === family.trim().toLowerCase()
            );
            // Picking a known family fills in its sensible fallback and weights.
            onChange(
              known
                ? { family: known.family, google: true, weights: known.weights, fallback: known.fallback }
                : { ...value, family }
            );
          }}
        />
        <datalist id={listId}>
          {GOOGLE_FONTS.map((entry) => (
            <option key={entry.family} value={entry.family} />
          ))}
        </datalist>
        <input
          className="styleg-input mono"
          style={{ ...inputStyle(theme), maxWidth: 120 }}
          value={value.fallback}
          spellCheck={false}
          title="Fallback stack"
          onChange={(event) => onChange({ ...value, fallback: event.target.value })}
        />
      </div>

      <div className="styleg-row" style={{ marginTop: 6, alignItems: 'center', flexWrap: 'wrap' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: theme.textMuted }}>
          <input
            type="checkbox"
            checked={value.google}
            onChange={(event) => onChange({ ...value, google: event.target.checked })}
          />
          Google Fonts
        </label>
        {value.google
          ? WEIGHT_OPTIONS.map((weight) => {
              const on = value.weights.includes(weight);
              return (
                <button
                  key={weight}
                  type="button"
                  className="styleg-btn"
                  style={{
                    padding: '3px 7px',
                    fontSize: 11,
                    background: on ? theme.action : theme.bgTertiary,
                    color: on ? theme.actionText : theme.textMuted,
                  }}
                  onClick={() => toggleWeight(weight)}
                  title={`${on ? 'Remove' : 'Load'} weight ${weight}`}
                >
                  {weight}
                </button>
              );
            })
          : null}
      </div>
    </Field>
  );
}
