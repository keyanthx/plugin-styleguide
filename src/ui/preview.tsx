/**
 * Live preview — renders the site from the guide with inline styles.
 *
 * Palette uses a proportional hearth (sizes convey the 60/30/10 share).
 * Contrast rows are ordered by severity — fails first, passes recede.
 * Rhythm is a compact chip, not a full diagram.
 */
import { useEffect, useState } from 'react';
import { useTheme } from '../context.ts';
import { contrastRatio, formatRatio, readableOn, verdict } from '../color.ts';
import { fontIsAvailable, fontStack, googleFontsUrl, loadPreviewFonts } from '../fonts.ts';
import type { StyleGuide } from '../model.ts';

const HEADLINE = 'A quiet building, precisely made';
const BODY =
  'Body copy sits at the base size with the line height from the guide. It should stay comfortable to read at this measure — if it does not, the scale or the line length needs another look.';

export function Preview({ guide }: { guide: StyleGuide }) {
  const theme = useTheme();
  const { color, type, layout, components } = guide;

  const displayStack = fontStack(type.display.family, type.display.fallback);
  const bodyStack = fontStack(type.body.family, type.body.fallback);

  const fontUrl = googleFontsUrl(
    [type.display, type.body]
      .filter((font) => font.google && font.family.trim())
      .map((font) => ({ family: font.family, weights: font.weights }))
  );

  useEffect(() => {
    if (!fontUrl) return;
    loadPreviewFonts(
      [type.display, type.body]
        .filter((font) => font.google && font.family.trim())
        .map((font) => ({ family: font.family, weights: font.weights }))
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fontUrl]);

  const [fontsMissing, setFontsMissing] = useState(false);
  useEffect(() => {
    let cancelled = false;
    if (!fontUrl) {
      setFontsMissing(false);
      return;
    }
    const families = [type.display, type.body]
      .filter((font) => font.google)
      .map((font) => font.family);
    const timer = setTimeout(async () => {
      const results = await Promise.all(families.map((family) => fontIsAvailable(family)));
      if (!cancelled) setFontsMissing(results.some((available) => !available));
    }, 900);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fontUrl]);

  return (
    <div>
      {fontsMissing ? (
        <div
          className="styleg-preview-warning"
          style={{
            background: theme.bgTertiary,
            color: theme.textMuted,
            border: `1px solid ${theme.border}`,
          }}
        >
          Font preview unavailable — this webview could not reach fonts.googleapis.com. The families
          are still recorded correctly and will appear in the exported guide.
        </div>
      ) : null}

      {/* ---- specimen ---- */}
      <div className="styleg-preview" style={{ border: `1px solid ${theme.border}` }}>
        <div
          className="styleg-preview-block styleg-specimen"
          style={{ background: color.bg, color: color.text, fontFamily: bodyStack }}
        >
          <div className="meta">h1 · --text-xl</div>
          <h1
            style={{
              fontFamily: displayStack,
              fontSize: type.scale.xl,
              lineHeight: type.displayLineHeight,
              fontWeight: type.display.weights.includes(700) ? 700 : type.display.weights[0] ?? 400,
              letterSpacing: '-0.01em',
            }}
          >
            {applyCase(HEADLINE, guide)}
          </h1>

          <div className="meta" style={{ marginTop: 14 }}>
            h2 · --text-lg
          </div>
          <h2
            style={{
              fontFamily: displayStack,
              fontSize: type.scale.lg,
              lineHeight: type.displayLineHeight,
            }}
          >
            {applyCase('Selected work', guide)}
          </h2>

          <div className="meta" style={{ marginTop: 14 }}>
            h3 · --text-md
          </div>
          <h3 style={{ fontFamily: displayStack, fontSize: type.scale.md, lineHeight: 1.3 }}>
            {applyCase('How we work', guide)}
          </h3>

          <div className="meta" style={{ marginTop: 14 }}>
            body · --text-base
          </div>
          <p
            style={{
              fontSize: type.scale.base,
              lineHeight: type.bodyLineHeight,
              maxWidth: type.maxLineLength,
            }}
          >
            {BODY}{' '}
            <a
              href="#"
              style={{ color: color.accent }}
              onClick={(event) => event.preventDefault()}
            >
              An inline link
            </a>{' '}
            sits in the accent colour.
          </p>

          <p style={{ fontSize: type.scale.small, color: color.muted, marginBottom: 16 }}>
            Small text and metadata use the muted colour.
          </p>

          {/* buttons */}
          <div className="styleg-sample-row" style={{ marginBottom: 14 }}>
            {components.buttons.variants.slice(0, 4).map((variant, index) => (
              <SampleButton key={variant} guide={guide} variant={variant} rank={index} />
            ))}
            <SampleButton guide={guide} variant="disabled" rank={0} disabled />
          </div>

          <div className="styleg-sample-row" style={{ marginBottom: 16 }}>
            {components.buttons.sizes.slice(0, 3).map((size, index) => (
              <SampleButton
                key={size}
                guide={guide}
                variant={size}
                rank={0}
                scale={[0.85, 1, 1.18][index] ?? 1}
              />
            ))}
          </div>

          {/* card */}
          <div
            style={{
              background: color.secondary,
              color: color.secondaryText,
              borderRadius: layout.radius,
              padding: 14,
              marginBottom: 14,
            }}
          >
            <strong style={{ fontFamily: displayStack, display: 'block', marginBottom: 4 }}>
              {applyCase('A card on the secondary surface', guide)}
            </strong>
            <span style={{ fontSize: type.scale.small, lineHeight: type.bodyLineHeight }}>
              Cards, alternate sections and pull-quotes live on the 30% colour.
            </span>
          </div>

          {/* form field */}
          <label style={{ fontSize: type.scale.small, display: 'block', marginBottom: 4 }}>
            Email address
          </label>
          <input
            readOnly
            value="you@example.com"
            style={{
              width: '100%',
              boxSizing: 'border-box',
              padding: '8px 10px',
              borderRadius: layout.radius,
              border: `1px solid ${color.border}`,
              background: color.bg,
              color: color.text,
              fontFamily: bodyStack,
              fontSize: type.scale.base,
            }}
          />
        </div>
      </div>

      {/* ---- proportional hearth ---- */}
      <SectionLabel>Palette</SectionLabel>
      <div className="styleg-hearth" style={{ borderColor: theme.border }}>
        {/* 60% dominant */}
        <div
          className="styleg-hearth-row"
          style={{
            background: color.bg,
            color: color.text,
            fontFamily: bodyStack,
            minHeight: 64,
          }}
        >
          <span className="styleg-hearth-role" style={{ opacity: 0.7 }}>
            Background
          </span>
          <span style={{ flex: 1 }} />
          <span className="styleg-hearth-share">60%</span>
          <code className="styleg-hearth-hex">{color.bg}</code>
        </div>

        {/* 30% secondary */}
        <div
          className="styleg-hearth-row"
          style={{
            background: color.secondary,
            color: color.secondaryText,
            fontFamily: bodyStack,
            minHeight: 48,
          }}
        >
          <span className="styleg-hearth-role" style={{ opacity: 0.7 }}>
            Secondary
          </span>
          <span style={{ flex: 1 }} />
          <span className="styleg-hearth-share">30%</span>
          <code className="styleg-hearth-hex">{color.secondary}</code>
        </div>

        {/* 10% accent row */}
        <div
          className="styleg-hearth-row"
          style={{
            background: color.accent,
            color: color.accentContrast,
            fontFamily: bodyStack,
            minHeight: 36,
          }}
        >
          <span className="styleg-hearth-role">Accent</span>
          <span style={{ flex: 1 }} />
          <span className="styleg-hearth-share">10%</span>
          <code className="styleg-hearth-hex">{color.accent}</code>
        </div>

        {/* supporting chips */}
        <div className="styleg-hearth-support" style={{ background: theme.bgTertiary }}>
          <div
            className="styleg-hearth-chip"
            style={{
              color: readableOn(color.border),
              background: color.border,
            }}
          >
            <span className="styleg-hearth-chip-label">Border</span>
            <span className="styleg-hearth-chip-value">{color.border}</span>
          </div>
          <div
            className="styleg-hearth-chip"
            style={{
              color: readableOn(color.muted),
              background: color.muted,
            }}
          >
            <span className="styleg-hearth-chip-label">Muted</span>
            <span className="styleg-hearth-chip-value">{color.muted}</span>
          </div>
          <div
            className="styleg-hearth-chip"
            style={{
              color: readableOn(color.accentContrast),
              background: color.accentContrast,
            }}
          >
            <span className="styleg-hearth-chip-label">On-accent</span>
            <span className="styleg-hearth-chip-value">{color.accentContrast}</span>
          </div>
        </div>
      </div>

      {/* ---- contrast ---- */}
      <SectionLabel>Contrast</SectionLabel>
      <div className="styleg-ratio-list">
        {sortRatios(
          [
            {
              label: 'text on bg',
              foreground: color.text,
              background: color.bg,
              needs: 4.5,
              advisory: false,
            },
            {
              label: 'secondary-text on secondary',
              foreground: color.secondaryText,
              background: color.secondary,
              needs: 4.5,
              advisory: false,
            },
            {
              label: 'accent-contrast on accent',
              foreground: color.accentContrast,
              background: color.accent,
              needs: 4.5,
              advisory: false,
            },
            {
              label: 'accent on bg',
              foreground: color.accent,
              background: color.bg,
              needs: 4.5,
              advisory: false,
            },
            {
              label: 'muted on bg',
              foreground: color.muted,
              background: color.bg,
              needs: 4.5,
              advisory: false,
            },
            {
              label: 'border on bg',
              foreground: color.border,
              background: color.bg,
              needs: 3,
              advisory: true,
            },
          ]
        ).map((pair) => (
          <RatioPair key={pair.label} {...pair} />
        ))}
      </div>

      {/* ---- rhythm chip ---- */}
      <SectionLabel>Rhythm</SectionLabel>
      <div
        className="styleg-rhythm-chip"
        style={{
          background: theme.bgSecondary,
          color: theme.textMuted,
          border: `1px solid ${theme.border}`,
        }}
      >
        <span style={{ color: theme.textSecondary }}>maxW</span>
        <span>{layout.maxWidth}</span>
        <span style={{ color: theme.textSecondary }}>gap</span>
        <span>{layout.sectionSpace}</span>
        <span style={{ color: theme.textSecondary }}>gutter</span>
        <span>{layout.gutter}</span>
        <span style={{ color: theme.textSecondary }}>radius</span>
        <span>{layout.radius}</span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Small pieces
// ---------------------------------------------------------------------------

function SectionLabel({ children }: { children: React.ReactNode }) {
  const theme = useTheme();
  return (
    <div className="styleg-section-title" style={{ color: theme.textMuted }}>
      {children}
    </div>
  );
}

interface RatioPairDef {
  label: string;
  foreground: string;
  background: string;
  needs: number;
  advisory?: boolean;
}

function sortRatios(pairs: RatioPairDef[]): RatioPairDef[] {
  return [...pairs].sort((a, b) => {
    const ra = contrastRatio(a.foreground, a.background) ?? Infinity;
    const rb = contrastRatio(b.foreground, b.background) ?? Infinity;
    return ra - rb;
  });
}

function RatioPair({
  label,
  foreground,
  background,
  needs,
  advisory,
}: RatioPairDef) {
  const theme = useTheme();
  const ratio = contrastRatio(foreground, background);
  const result = ratio === null ? 'unknown' : ratio >= needs ? 'pass' : verdict(ratio);
  const dot = advisory
    ? theme.textMuted
    : result === 'pass'
      ? theme.success
      : result === 'large-only'
        ? 'var(--warning, #f59e0b)'
        : result === 'fail'
          ? theme.error
          : theme.textMuted;

  const isFail = !advisory && result === 'fail';
  const isLargeOnly = !advisory && result === 'large-only';

  return (
    <div
      className={`styleg-ratio-row${isFail ? ' fail' : ''}`}
      style={{
        color: isFail ? theme.error : theme.textSecondary,
      }}
    >
      <span className="styleg-ratio-dot" style={{ background: dot }} />
      <code>{formatRatio(ratio)}</code>
      <span style={{ color: isFail ? theme.error : theme.textMuted }}>
        {label}
        {isLargeOnly ? ' (large text only)' : ''}
        {advisory ? ` · ${needs}:1 if it outlines an input` : ` · needs ${needs}:1`}
      </span>
    </div>
  );
}

function SampleButton({
  guide,
  variant,
  rank,
  scale = 1,
  disabled,
}: {
  guide: StyleGuide;
  variant: string;
  rank: number;
  scale?: number;
  disabled?: boolean;
}) {
  const { color, type, components } = guide;

  const base: React.CSSProperties = {
    borderRadius: components.buttons.radius,
    padding: `${Math.round(8 * scale)}px ${Math.round(16 * scale)}px`,
    fontSize: `calc(${type.scale.base} * ${0.94 * scale})`,
    fontFamily: fontStack(type.body.family, type.body.fallback),
    fontWeight: 600,
    cursor: 'default',
    border: '1px solid transparent',
    opacity: disabled ? 0.5 : 1,
  };

  const style: React.CSSProperties =
    rank === 0
      ? { ...base, background: color.accent, color: color.accentContrast }
      : rank === 1
        ? { ...base, background: 'transparent', color: color.text, borderColor: color.border }
        : { ...base, background: 'transparent', color: color.accent };

  return (
    <button
      type="button"
      style={style}
      disabled={disabled}
      onClick={(event) => event.preventDefault()}
    >
      {applyCase(variant, guide)}
    </button>
  );
}

function applyCase(text: string, guide: StyleGuide): string {
  if (guide.type.headingCase !== 'title') {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }
  const small = new Set([
    'a',
    'an',
    'the',
    'and',
    'or',
    'but',
    'on',
    'in',
    'at',
    'to',
    'of',
    'with',
  ]);
  return text
    .split(' ')
    .map((word, index) =>
      index > 0 && small.has(word.toLowerCase())
        ? word.toLowerCase()
        : word.charAt(0).toUpperCase() + word.slice(1)
    )
    .join(' ');
}
