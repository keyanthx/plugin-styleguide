/**
 * One prefixed stylesheet, injected on activate and removed on deactivate.
 *
 * Layout, spacing and animation live here. Colours do NOT — they come from
 * `ctx.theme` via inline styles, so the plugin follows Ship Studio's light or
 * dark theme without this file knowing anything about it.
 *
 * The exception is `.styleg-preview`, which is the *user's* site rendered in
 * miniature. Everything in there is coloured from the style guide, and the
 * scoping class is what stops those colours leaking into the app's chrome.
 */
export const STYLE_ID = 'styleg-plugin-styles';

export const CSS = `
@keyframes stylegSpin { to { transform: rotate(360deg); } }
@keyframes stylegFadeIn { from { opacity: 0; transform: scale(0.985); } to { opacity: 1; transform: scale(1); } }

/* ---------- modal shell ---------- */

.styleg-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(2px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.styleg-modal {
  width: min(1180px, 95vw);
  height: min(860px, 90vh);
  display: flex;
  flex-direction: column;
  border-radius: 10px;
  overflow: hidden;
  animation: stylegFadeIn 0.12s ease-out;
}

.styleg-modal-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 14px;
  font-size: 13px;
  font-weight: 600;
  flex: 0 0 auto;
}

.styleg-modal-header .styleg-sub {
  font-weight: 400;
  font-size: 12px;
}

.styleg-modal-footer {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  flex: 0 0 auto;
  font-size: 12px;
  flex-wrap: wrap;
}
.styleg-modal-footer > span { min-width: 200px; }

.styleg-close {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 14px;
  padding: 4px 6px;
  line-height: 1;
  margin-left: auto;
}

/* ---------- two panes ---------- */

.styleg-body {
  flex: 1 1 auto;
  display: flex;
  min-height: 0;
}

.styleg-form {
  flex: 1 1 54%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  /* --styleg-border is set inline on .styleg-modal from the host theme, so the
     media query below can move this border without fighting an inline style. */
  border-right: 1px solid var(--styleg-border, transparent);
}

.styleg-pane {
  flex: 1 1 46%;
  min-width: 0;
  overflow-y: auto;
  padding: 16px;
}

/* Narrow window: stack the preview under the form instead of squeezing both. */
@media (max-width: 900px) {
  .styleg-body { flex-direction: column; }
  .styleg-form {
    flex: 1 1 auto;
    /* A flex item defaults to min-height:auto, which refuses to shrink below
       its content — the form would then push the preview off the bottom. */
    min-height: 0;
    border-right: none;
    border-bottom: 1px solid var(--styleg-border, transparent);
  }
  .styleg-pane { flex: 0 0 auto; max-height: 45vh; }
  .styleg-grid-2 { grid-template-columns: 1fr; }
}

.styleg-tabs {
  display: flex;
  gap: 2px;
  padding: 8px 10px 0;
  flex: 0 0 auto;
  overflow-x: auto;
  scrollbar-width: none;
}
.styleg-tabs::-webkit-scrollbar { display: none; }

.styleg-tab {
  border: none;
  background: none;
  cursor: pointer;
  font: inherit;
  font-size: 12px;
  padding: 6px 10px;
  border-radius: 6px 6px 0 0;
  white-space: nowrap;
}

.styleg-tab-body {
  flex: 1 1 auto;
  overflow-y: auto;
  padding: 14px;
  font-size: 13px;
  line-height: 1.5;
}

/* ---------- form primitives ---------- */

.styleg-field { margin-bottom: 14px; }

.styleg-label {
  display: block;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  margin-bottom: 5px;
}

.styleg-hint {
  font-size: 11px;
  line-height: 1.45;
  margin: 4px 0 0;
}

.styleg-input,
.styleg-textarea,
.styleg-select {
  width: 100%;
  box-sizing: border-box;
  padding: 6px 9px;
  border-radius: 6px;
  font-size: 12px;
  font-family: inherit;
  outline: none;
}
.styleg-textarea { resize: vertical; min-height: 64px; line-height: 1.5; }
.styleg-input.mono, .styleg-textarea.mono { font-family: var(--font-mono, monospace); }
.styleg-input:focus, .styleg-textarea:focus, .styleg-select:focus { outline: 1px solid currentColor; outline-offset: -1px; }

.styleg-row { display: flex; gap: 8px; align-items: flex-start; }
.styleg-row > * { min-width: 0; }
.styleg-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }

/* ---------- colour field ---------- */

.styleg-color-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.styleg-swatch-input {
  width: 30px;
  height: 30px;
  padding: 0;
  border: none;
  border-radius: 6px;
  background: none;
  cursor: pointer;
  flex: 0 0 auto;
}
.styleg-swatch-input::-webkit-color-swatch-wrapper { padding: 2px; }
.styleg-swatch-input::-webkit-color-swatch { border-radius: 4px; border: 1px solid rgba(128,128,128,0.4); }

.styleg-contrast {
  font-size: 11px;
  white-space: nowrap;
  font-family: var(--font-mono, monospace);
  flex: 0 0 auto;
}

/* ---------- chips ---------- */

.styleg-chips { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 6px; }

.styleg-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 6px 3px 8px;
  border-radius: 5px;
  font-size: 11px;
  line-height: 1.4;
  max-width: 100%;
}
.styleg-chip span { overflow-wrap: anywhere; }
.styleg-chip button {
  border: none;
  background: none;
  cursor: pointer;
  font-size: 12px;
  line-height: 1;
  padding: 0 1px;
  color: inherit;
  opacity: 0.6;
  flex: 0 0 auto;
}
.styleg-chip button:hover { opacity: 1; }

/* ---------- buttons ---------- */

.styleg-btn {
  border: none;
  border-radius: 6px;
  padding: 7px 13px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  font-family: inherit;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  white-space: nowrap;
}
.styleg-btn:disabled { opacity: 0.5; cursor: default; }
.styleg-btn.wide { width: 100%; }

.styleg-spinner {
  width: 12px;
  height: 12px;
  border: 2px solid currentColor;
  border-top-color: transparent;
  border-radius: 50%;
  animation: stylegSpin 0.7s linear infinite;
  display: inline-block;
}

/* ---------- start tab cards ---------- */

.styleg-cards { display: grid; gap: 8px; }

.styleg-card {
  border-radius: 8px;
  padding: 11px 12px;
  cursor: pointer;
  text-align: left;
  font: inherit;
  font-size: 12px;
  display: block;
  width: 100%;
}
.styleg-card strong { display: block; font-size: 12.5px; margin-bottom: 2px; }
.styleg-card span { font-size: 11px; line-height: 1.45; display: block; }

.styleg-note {
  border-radius: 6px;
  padding: 9px 11px;
  font-size: 11.5px;
  line-height: 1.5;
  margin-bottom: 12px;
}

.styleg-section-title {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  margin: 20px 0 9px;
}
.styleg-section-title:first-child { margin-top: 0; }

/* ---------- live preview ---------- */

.styleg-preview {
  border-radius: 8px;
  overflow: hidden;
}

.styleg-preview-block { padding: 18px; }

.styleg-swatch-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(112px, 1fr));
  gap: 6px;
}

.styleg-swatch {
  border-radius: 6px;
  padding: 8px 9px;
  min-height: 54px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  font-size: 10px;
  line-height: 1.35;
}
.styleg-swatch b { font-size: 10.5px; font-weight: 600; }
.styleg-swatch code { font-family: var(--font-mono, monospace); font-size: 9.5px; opacity: 0.85; }

.styleg-ratio-list { display: grid; gap: 4px; font-size: 11px; }
.styleg-ratio-row { display: flex; align-items: center; gap: 7px; }
.styleg-ratio-row code { font-family: var(--font-mono, monospace); font-size: 10.5px; }
.styleg-ratio-dot { width: 8px; height: 8px; border-radius: 50%; flex: 0 0 auto; }

.styleg-specimen h1, .styleg-specimen h2, .styleg-specimen h3 { margin: 0 0 6px; }
.styleg-specimen p { margin: 0 0 10px; }
.styleg-specimen .meta {
  font-size: 9.5px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  opacity: 0.55;
  margin-bottom: 3px;
  font-family: var(--font-mono, monospace);
}

.styleg-sample-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }

.styleg-rhythm {
  border-radius: 6px;
  padding: 10px;
  font-size: 10px;
  font-family: var(--font-mono, monospace);
}
.styleg-rhythm-bar { display: flex; align-items: stretch; gap: 3px; height: 22px; margin-bottom: 5px; }
.styleg-rhythm-bar > div { border-radius: 3px; display: flex; align-items: center; justify-content: center; }

.styleg-preview-warning {
  font-size: 11px;
  line-height: 1.45;
  padding: 7px 9px;
  border-radius: 6px;
  margin-bottom: 12px;
}

/* ---------- export ---------- */

.styleg-doc {
  border-radius: 6px;
  padding: 11px;
  font-family: var(--font-mono, monospace);
  font-size: 10.5px;
  line-height: 1.55;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  max-height: 320px;
  overflow-y: auto;
}
`;

export function injectStyles(): void {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = CSS;
  document.head.appendChild(style);
}

export function removeStyles(): void {
  document.getElementById(STYLE_ID)?.remove();
}
