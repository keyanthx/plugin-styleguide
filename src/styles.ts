/**
 * One prefixed stylesheet, injected on activate and removed on deactivate.
 *
 * Colours come from `ctx.theme` via inline styles. The exception is
 * `.styleg-preview` which renders the user's site in miniature — scoping class
 * stops those colours leaking into the app's chrome.
 */
export const STYLE_ID = 'styleg-plugin-styles';

export const CSS = `
@keyframes stylegSpin { to { transform: rotate(360deg); } }
@keyframes stylegFadeIn { from { opacity: 0; transform: scale(0.985); } to { opacity: 1; transform: scale(1); } }
@keyframes stylegSlideIn { from { opacity: 0; transform: translateX(-6px); } to { opacity: 1; transform: translateX(0); } }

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
  width: min(1260px, 95vw);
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

/* ---------- quick-start shelf ---------- */

.styleg-shelf {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  flex: 0 0 auto;
  font-size: 11px;
  border-bottom: 1px solid var(--styleg-border, transparent);
}
.styleg-shelf .styleg-shelf-spacer { flex: 1; }
.styleg-shelf .styleg-ghost-link {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 11px;
  padding: 3px 6px;
  border-radius: 4px;
  font-family: inherit;
}
.styleg-shelf .styleg-shelf-btn {
  border: none;
  border-radius: 5px;
  padding: 4px 9px;
  font-size: 11px;
  font-weight: 500;
  cursor: pointer;
  font-family: inherit;
  white-space: nowrap;
}
.styleg-shelf .styleg-shelf-btn:disabled { opacity: 0.5; cursor: default; }

/* ---------- three-pane body ---------- */

.styleg-body {
  flex: 1 1 auto;
  display: flex;
  min-height: 0;
}

.styleg-nav {
  flex: 0 0 140px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  padding: 10px 8px;
  gap: 2px;
  border-right: 1px solid var(--styleg-border, transparent);
  overflow-y: auto;
}

.styleg-form {
  flex: 1 1 42%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  border-right: 1px solid var(--styleg-border, transparent);
}

.styleg-pane {
  flex: 1 1 38%;
  min-width: 0;
  overflow-y: auto;
  padding: 16px;
}

/* Narrow window: stack preview under form, hide nav to icon row. */
@media (max-width: 900px) {
  .styleg-body { flex-direction: column; }
  .styleg-nav {
    flex: 0 0 auto;
    flex-direction: row;
    border-right: none;
    border-bottom: 1px solid var(--styleg-border, transparent);
    padding: 6px 8px;
    overflow-x: auto;
    overflow-y: hidden;
    gap: 0;
  }
  .styleg-form {
    flex: 1 1 auto;
    min-height: 0;
    border-right: none;
    border-bottom: 1px solid var(--styleg-border, transparent);
  }
  .styleg-pane { flex: 0 0 auto; max-height: 45vh; }
  .styleg-grid-2 { grid-template-columns: 1fr; }
  .styleg-nav-item-body { display: none; }
}

/* ---------- nav items ---------- */

.styleg-nav-item {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 7px 9px;
  border-radius: 6px;
  cursor: pointer;
  border: none;
  background: none;
  font-family: inherit;
  font-size: 11.5px;
  text-align: left;
  position: relative;
  transition: background 0.1s;
}

.styleg-nav-item .styleg-nav-icon {
  width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  flex: 0 0 auto;
}

.styleg-nav-item .styleg-nav-label {
  flex: 0 1 auto;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.styleg-nav-item .styleg-nav-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex: 0 0 auto;
  margin-left: auto;
}

/* ---------- tab body ---------- */

.styleg-tab-body {
  flex: 1 1 auto;
  overflow-y: auto;
  padding: 14px;
  font-size: 13px;
  line-height: 1.5;
}

/* ---------- internal sub-section tabs (Tokens tab) ---------- */

.styleg-subtabs {
  display: flex;
  gap: 0;
  margin-bottom: 16px;
  border-radius: 6px;
  overflow: hidden;
  border: 1px solid var(--styleg-border, transparent);
}

.styleg-subtab {
  flex: 1;
  border: none;
  padding: 7px 10px;
  font-size: 11.5px;
  font-weight: 500;
  cursor: pointer;
  font-family: inherit;
  transition: background 0.1s;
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

/* Hero textareas — larger, used for strategic fields */
.styleg-textarea.hero {
  min-height: 90px;
  font-size: 13px;
  line-height: 1.55;
  padding: 10px 12px;
}

.styleg-row { display: flex; gap: 8px; align-items: flex-start; }
.styleg-row > * { min-width: 0; }
.styleg-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }

/* ---------- compact token row ---------- */

.styleg-token-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  margin-bottom: 10px;
}

.styleg-token-strip .styleg-token-item {
  display: flex;
  align-items: center;
  gap: 5px;
}

.styleg-token-strip .styleg-token-label {
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  white-space: nowrap;
}

.styleg-token-strip .styleg-input {
  width: auto;
  min-width: 100px;
  max-width: 200px;
}

/* ---------- scale ladder ---------- */

.styleg-scale-ladder {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 10px;
  flex-wrap: wrap;
}

.styleg-scale-ladder .styleg-scale-step {
  display: flex;
  align-items: center;
  gap: 4px;
}

.styleg-scale-ladder .styleg-scale-label {
  font-size: 10px;
  font-family: var(--font-mono, monospace);
  white-space: nowrap;
}

.styleg-scale-ladder .styleg-input {
  width: 150px;
}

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

/* ---------- proportional 60/30/10 colour hearth ---------- */

.styleg-hearth {
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 16px;
  border: 1px solid var(--styleg-border, transparent);
}

.styleg-hearth-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  font-size: 12px;
  font-family: inherit;
  gap: 12px;
}

.styleg-hearth-row .styleg-hearth-role {
  font-weight: 600;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  flex: 0 0 auto;
}

.styleg-hearth-row .styleg-hearth-hex {
  font-family: var(--font-mono, monospace);
  font-size: 10.5px;
  opacity: 0.85;
}

.styleg-hearth-row .styleg-hearth-share {
  font-size: 13px;
  font-weight: 700;
  opacity: 0.55;
}

.styleg-hearth-support {
  display: flex;
  padding: 6px 10px;
  gap: 8px;
  font-size: 10px;
  font-family: var(--font-mono, monospace);
  align-items: center;
}

.styleg-hearth-support .styleg-hearth-chip {
  padding: 3px 8px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  gap: 6px;
  flex: 1;
  min-width: 0;
}

.styleg-hearth-support .styleg-hearth-chip-label {
  font-weight: 600;
  text-transform: uppercase;
  font-size: 9.5px;
  letter-spacing: 0.03em;
}

.styleg-hearth-support .styleg-hearth-chip-value {
  font-size: 10px;
  opacity: 0.9;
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

/* ---------- cards ---------- */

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

/* ---------- accordions ---------- */

.styleg-accordion {
  margin-bottom: 8px;
  border-radius: 6px;
  border: 1px solid var(--styleg-border, transparent);
  overflow: hidden;
}

.styleg-accordion-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border: none;
  background: none;
  cursor: pointer;
  font-family: inherit;
  font-size: 12px;
  font-weight: 500;
  width: 100%;
  text-align: left;
}

.styleg-accordion-header .styleg-accordion-caret {
  font-size: 10px;
  transition: transform 0.15s;
  flex: 0 0 auto;
}

.styleg-accordion-header .styleg-accordion-caret.open {
  transform: rotate(90deg);
}

.styleg-accordion-body {
  padding: 0 10px 10px;
  animation: stylegSlideIn 0.12s ease-out;
}

/* ---------- guardrails (Always/Never) ---------- */

.styleg-guardrails-block {
  border-radius: 8px;
  padding: 12px 14px;
  margin-bottom: 12px;
  border: 1px solid var(--styleg-border, transparent);
}

.styleg-guardrails-block .styleg-chips { margin-bottom: 0; }

/* ---------- badge ---------- */

.styleg-badge {
  display: inline-block;
  padding: 2px 7px;
  border-radius: 4px;
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.03em;
  text-transform: uppercase;
}

/* ---------- live preview ---------- */

.styleg-preview {
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 16px;
}

.styleg-preview-block { padding: 18px; }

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

/* ---------- contrast list ---------- */

.styleg-ratio-list { display: grid; gap: 4px; font-size: 11px; }
.styleg-ratio-row { display: flex; align-items: center; gap: 7px; }
.styleg-ratio-row code { font-family: var(--font-mono, monospace); font-size: 10.5px; }
.styleg-ratio-dot { width: 8px; height: 8px; border-radius: 50%; flex: 0 0 auto; }
.styleg-ratio-row.fail { font-weight: 600; }
.styleg-ratio-row.fail code { font-weight: 700; }

/* ---------- rhythm chip (compact, replaces old block) ---------- */

.styleg-rhythm-chip {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 6px 8px;
  border-radius: 6px;
  font-size: 10px;
  font-family: var(--font-mono, monospace);
  margin-bottom: 12px;
}

.styleg-rhythm-chip span {
  padding: 2px 6px;
  border-radius: 4px;
}

/* ---------- preview warning ---------- */

.styleg-preview-warning {
  font-size: 11px;
  line-height: 1.45;
  padding: 7px 9px;
  border-radius: 6px;
  margin-bottom: 12px;
}

/* ---------- type pair hero ---------- */

.styleg-type-pair {
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 16px;
  border: 1px solid var(--styleg-border, transparent);
}

.styleg-type-pair .styleg-type-specimen-display {
  font-size: 20px;
  line-height: 1.2;
  margin-bottom: 10px;
}

.styleg-type-pair .styleg-type-specimen-body {
  font-size: 13px;
  line-height: 1.6;
  max-width: 48ch;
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

/* ---------- toggle buttons ---------- */

.styleg-toggle-group {
  display: inline-flex;
  gap: 0;
  border-radius: 6px;
  overflow: hidden;
}

.styleg-toggle-btn {
  border: 1px solid transparent;
  padding: 6px 11px;
  font-size: 11.5px;
  font-weight: 500;
  cursor: pointer;
  font-family: inherit;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  white-space: nowrap;
  transition: background 0.12s;
}

.styleg-toggle-btn:not(:last-child) {
  border-right: 1px solid transparent;
}

/* ---------- icon picker grid ---------- */

.styleg-iconpicker-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  gap: 6px;
}

.styleg-iconpicker-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 10px 6px;
  border-radius: 8px;
  border: 1px solid transparent;
  cursor: pointer;
  font-family: inherit;
  text-align: center;
  transition: background 0.1s, border-color 0.1s;
}

.styleg-iconpicker-card.active {
  border-width: 1.5px;
}

.styleg-iconpicker-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 2px;
}

.styleg-iconpicker-label {
  font-size: 11px;
  font-weight: 600;
  line-height: 1;
}

.styleg-iconpicker-sub {
  font-size: 9.5px;
  line-height: 1.2;
}

/* ---------- scale specimen ---------- */

.styleg-scale-specimen {
  display: inline-flex;
  align-items: baseline;
  padding: 0 5px;
  min-width: 28px;
  justify-content: center;
  color: inherit;
  opacity: 0.7;
  flex: 0 0 auto;
}

/* ---------- token visual ---------- */

.styleg-token-visual {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  flex: 0 0 auto;
  border-radius: 4px;
}

/* ---------- preset card specimen ---------- */

.styleg-preset-card:hover {
  background: rgba(128, 128, 128, 0.08);
}

.styleg-preset-specimen {
  position: relative;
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
