/**
 * Form primitives.
 *
 * Every one of these is a controlled component: it renders the value it is
 * given and reports changes upward. None keep a copy of the guide.
 */
import { useState } from 'react';
import { useTheme } from '../context.ts';
import { contrastRatio, formatRatio, verdict } from '../color.ts';
import { GOOGLE_FONTS } from '../fonts.ts';
import { Icon, type IconName } from './icons.tsx';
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
  label: React.ReactNode;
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

export function Badge({
  children,
  tone = 'neutral',
}: {
  children: React.ReactNode;
  tone?: 'accent' | 'warn' | 'neutral';
}) {
  const theme = useTheme();
  const color =
    tone === 'accent' ? theme.accent : tone === 'warn' ? 'var(--warning, #f59e0b)' : theme.textMuted;
  return (
    <span
      className="styleg-badge"
      style={{ background: theme.bgTertiary, color, border: `1px solid ${theme.border}` }}
    >
      {children}
    </span>
  );
}

/** Shared visual treatment for inputs. */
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
  hero = false,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  hero?: boolean;
}) {
  const theme = useTheme();
  return (
    <textarea
      className={`styleg-textarea${hero ? ' hero' : ''}`}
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
// ToggleButtons — segmented control for 2–4 choices
// ---------------------------------------------------------------------------

export function ToggleButtons<T extends string>({
  value,
  items,
  onChange,
}: {
  value: T;
  items: Array<{ value: T; label: string; icon?: IconName }>;
  onChange: (value: T) => void;
}) {
  const theme = useTheme();
  return (
    <div className="styleg-toggle-group" role="radiogroup">
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            className={`styleg-toggle-btn${active ? ' active' : ''}`}
            style={{
              background: active ? theme.action : theme.bgTertiary,
              color: active ? theme.actionText : theme.textSecondary,
              borderColor: theme.border,
            }}
            role="radio"
            aria-checked={active}
            onClick={() => onChange(item.value)}
          >
            {item.icon ? <Icon name={item.icon} size={14} /> : null}
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// IconPicker — grid of icon cards for visual choices (archetype, etc.)
// ---------------------------------------------------------------------------

export function IconPicker<T extends string>({
  value,
  items,
  onChange,
}: {
  value: T;
  items: Array<{ value: T; label: string; icon: IconName; sub?: string }>;
  onChange: (value: T) => void;
}) {
  const theme = useTheme();
  return (
    <div className="styleg-iconpicker-grid">
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            className={`styleg-iconpicker-card${active ? ' active' : ''}`}
            style={{
              background: active ? theme.bgTertiary : theme.bgSecondary,
              borderColor: active ? theme.accent : theme.border,
              color: active ? theme.textPrimary : theme.textSecondary,
            }}
            onClick={() => onChange(item.value)}
            title={item.label}
          >
            <span className="styleg-iconpicker-icon">
              <Icon name={item.icon} size={20} />
            </span>
            <span className="styleg-iconpicker-label">{item.label}</span>
            {item.sub ? (
              <span className="styleg-iconpicker-sub" style={{ color: theme.textMuted }}>
                {item.sub}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Token strip — compact inline fields for spacing tokens
// ---------------------------------------------------------------------------

export function TokenStrip({
  items,
}: {
  items: Array<{
    label: string;
    value: string;
    onChange: (v: string) => void;
    visual?: React.ReactNode;
  }>;
}) {
  const theme = useTheme();
  return (
    <div className="styleg-token-strip">
      {items.map((item) => (
        <div key={item.label} className="styleg-token-item">
          <span className="styleg-token-label" style={{ color: theme.textMuted }}>
            {item.label}
          </span>
          {item.visual ? (
            <span className="styleg-token-visual">{item.visual}</span>
          ) : null}
          <input
            className="styleg-input mono"
            style={{ ...inputStyle(theme), width: 120 }}
            value={item.value}
            spellCheck={false}
            onChange={(e) => item.onChange(e.target.value)}
          />
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Scale ladder — compact type scale inputs
// ---------------------------------------------------------------------------

export function ScaleLadder({
  steps,
}: {
  steps: Array<{
    label: string;
    value: string;
    onChange: (v: string) => void;
    specimen?: React.ReactNode;
  }>;
}) {
  const theme = useTheme();
  return (
    <div className="styleg-scale-ladder">
      {steps.map((step) => (
        <div key={step.label} className="styleg-scale-step">
          <span className="styleg-scale-label" style={{ color: theme.textMuted }}>
            {step.label}
          </span>
          <input
            className="styleg-input mono"
            style={{ ...inputStyle(theme), width: 160 }}
            value={step.value}
            spellCheck={false}
            onChange={(e) => step.onChange(e.target.value)}
          />
          {step.specimen ? (
            <span className="styleg-scale-specimen">{step.specimen}</span>
          ) : null}
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Accordion — collapsible section
// ---------------------------------------------------------------------------

export function Accordion({
  label,
  defaultOpen = false,
  children,
}: {
  label: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const theme = useTheme();
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="styleg-accordion" style={{ background: theme.bgSecondary }}>
      <button
        type="button"
        className="styleg-accordion-header"
        style={{ color: theme.textPrimary }}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span
          className={`styleg-accordion-caret${open ? ' open' : ''}`}
          style={{ color: theme.textMuted }}
        >
          <Icon name="chevron" size={10} />
        </span>
        {label}
      </button>
      {open ? <div className="styleg-accordion-body">{children}</div> : null}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Colour
// ---------------------------------------------------------------------------

function verdictColor(theme: ReturnType<typeof useTheme>, ratio: number | null): string {
  const result = verdict(ratio);
  if (result === 'pass') return theme.success;
  if (result === 'large-only') return 'var(--warning, #f59e0b)';
  if (result === 'fail') return theme.error;
  return theme.textMuted;
}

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
        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            fontSize: 11,
            color: theme.textMuted,
          }}
        >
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
