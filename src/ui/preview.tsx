/**
 * The live preview — the reason this is a GUI and not a text file.
 *
 * Everything here is rendered from the guide with inline styles, inside a
 * `.styleg-preview` scope so the site's colours never leak into Ship Studio's
 * own chrome. Type is shown at its real `clamp()` size and in the real font, so
 * what you see is what the site will do, not an approximation.
 */
import { useEffect, useState } from 'react';
import { useTheme } from '../context.ts';
import { contrastRatio, formatRatio, readableOn, verdict } from '../color.ts';
import { fontIsAvailable, fontStack, googleFontsUrl, loadPreviewFonts } from '../fonts.ts';
import type { StyleGuide } from '../model.ts';

/** Sample text, chosen to exercise ascenders, descenders and punctuation. */
const HEADLINE = 'A quiet building, precisely made';
const BODY =
  'Body copy sits at the base size with the line height from the guide. It should stay comfortable to read at this measure — if it does not, the scale or the line length needs another look.';

export function Preview({ guide }: { guide: StyleGuide }) {
  const theme = useTheme();
  const { color, type, layout, components } = guide;

  const displayStack = fontStack(type.display.family, type.display.fallback);
  const bodyStack = fontStack(type.body.family, type.body.fallback);

  // Load the chosen Google Fonts for the specimen.
  //
  // The dependency is the URL *string* — a primitive — not the guide object.
  // Depending on an object here would re-run this effect on every render.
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

  /**
   * Did the fonts actually arrive?
   *
   * Ship Studio's webview may block fonts.googleapis.com. If it does we say so,
   * rather than rendering a fallback face and letting it pass for the choice
   * that was made.
   */
  const [fontsMissing, setFontsMissing] = useState(false);
  useEffect(() => {
    let cancelled = false;
    if (!fontUrl) {
      setFontsMissing(false);
      return;
    }
    const families = [type.display, type.body].filter((font) => font.google).map((font) => font.family);
    // Give the stylesheet a moment to land before judging it.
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
          style={{ background: theme.bgTertiary, color: theme.textMuted, border: `1px solid ${theme.border}` }}
        >
          Font preview unavailable — this webview could not reach fonts.googleapis.com. The families
          are still recorded correctly and will appear in the exported guide.
        </div>
      ) : null}

      {/* ---- the miniature site ---- */}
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

          <div className="meta" style={{ marginTop: 14 }}>h2 · --text-lg</div>
          <h2
            style={{
              fontFamily: displayStack,
              fontSize: type.scale.lg,
              lineHeight: type.displayLineHeight,
            }}
          >
            {applyCase('Selected work', guide)}
          </h2>

          <div className="meta" style={{ marginTop: 14 }}>h3 · --text-md</div>
          <h3 style={{ fontFamily: displayStack, fontSize: type.scale.md, lineHeight: 1.3 }}>
            {applyCase('How we work', guide)}
          </h3>

          <div className="meta" style={{ marginTop: 14 }}>body · --text-base</div>
          <p
            style={{
              fontSize: type.scale.base,
              lineHeight: type.bodyLineHeight,
              maxWidth: type.maxLineLength,
            }}
          >
            {BODY}{' '}
            <a href="#" style={{ color: color.accent }} onClick={(event) => event.preventDefault()}>
              An inline link
            </a>{' '}
            sits in the accent colour.
          </p>

          <p style={{ fontSize: type.scale.small, color: color.muted, marginBottom: 16 }}>
            Small text and metadata use the muted colour.
          </p>

          {/* ---- buttons ---- */}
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

          {/* ---- a card on the secondary surface ---- */}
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

          {/* ---- a form field ---- */}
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

      {/* ---- palette ---- */}
      <SectionLabel>Palette</SectionLabel>
      <div className="styleg-swatch-grid">
        {[
          ['bg', color.bg, '60%'],
          ['text', color.text, ''],
          ['secondary', color.secondary, '30%'],
          ['secondary-text', color.secondaryText, ''],
          ['accent', color.accent, '10%'],
          ['accent-contrast', color.accentContrast, ''],
          ['border', color.border, ''],
          ['muted', color.muted, ''],
        ].map(([name, value, share]) => (
          <div
            key={name}
            className="styleg-swatch"
            style={{
              background: value,
              color: readableOn(value),
              border: `1px solid ${theme.border}`,
            }}
          >
            <b>
              {name}
              {share ? ` · ${share}` : ''}
            </b>
            <code>{value}</code>
          </div>
        ))}
      </div>

      {/* ---- contrast ---- */}
      <SectionLabel>Contrast</SectionLabel>
      <div className="styleg-ratio-list">
        <Ratio label="text on bg" foreground={color.text} background={color.bg} needs={4.5} />
        <Ratio
          label="secondary-text on secondary"
          foreground={color.secondaryText}
          background={color.secondary}
          needs={4.5}
        />
        <Ratio
          label="accent-contrast on accent"
          foreground={color.accentContrast}
          background={color.accent}
          needs={4.5}
        />
        <Ratio label="accent on bg" foreground={color.accent} background={color.bg} needs={4.5} />
        <Ratio label="muted on bg" foreground={color.muted} background={color.bg} needs={4.5} />
        <Ratio label="border on bg" foreground={color.border} background={color.bg} needs={3} advisory />
      </div>

      {/* ---- spacing rhythm ---- */}
      <SectionLabel>Rhythm</SectionLabel>
      <div
        className="styleg-rhythm"
        style={{ background: theme.bgSecondary, color: theme.textMuted, border: `1px solid ${theme.border}` }}
      >
        <div className="styleg-rhythm-bar">
          <div style={{ background: theme.bgTertiary, flex: '0 0 14%' }} title="gutter" />
          <div style={{ background: theme.accent, opacity: 0.35, flex: '1 1 auto' }} title="content" />
          <div style={{ background: theme.bgTertiary, flex: '0 0 14%' }} title="gutter" />
        </div>
        <div>max-width {layout.maxWidth} · gutter {layout.gutter}</div>
        <div>section rhythm {layout.sectionSpace} · radius {layout.radius}</div>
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

/**
 * One contrast pair with a pass/warn/fail dot and the required minimum.
 *
 * `advisory` pairs get a neutral dot whatever the number says. That's for
 * borders: WCAG's 3:1 applies to the visible boundary of a control, not to a
 * decorative hairline, and almost every well-judged light palette uses a
 * hairline far below it. Failing those would put a red dot on good work and
 * teach you to ignore the whole panel.
 */
function Ratio({
  label,
  foreground,
  background,
  needs,
  advisory,
}: {
  label: string;
  foreground: string;
  background: string;
  needs: number;
  advisory?: boolean;
}) {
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

  return (
    <div className="styleg-ratio-row" style={{ color: theme.textSecondary }}>
      <span className="styleg-ratio-dot" style={{ background: dot }} />
      <code>{formatRatio(ratio)}</code>
      <span style={{ color: theme.textMuted }}>
        {label} · {advisory ? `${needs}:1 if it outlines an input` : `needs ${needs}:1`}
      </span>
    </div>
  );
}

/**
 * A button in the site's own styling.
 *
 * `rank` maps a variant's position to a treatment: the first is the filled
 * primary, the second an outline, the rest quiet text buttons. That's the
 * convention in both starter templates, and it means adding a variant in the
 * form immediately shows up here.
 */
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
    <button type="button" style={style} disabled={disabled} onClick={(event) => event.preventDefault()}>
      {applyCase(variant, guide)}
    </button>
  );
}

/**
 * Show sample text in the casing the guide asks for.
 *
 * A small touch that makes an abstract setting concrete: flipping "Heading
 * case" visibly rewrites every heading in the preview.
 */
function applyCase(text: string, guide: StyleGuide): string {
  if (guide.type.headingCase !== 'title') {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }
  const small = new Set(['a', 'an', 'the', 'and', 'or', 'but', 'on', 'in', 'at', 'to', 'of', 'with']);
  return text
    .split(' ')
    .map((word, index) =>
      index > 0 && small.has(word.toLowerCase())
        ? word.toLowerCase()
        : word.charAt(0).toUpperCase() + word.slice(1)
    )
    .join(' ');
}
