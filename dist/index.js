import { useEffect, useState, useRef, useCallback, useMemo } from "data:text/javascript,export default window.__SHIPSTUDIO_REACT__;export const useState=window.__SHIPSTUDIO_REACT__.useState;export const useEffect=window.__SHIPSTUDIO_REACT__.useEffect;export const useRef=window.__SHIPSTUDIO_REACT__.useRef;export const useCallback=window.__SHIPSTUDIO_REACT__.useCallback;export const useMemo=window.__SHIPSTUDIO_REACT__.useMemo;export const createElement=window.__SHIPSTUDIO_REACT__.createElement;";
const w = window;
function usePluginContext() {
  const React = w.__SHIPSTUDIO_REACT__;
  const CtxRef = w.__SHIPSTUDIO_PLUGIN_CONTEXT_REF__;
  if (CtxRef && (React == null ? void 0 : React.useContext)) {
    const ctx = React.useContext(CtxRef);
    if (ctx) return ctx;
  }
  return w.__SHIPSTUDIO_PLUGIN_CONTEXT__ ?? null;
}
function useTheme() {
  var _a;
  return ((_a = usePluginContext()) == null ? void 0 : _a.theme) ?? {
    bgPrimary: "var(--bg-primary)",
    bgSecondary: "var(--bg-secondary)",
    bgTertiary: "var(--bg-tertiary)",
    textPrimary: "var(--text-primary)",
    textSecondary: "var(--text-secondary)",
    textMuted: "var(--text-muted)",
    border: "var(--border)",
    accent: "var(--accent)",
    accentHover: "var(--accent)",
    action: "var(--action)",
    actionHover: "var(--action)",
    actionText: "#fff",
    error: "var(--error)",
    success: "var(--success)"
  };
}
const STYLE_ID = "styleg-plugin-styles";
const CSS = `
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
function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = CSS;
  document.head.appendChild(style);
}
function removeStyles() {
  var _a;
  (_a = document.getElementById(STYLE_ID)) == null ? void 0 : _a.remove();
}
async function loadStorage(ctx) {
  try {
    return await ctx.storage.read() ?? {};
  } catch {
    return {};
  }
}
async function saveStorage(ctx, patch) {
  const current = await loadStorage(ctx);
  const next = { ...current, ...patch };
  await ctx.storage.write(next);
  return next;
}
const sans = (family, weights = [400, 500, 700]) => ({
  family,
  category: "sans",
  fallback: "sans-serif",
  weights
});
const serif = (family, weights = [400, 600, 700]) => ({
  family,
  category: "serif",
  fallback: "serif",
  weights
});
const display = (family, weights = [400, 700]) => ({
  family,
  category: "display",
  fallback: "sans-serif",
  weights
});
const mono = (family, weights = [400, 700]) => ({
  family,
  category: "mono",
  fallback: "monospace",
  weights
});
const GOOGLE_FONTS = [
  // — display / heading faces with character —
  display("Fraunces", [400, 600, 900]),
  display("Playfair Display"),
  display("Cormorant Garamond", [300, 400, 600]),
  display("Space Grotesk", [400, 500, 700]),
  display("Outfit", [300, 400, 600, 800]),
  display("Sora", [400, 600, 800]),
  display("Unbounded", [400, 600, 800]),
  display("Archivo Black", [400]),
  display("Bebas Neue", [400]),
  display("Anton", [400]),
  display("Syne", [400, 600, 800]),
  display("Bricolage Grotesque", [400, 600, 800]),
  display("DM Serif Display", [400]),
  display("Instrument Serif", [400]),
  display("Marcellus", [400]),
  display("Comfortaa", [400, 600, 700]),
  display("Oswald", [400, 600]),
  // — body sans —
  sans("Work Sans"),
  sans("DM Sans", [400, 500, 700]),
  sans("Inter", [400, 500, 700]),
  sans("Inter Tight", [400, 500, 700]),
  sans("Figtree", [400, 500, 700]),
  sans("Albert Sans"),
  sans("Public Sans"),
  sans("Source Sans 3"),
  sans("Nunito Sans"),
  sans("Nunito"),
  sans("Mulish"),
  sans("Rubik"),
  sans("Poppins", [400, 500, 600]),
  sans("Montserrat", [400, 500, 700]),
  sans("Lato", [400, 700]),
  sans("Manrope", [400, 500, 700]),
  sans("Plus Jakarta Sans"),
  sans("Karla"),
  sans("Epilogue"),
  sans("Chivo"),
  sans("Barlow"),
  sans("Cabin"),
  sans("Raleway"),
  sans("Archivo"),
  sans("Schibsted Grotesk"),
  sans("IBM Plex Sans"),
  sans("Roboto"),
  sans("Open Sans"),
  // — body serif —
  serif("Libre Caslon Text", [400, 700]),
  serif("Libre Baskerville", [400, 700]),
  serif("Lora"),
  serif("Merriweather", [400, 700]),
  serif("Source Serif 4"),
  serif("EB Garamond"),
  serif("Crimson Pro"),
  serif("Newsreader"),
  serif("IBM Plex Serif"),
  // — mono, for code or a technical accent —
  mono("JetBrains Mono"),
  mono("IBM Plex Mono"),
  mono("Space Mono")
];
function findFont(family) {
  return GOOGLE_FONTS.find((entry) => entry.family.toLowerCase() === family.trim().toLowerCase());
}
function urlName(family) {
  return family.trim().replace(/\s+/g, "+");
}
function googleFontsUrl(families) {
  const parts = families.filter((entry) => entry.family.trim()).map((entry) => {
    const weights = [...new Set(entry.weights)].sort((a, b) => a - b);
    return weights.length ? `family=${urlName(entry.family)}:wght@${weights.join(";")}` : `family=${urlName(entry.family)}`;
  });
  if (!parts.length) return null;
  return `https://fonts.googleapis.com/css2?${parts.join("&")}&display=swap`;
}
function googleFontsLinkTag(families) {
  const href = googleFontsUrl(families);
  return href ? `<link rel="stylesheet" href="${href}" />` : null;
}
function fontStack(family, fallback) {
  const name2 = family.trim();
  if (!name2) return fallback;
  return /\s/.test(name2) ? `"${name2}", ${fallback}` : `${name2}, ${fallback}`;
}
const PREVIEW_LINK_ID = "styleg-google-fonts";
function loadPreviewFonts(families) {
  const href = googleFontsUrl(families);
  if (!href) return;
  let link = document.getElementById(PREVIEW_LINK_ID);
  if (!link) {
    link = document.createElement("link");
    link.id = PREVIEW_LINK_ID;
    link.rel = "stylesheet";
    document.head.appendChild(link);
  }
  if (link.href !== href) link.href = href;
}
function unloadPreviewFonts() {
  var _a;
  (_a = document.getElementById(PREVIEW_LINK_ID)) == null ? void 0 : _a.remove();
}
async function fontIsAvailable(family) {
  const name2 = family.trim().toLowerCase();
  if (!name2 || !("fonts" in document)) return false;
  try {
    await document.fonts.ready;
    for (const face of document.fonts) {
      if (face.family.trim().toLowerCase() === name2) return true;
    }
    return false;
  } catch {
    return false;
  }
}
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
}
function toBase64(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 32768) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 32768));
  }
  return btoa(binary);
}
async function readFile(shell, path) {
  const script = "try{process.stdout.write(require('fs').readFileSync(process.argv[1],'utf8'))}catch(e){process.exit(1)}";
  const result = await shell.exec("node", ["-e", script, path], { timeout: 15 }).catch(() => null);
  return result && result.exit_code === 0 ? result.stdout : null;
}
async function writeFile(shell, path, content) {
  const script = "const fs=require('fs'),p=require('path');fs.mkdirSync(p.dirname(process.argv[1]),{recursive:true});fs.writeFileSync(process.argv[1],Buffer.from(process.argv[2],'base64').toString('utf8'));";
  const result = await shell.exec("node", ["-e", script, path, toBase64(content)], { timeout: 30 });
  if (result.exit_code !== 0) {
    throw new Error(`Could not write ${path}. ${result.stderr.trim()}`);
  }
}
async function statFile(shell, path) {
  const script = `const fs=require('fs');try{const s=fs.statSync(process.argv[1]);process.stdout.write(JSON.stringify({exists:true,size:s.size,modified:s.mtime.toISOString()}))}catch(e){process.stdout.write(JSON.stringify({exists:false,size:0,modified:""}))}`;
  const result = await shell.exec("node", ["-e", script, path], { timeout: 15 }).catch(() => null);
  if (!result || result.exit_code !== 0) return { exists: false, size: 0, modified: "" };
  try {
    return JSON.parse(lastJsonLine(result.stdout));
  } catch {
    return { exists: false, size: 0, modified: "" };
  }
}
async function appendLineOnce(shell, path, lineText) {
  const script = "const fs=require('fs');const target=process.argv[1];const line=Buffer.from(process.argv[2],'base64').toString('utf8');let current='';try{current=fs.readFileSync(target,'utf8')}catch(e){}if(current.includes(line)){process.stdout.write('already-present')}else{const sep=current && !current.endsWith('\\n')?'\\n':'';fs.writeFileSync(target,current+sep+(current?'\\n':'')+line+'\\n');process.stdout.write('added')}";
  const result = await shell.exec("node", ["-e", script, path, toBase64(lineText)], { timeout: 30 });
  if (result.exit_code !== 0) {
    throw new Error(`Could not update ${path}. ${result.stderr.trim()}`);
  }
  return result.stdout.trim() === "already-present" ? "already-present" : "added";
}
function lastJsonLine(stdout) {
  const lines = stdout.split("\n").map((value) => value.trim()).filter(Boolean);
  return lines[lines.length - 1] ?? "";
}
async function commandExists(shell, command) {
  const result = await shell.exec("sh", ["-c", `command -v ${command}`], { timeout: 15 }).catch(() => null);
  return Boolean(result && result.exit_code === 0 && result.stdout.trim());
}
function detectTier(packageJsonText, cssPath = "") {
  if (cssPath.endsWith("app/globals.css") || cssPath === "styles/globals.css") return "tier2";
  if (cssPath === "css/style.css") return "tier1";
  if (!packageJsonText) return "tier1";
  try {
    const pkg = JSON.parse(packageJsonText);
    const deps = { ...pkg.dependencies, ...pkg.devDependencies };
    return deps.next ? "tier2" : "tier1";
  } catch {
    return "tier1";
  }
}
function parseCssVariables(css) {
  const tokens = {};
  const pattern = /--([a-z0-9-]+)\s*:\s*([^;]+);/gi;
  let match;
  while ((match = pattern.exec(css)) !== null) {
    const name2 = match[1].toLowerCase();
    const value = match[2].trim();
    if (!(name2 in tokens)) tokens[name2] = value;
  }
  return tokens;
}
function parseFontStack(stack) {
  const parts = stack.split(",").map((part) => part.trim().replace(/^["']|["']$/g, "")).filter(Boolean);
  if (!parts.length) return null;
  const [family, ...rest] = parts;
  if (family.startsWith("var(")) return null;
  return {
    family,
    fallback: rest.length ? rest.join(", ") : "sans-serif"
  };
}
function tokensToPatch(tokens, googleFamilies = []) {
  const pick = (...names) => {
    for (const name2 of names) {
      const value = tokens[name2];
      if (value && !value.startsWith("var(")) return value;
    }
    return void 0;
  };
  const color = {};
  const set = (key, value) => {
    if (value) color[key] = value;
  };
  set("bg", pick("color-bg", "background"));
  set("text", pick("color-text", "foreground"));
  set("secondary", pick("color-secondary", "secondary"));
  set("secondaryText", pick("color-secondary-text", "secondary-foreground"));
  set("accent", pick("color-accent", "accent"));
  set("accentContrast", pick("color-accent-contrast", "accent-foreground"));
  set("border", pick("color-border", "border"));
  set("muted", pick("color-muted", "muted"));
  const patch = {};
  if (Object.keys(color).length) patch.color = color;
  const displayStack = pick("font-display");
  const bodyStack = pick("font-body");
  const type = {};
  const toFontChoice = (stack) => {
    const parsed = stack ? parseFontStack(stack) : null;
    if (!parsed) return void 0;
    const known = findFont(parsed.family);
    return {
      family: parsed.family,
      fallback: parsed.fallback,
      // If the family appears in the site's Google Fonts link, believe that.
      google: googleFamilies.some(
        (name2) => name2.toLowerCase() === parsed.family.toLowerCase()
      ),
      weights: (known == null ? void 0 : known.weights) ?? [400, 700]
    };
  };
  const display2 = toFontChoice(displayStack);
  const body = toFontChoice(bodyStack);
  if (display2) type.display = display2;
  if (body) type.body = body;
  const scale = {};
  const scaleSet = (key, name2) => {
    const value = pick(name2);
    if (value) scale[key] = value;
  };
  scaleSet("xl", "text-xl");
  scaleSet("lg", "text-lg");
  scaleSet("md", "text-md");
  scaleSet("base", "text-base");
  scaleSet("small", "text-small");
  if (Object.keys(scale).length) type.scale = scale;
  if (Object.keys(type).length) patch.type = type;
  const layout = {};
  const layoutSet = (key, ...names) => {
    const value = pick(...names);
    if (value) layout[key] = value;
  };
  layoutSet("maxWidth", "max-width");
  layoutSet("sectionSpace", "space-section");
  layoutSet("gutter", "space-gutter");
  layoutSet("radius", "radius");
  if (Object.keys(layout).length) patch.layout = layout;
  return patch;
}
function parseGoogleFontFamilies(html) {
  const families = [];
  const pattern = /family=([^&":;)\s]+)/g;
  let match;
  while ((match = pattern.exec(html)) !== null) {
    const name2 = decodeURIComponent(match[1]).replace(/\+/g, " ").split(":")[0].trim();
    if (name2 && !families.includes(name2)) families.push(name2);
  }
  return families;
}
const ARCHETYPES = ["marketing", "architecture", "agency", "culture", "other"];
function parseSiteMd(markdown) {
  const brand = {};
  const meta = {};
  const title = markdown.match(/^#\s+(.+)$/m);
  if (title) meta.siteName = title[1].trim();
  const archetype = markdown.match(/^[-*]?\s*Archetype:\s*([a-z]+)/im);
  if (archetype) {
    const value = archetype[1].toLowerCase();
    if (ARCHETYPES.includes(value)) brand.archetype = value;
  }
  const audience = markdown.match(/Audience:\s*([^|\n]+)/i);
  if (audience) brand.audience = audience[1].trim();
  const direction = markdown.match(/^.*This site is\s+(.+)$/im);
  if (direction) {
    brand.direction = direction[0].replace(/^[-*]\s*/, "").trim();
    const adjectivePart = direction[1].split(/,?\s*expressed\s/i)[0];
    const adjectives = adjectivePart.split(/,|\sand\s/).map((word) => word.trim()).filter(Boolean);
    if (adjectives.length >= 2) brand.adjectives = adjectives.slice(0, 3);
  }
  if (!brand.adjectives) {
    const short = markdown.match(/^[-*]?\s*Direction:\s*([^—\n]+)/im);
    if (short) {
      const adjectives = short[1].split(",").map((word) => word.trim()).filter(Boolean);
      if (adjectives.length >= 2) brand.adjectives = adjectives.slice(0, 3);
    }
  }
  const patch = {};
  if (Object.keys(brand).length) patch.brand = brand;
  if (Object.keys(meta).length) patch.meta = meta;
  return patch;
}
const CSS_CANDIDATES = ["css/style.css", "app/globals.css", "styles/globals.css", "src/app/globals.css"];
const FONT_LINK_CANDIDATES = ["index.html", "app/layout.tsx", "src/app/layout.tsx"];
async function scanProject(shell) {
  var _a, _b, _c, _d;
  const found = [];
  const missing = [];
  const packageJson = await readFile(shell, "package.json");
  let css = null;
  let cssPath = "";
  for (const candidate of CSS_CANDIDATES) {
    css = await readFile(shell, candidate);
    if (css) {
      cssPath = candidate;
      break;
    }
  }
  const tier = detectTier(packageJson, cssPath);
  let googleFamilies = [];
  for (const candidate of FONT_LINK_CANDIDATES) {
    const text = await readFile(shell, candidate);
    if (text) {
      const families = parseGoogleFontFamilies(text);
      if (families.length) {
        googleFamilies = families;
        found.push(`Google Fonts in ${candidate}: ${families.join(", ")}`);
        break;
      }
    }
  }
  let patch = { meta: { tier } };
  if (css) {
    const tokens = parseCssVariables(css);
    const cssPatch = tokensToPatch(tokens, googleFamilies);
    patch = { ...patch, ...cssPatch };
    const count = Object.keys(tokens).length;
    found.push(`${count} CSS custom ${count === 1 ? "property" : "properties"} in ${cssPath}`);
  } else {
    missing.push(`No stylesheet found (looked for ${CSS_CANDIDATES.join(", ")})`);
  }
  const siteMd = await readFile(shell, "SITE.md");
  if (siteMd) {
    const sitePatch = parseSiteMd(siteMd);
    patch = {
      ...patch,
      brand: { ...patch.brand, ...sitePatch.brand },
      meta: { ...patch.meta, ...sitePatch.meta }
    };
    const bits = [
      ((_a = sitePatch.brand) == null ? void 0 : _a.archetype) && "archetype",
      ((_b = sitePatch.brand) == null ? void 0 : _b.adjectives) && "adjectives",
      ((_c = sitePatch.brand) == null ? void 0 : _c.audience) && "audience",
      ((_d = sitePatch.brand) == null ? void 0 : _d.direction) && "direction"
    ].filter(Boolean);
    found.push(`SITE.md: ${bits.length ? bits.join(", ") : "title only"}`);
  } else {
    missing.push("No SITE.md — brand fields left blank");
  }
  found.unshift(
    tier === "tier2" ? "Tier 2 (Next.js) — token names like --background. Change it on the Export tab if that is wrong." : "Tier 1 (static) — token names like --color-bg. Change it on the Export tab if that is wrong."
  );
  return { patch, found, missing };
}
const DEFAULT_NEVER = [
  "Never use default Tailwind blue (#3B82F6) or any purple→blue gradient hero.",
  "Never write raw hex values in markup or components — every colour comes from a token.",
  "Never use a 3-column feature grid with generic icons. Alternate image/text, bento, or an asymmetric 60/40 split instead.",
  "Never add abstract blob SVGs, wave dividers, or dot-grid backgrounds.",
  "Never centre everything — vary alignment and spacing rhythm across sections.",
  "Never stack more than one attention-grabbing effect on a single page.",
  "Never invent a new colour, font, or spacing value that is not in this guide. Ask first."
];
const DEFAULT_ALWAYS = [
  "Always reference design tokens by name; if a value is missing from this guide, ask rather than inventing one.",
  "Always keep the one memorable move as the single loudest thing on the page.",
  "Always write mobile-first and check the layout at 375px before anything else.",
  "Always give interactive elements a visible :focus-visible state.",
  "Always use semantic HTML (header, nav, main, section, footer) over generic divs."
];
const DEFAULT_COLOR_USAGE = [
  "Accent is for CTAs, links and highlights only — never large background areas.",
  "Body text is always the text colour on the background colour, never a mid-grey.",
  "Secondary is for alternate sections and cards, to break up long pages.",
  "Backgrounds are off-white / off-black, never pure #FFFFFF or #000000."
];
function defaultGuide(siteName = "Untitled site", tier = "unknown") {
  return {
    schema: 1,
    meta: { siteName, tier, updatedAt: (/* @__PURE__ */ new Date()).toISOString() },
    brand: {
      adjectives: ["", "", ""],
      archetype: "marketing",
      audience: "",
      memorableMove: "",
      direction: ""
    },
    color: {
      bg: "#fafaf9",
      text: "#1c1917",
      secondary: "#e7e5e4",
      secondaryText: "#44403c",
      accent: "#b45309",
      accentContrast: "#ffffff",
      border: "#d6d3d1",
      muted: "#78716c",
      usage: [...DEFAULT_COLOR_USAGE]
    },
    type: {
      display: { family: "Fraunces", google: true, weights: [400, 700], fallback: "serif" },
      body: { family: "Work Sans", google: true, weights: [400, 600], fallback: "sans-serif" },
      scale: {
        xl: "clamp(2.2rem, 6vw, 3.8rem)",
        lg: "clamp(1.5rem, 3.5vw, 2.2rem)",
        md: "clamp(1.2rem, 2vw, 1.4rem)",
        base: "1rem",
        small: "0.875rem"
      },
      headingCase: "sentence",
      bodyLineHeight: "1.6",
      displayLineHeight: "1.15",
      maxLineLength: "65ch"
    },
    layout: {
      maxWidth: "72rem",
      sectionSpace: "clamp(4rem, 10vw, 8rem)",
      gutter: "clamp(1rem, 4vw, 2.5rem)",
      radius: "6px",
      gridNotes: "Mobile-first single column; two columns from 768px. Vary the rhythm — not every section is a centred stack.",
      sectionArchitecture: ""
    },
    components: {
      buttons: {
        variants: ["primary", "secondary", "ghost"],
        sizes: ["small", "default", "large"],
        states: "Hover darkens the fill by ~8%. Focus shows the focus ring, never removes the outline. Disabled drops to 50% opacity and loses the pointer cursor.",
        radius: "6px"
      },
      links: "Accent colour, underlined on hover, never underlined-by-default inside body copy.",
      forms: "Labels above inputs, never placeholder-only. 1px border in the border colour, accent border on focus. Errors in red below the field with plain-language text.",
      cards: "Secondary background, no drop shadow, radius from the token, generous internal padding.",
      nav: "Left logo, right links. Mobile: a toggle that reveals a full-width list.",
      footer: "Contact details, legal links, and nothing that belongs in the main navigation."
    },
    voice: {
      tone: "",
      headlineMaxWords: 8,
      ctaExamples: [],
      bannedWords: [
        "seamless",
        "cutting-edge",
        "revolutionary",
        "game-changing",
        "unlock",
        "elevate",
        "empower",
        "leverage"
      ]
    },
    motion: {
      duration: "200ms for UI, 600ms for entrances",
      easing: "ease-out for entrances, ease-in-out for state changes",
      reducedMotion: "Respect prefers-reduced-motion: reduce — disable all animation and transition, provide a static fallback for any effect.",
      effectBudget: "One effect moment per page. Everything else stays still."
    },
    imagery: {
      style: "",
      treatment: "No heavy filters. Consistent warmth across the set.",
      aspectRatios: "16:9 for wide, 4:5 for portrait, 1:1 for avatars.",
      altTextRule: 'Every image has alt text describing what it shows, not what it is ("timber staircase in the atrium", not "image1").'
    },
    a11y: {
      contrastMin: "4.5:1 for body text, 3:1 for large text and UI borders",
      focusRing: "2px solid accent, 3px offset — never removed",
      tapTarget: "44×44px minimum for anything tappable"
    },
    rules: { always: [...DEFAULT_ALWAYS], never: [...DEFAULT_NEVER] }
  };
}
function mergeGuide(base, patch) {
  var _a, _b, _c, _d;
  const section2 = (key) => {
    const incoming = patch[key];
    if (incoming === void 0 || incoming === null) return base[key];
    if (typeof incoming !== "object" || Array.isArray(incoming)) return incoming;
    return { ...base[key], ...incoming };
  };
  return {
    schema: 1,
    meta: section2("meta"),
    brand: section2("brand"),
    color: section2("color"),
    // `type` nests one level deeper (display / body / scale), so merge those too.
    type: {
      ...base.type,
      ...patch.type,
      display: { ...base.type.display, ...(_a = patch.type) == null ? void 0 : _a.display },
      body: { ...base.type.body, ...(_b = patch.type) == null ? void 0 : _b.body },
      scale: { ...base.type.scale, ...(_c = patch.type) == null ? void 0 : _c.scale }
    },
    layout: section2("layout"),
    components: {
      ...base.components,
      ...patch.components,
      buttons: { ...base.components.buttons, ...(_d = patch.components) == null ? void 0 : _d.buttons }
    },
    voice: section2("voice"),
    motion: section2("motion"),
    imagery: section2("imagery"),
    a11y: section2("a11y"),
    rules: section2("rules")
  };
}
function isGuideLike(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const keys = Object.keys(value);
  const known = [
    "schema",
    "meta",
    "brand",
    "color",
    "type",
    "layout",
    "components",
    "voice",
    "motion",
    "imagery",
    "a11y",
    "rules"
  ];
  return keys.some((key) => known.includes(key));
}
function isUsable(guide) {
  return Boolean(guide.meta.siteName.trim() && guide.color.accent && guide.type.body.family);
}
const BRIEF_PATH = ".shipstudio/styleguide/brief.md";
const DRAFT_PATH = ".shipstudio/styleguide/draft.json";
function buildBrief(input) {
  var _a, _b;
  const context = [
    input.siteName.trim() ? `Site name: ${input.siteName.trim()}` : null,
    input.description.trim() ? `What the site is:
${input.description.trim()}` : null,
    ((_a = input.existingTokens) == null ? void 0 : _a.trim()) ? `Design tokens already in the stylesheet — stay consistent with these unless they are clearly placeholders:
${input.existingTokens.trim()}` : null,
    ((_b = input.siteMd) == null ? void 0 : _b.trim()) ? `Existing SITE.md:
---
${input.siteMd.trim().slice(0, 4e3)}
---` : null
  ].filter(Boolean).join("\n\n");
  return `You are filling in a website style guide. Reply with ONE JSON object and nothing else — no prose before or after, no markdown code fence.

${context}

Produce this shape. Every field is optional; omit what you cannot decide well rather than padding it.

{
  "brand": {
    "adjectives": ["three", "single", "words"],
    "archetype": "marketing | architecture | agency | culture | other",
    "audience": "one sentence",
    "memorableMove": "the ONE distinctive choice this site is built around",
    "direction": "This site is X, Y and Z, expressed through <type>, <palette>, and <the memorable move>."
  },
  "color": {
    "bg": "#hex", "text": "#hex",
    "secondary": "#hex", "secondaryText": "#hex",
    "accent": "#hex", "accentContrast": "#hex",
    "border": "#hex", "muted": "#hex",
    "usage": ["where each colour may and may not be used"]
  },
  "type": {
    "display": { "family": "Google Font name", "google": true, "weights": [400, 700], "fallback": "serif" },
    "body":    { "family": "Google Font name", "google": true, "weights": [400, 600], "fallback": "sans-serif" },
    "headingCase": "sentence | title"
  },
  "voice": {
    "tone": "one sentence describing how this site sounds",
    "headlineMaxWords": 8,
    "ctaExamples": ["three or four button labels in this site's register"],
    "bannedWords": ["words this brand must never use"]
  },
  "imagery": { "style": "what the photography is of, and how it looks" },
  "rules": { "never": ["site-specific prohibitions, beyond the generic ones"] }
}

Constraints on your choices:
- Colour is 60/30/10: dominant background, secondary surfaces, one accent used only for CTAs, links and highlights.
- Backgrounds are off-white or off-black, never #FFFFFF or #000000.
- Never propose the default Tailwind blue (#3B82F6) or a purple-to-blue gradient.
- Body text on the background must reach a 4.5:1 contrast ratio. Check this.
- Fonts must be real Google Fonts families, spelled exactly as Google spells them, and the two must contrast with each other rather than being near-twins.
- adjectives are three plain words that a person would actually use, not marketing language.

Reply with the JSON object only.`;
}
function extractJson(text) {
  const trimmed = text.trim();
  if (!trimmed) return null;
  const candidates = [];
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenced) candidates.push(fenced[1]);
  const first = trimmed.indexOf("{");
  const last = trimmed.lastIndexOf("}");
  if (first !== -1 && last > first) candidates.push(trimmed.slice(first, last + 1));
  candidates.push(trimmed);
  for (const candidate of candidates) {
    try {
      return JSON.parse(candidate);
    } catch {
    }
  }
  return null;
}
function unwrapCliOutput(stdout) {
  const line2 = lastJsonLine(stdout);
  try {
    const envelope = JSON.parse(line2);
    if (typeof envelope.result === "string") return envelope.result;
  } catch {
  }
  return stdout;
}
async function draftWithClaude(shell, input) {
  if (!await commandExists(shell, "claude")) {
    return {
      ok: false,
      code: "no-cli",
      message: "The `claude` command isn't on Ship Studio's PATH. Use “Ask the agent instead” below — it hands the same brief to the terminal."
    };
  }
  const brief = buildBrief(input);
  const result = await shell.exec("claude", ["-p", brief, "--output-format", "json"], { timeout: 240 }).catch((error) => {
    return { stdout: "", stderr: error instanceof Error ? error.message : String(error), exit_code: 1 };
  });
  if (result.exit_code !== 0) {
    return {
      ok: false,
      code: "failed",
      message: result.stderr.trim() || "Claude exited without producing anything. Check that `claude` runs in your terminal, then try again."
    };
  }
  const parsed = extractJson(unwrapCliOutput(result.stdout));
  if (!isGuideLike(parsed)) {
    return {
      ok: false,
      code: "unparseable",
      message: "Claude replied, but not with a style guide. Try again, or add more detail to the description."
    };
  }
  return { ok: true, patch: parsed };
}
async function writeBriefForAgent(shell, input) {
  const brief = [
    "# Style guide brief",
    "",
    "Fill in the JSON below and write it to `.shipstudio/styleguide/draft.json`.",
    "Then tell me it is ready — the Style Guide plugin has an **Import draft** button that reads that file.",
    "",
    "---",
    "",
    buildBrief(input)
  ].join("\n");
  await writeFile(shell, BRIEF_PATH, brief);
  return `Read ${BRIEF_PATH} and follow it.`;
}
async function importAgentDraft(shell) {
  const text = await readFile(shell, DRAFT_PATH);
  if (text === null) {
    return {
      ok: false,
      code: "failed",
      message: `No draft yet at ${DRAFT_PATH}. Ask the agent in the terminal first, then press Import again.`
    };
  }
  const parsed = extractJson(text);
  if (!isGuideLike(parsed)) {
    return {
      ok: false,
      code: "unparseable",
      message: `${DRAFT_PATH} isn't a style guide draft. Ask the agent to rewrite it as a single JSON object.`
    };
  }
  return { ok: true, patch: parsed };
}
const STYLE_PRESETS = [
  {
    id: "modern-clean",
    label: "Modern & clean",
    blurb: "Space Grotesk + DM Sans · cool neutrals, deep teal accent",
    adjectives: ["precise", "calm", "current"],
    patch: {
      color: {
        bg: "#fbfbfa",
        text: "#101418",
        secondary: "#eef0f2",
        secondaryText: "#48525c",
        accent: "#0e7c7b",
        accentContrast: "#ffffff",
        border: "#dfe3e7",
        muted: "#6b7680"
      },
      type: {
        display: { family: "Space Grotesk", google: true, weights: [500, 700], fallback: "sans-serif" },
        body: { family: "DM Sans", google: true, weights: [400, 500], fallback: "sans-serif" }
      }
    }
  },
  {
    id: "elegant-refined",
    label: "Elegant & refined",
    blurb: "Fraunces + Work Sans · warm paper, bronze accent",
    adjectives: ["warm", "considered", "unhurried"],
    patch: {
      color: {
        bg: "#faf8f5",
        text: "#1f1b16",
        secondary: "#ece5da",
        secondaryText: "#5b5147",
        accent: "#8c5a3c",
        accentContrast: "#ffffff",
        border: "#ddd3c5",
        muted: "#7d7266"
      },
      type: {
        display: { family: "Fraunces", google: true, weights: [400, 600], fallback: "serif" },
        body: { family: "Work Sans", google: true, weights: [400, 600], fallback: "sans-serif" },
        scale: { xl: "clamp(2.4rem, 6vw, 4rem)", lg: "clamp(1.6rem, 3.5vw, 2.4rem)" }
      }
    }
  },
  {
    id: "bold-energetic",
    label: "Bold & energetic",
    blurb: "Archivo Black + Albert Sans · near-black, acid accent",
    adjectives: ["bold", "direct", "confident"],
    patch: {
      color: {
        bg: "#111111",
        text: "#f5f5f3",
        secondary: "#1d1d1d",
        secondaryText: "#b8b8b4",
        accent: "#d8f526",
        accentContrast: "#111111",
        border: "#2b2b2b",
        muted: "#8b8b87"
      },
      type: {
        display: { family: "Archivo Black", google: true, weights: [400], fallback: "sans-serif" },
        body: { family: "Albert Sans", google: true, weights: [400, 600], fallback: "sans-serif" },
        scale: {
          xl: "clamp(2.8rem, 9vw, 6rem)",
          lg: "clamp(1.8rem, 4.5vw, 3rem)"
        },
        displayLineHeight: "1.02"
      }
    }
  },
  {
    id: "warm-approachable",
    label: "Warm & approachable",
    blurb: "Poppins + Nunito Sans · cream, terracotta accent",
    adjectives: ["friendly", "clear", "human"],
    patch: {
      color: {
        bg: "#fffbf5",
        text: "#26201a",
        secondary: "#fdefdd",
        secondaryText: "#6b5847",
        accent: "#e07a3f",
        accentContrast: "#ffffff",
        border: "#f0dfc9",
        muted: "#8a7867"
      },
      type: {
        display: { family: "Poppins", google: true, weights: [500, 600], fallback: "sans-serif" },
        body: { family: "Nunito Sans", google: true, weights: [400, 600], fallback: "sans-serif" }
      },
      layout: { radius: "14px" },
      components: { buttons: { radius: "999px" } }
    }
  },
  {
    id: "editorial-cultural",
    label: "Editorial / cultural",
    blurb: "Unbounded + Figtree · newsprint grey, crimson accent",
    adjectives: ["expressive", "organised", "public"],
    patch: {
      color: {
        bg: "#f4f2ed",
        text: "#17171a",
        secondary: "#e2dfd6",
        secondaryText: "#4b4b52",
        accent: "#b3123c",
        accentContrast: "#ffffff",
        border: "#d5d1c6",
        muted: "#6f6f76"
      },
      type: {
        display: { family: "Unbounded", google: true, weights: [400, 700], fallback: "sans-serif" },
        body: { family: "Figtree", google: true, weights: [400, 600], fallback: "sans-serif" },
        scale: { xl: "clamp(2.6rem, 8vw, 5rem)" }
      }
    }
  }
];
function findPreset(id) {
  return STYLE_PRESETS.find((preset) => preset.id === id);
}
const ARCHETYPE_DEFAULTS = {
  marketing: {
    layout: {
      sectionArchitecture: [
        "Homepage, in order: hero (outcome headline + primary CTA) → social proof bar → problem, in their words → solution/features, benefit first → how it works, 3 steps max → testimonials with real names → pricing if applicable → FAQ of real objections → final CTA.",
        "CTA rhythm: hero, after features, after testimonials, and sticky in the nav.",
        "Features are alternating image/text rows, a bento grid, or a single-feature focus — never a 3-column icon grid."
      ].join("\n"),
      gridNotes: "Z-pattern on landing pages: logo top-left, nav CTA top-right, primary CTA bottom-right of the fold."
    },
    motion: { effectBudget: "Subtle. One effect moment; motion supports the CTA, never competes with it." },
    imagery: { style: "Product screenshots and real people. No stock handshakes, no abstract 3D shapes." }
  },
  architecture: {
    layout: {
      sectionArchitecture: [
        "The project index IS the homepage (or one breath of hero, then the index): a large-image 2-col/1-col grid with 4–8rem gaps, alternating editorial rows, or a text-only list that reveals an image on hover.",
        "Case study template, repeated: full-bleed lead image → project facts in small tabular type (year, location, program, status) → narrative paragraphs interleaved with images at varying widths → next-project link."
      ].join("\n"),
      gridNotes: "Whitespace is a material — 8–12rem section padding on desktop is normal. Pick a 12-column grid and let images break it deliberately: one full-bleed per case study."
    },
    motion: { effectBudget: "Almost none. Quiet fades at most; the work is the event." },
    imagery: {
      style: "Photography is the site. Consistent treatment across the whole set — all colour or all muted, never mixed filters.",
      aspectRatios: "Generous and varied. Never crop a building to a square without a reason."
    },
    components: {
      nav: "Minimal — wordmark and a short list. One typographic gesture (all-lowercase OR letterspaced caps), not both."
    }
  },
  agency: {
    layout: {
      sectionArchitecture: [
        "Homepage: one oversized positioning statement → selected work (3–6 pieces) → capabilities as plain text, no icon grid → client list as a typographic block → contact CTA.",
        "Work index: big hover-reactive rows or an irregular grid, with hover states that actually do something (image reveal, colour flip).",
        "Case study: challenge → approach → outcome with real numbers, big imagery between short text blocks, team credits."
      ].join("\n"),
      gridNotes: "Grid-breaking is expected: overlap, diagonals, sticky elements, the occasional horizontal-scroll section with an obvious affordance."
    },
    motion: {
      effectBudget: "Motion is identity here. Pick a coherent set — page transitions, staggered reveals, one statement effect — not all of them. Work images stay clean."
    },
    imagery: { style: "The work itself, presented large and uncropped. A typographic hero with no image is a legitimate choice." }
  },
  culture: {
    layout: {
      sectionArchitecture: [
        "Events are structured data before they are design: title · date(s) · time · venue/room · price · ticket link · image · blurb. Design the event card once and reuse it everywhere.",
        `Homepage: current/next event as a poster-style hero → "What's on" (next 3–6 events, date-led cards) → visit block (hours, address, tickets) → newsletter → footer with the boring-but-vital info.`,
        "Programme page: chronological list grouped by date; list view beats grid when times matter.",
        'Event detail: hero image → essentials table (when/where/price/tickets) ABOVE the description → prominent ticket CTA → "more like this".',
        'A "plan your visit" page that never hides: hours, admission, address, transit, accessibility.'
      ].join("\n"),
      gridNotes: "Poster energy in the heroes, timetable clarity in the structure. Dates are typographic objects: big day numbers, small month caps."
    },
    motion: { effectBudget: "One poster-scale moment on the hero. Programme listings stay perfectly still and scannable." },
    imagery: { style: "Production and exhibition photography, credited. Season-based colour is welcome; keep one constant anchor in nav and footer so wayfinding survives it." }
  },
  other: {}
};
function clean(values) {
  return values.map((value) => value.trim()).filter(Boolean);
}
function bullets(values, empty = "_Not specified._") {
  const items = clean(values);
  return items.length ? items.map((item) => `- ${item}`).join("\n") : empty;
}
function line(label, value) {
  return value.trim() ? `- **${label}:** ${value.trim()}` : null;
}
function section(...lines) {
  return lines.filter((value) => Boolean(value)).join("\n");
}
function prose(value) {
  const lines = clean(value.split("\n"));
  if (lines.length === 0) return "";
  if (lines.length === 1) return lines[0];
  return lines.map((item) => `- ${item.replace(/^[-•]\s*/, "")}`).join("\n");
}
function describeFont(font) {
  const weights = font.weights.length ? ` (weights ${font.weights.join(", ")})` : "";
  const source = font.google ? "Google Fonts" : "self-hosted / system";
  return `\`${fontStack(font.family, font.fallback)}\`${weights} — ${source}`;
}
function buildTokenBlock(guide) {
  const { color, type, layout } = guide;
  const display2 = fontStack(type.display.family, type.display.fallback);
  const body = fontStack(type.body.family, type.body.fallback);
  if (guide.meta.tier === "tier2") {
    return [
      ":root {",
      "  /* 60% — dominant */",
      `  --background: ${color.bg};`,
      `  --foreground: ${color.text};`,
      "  /* 30% — secondary sections and cards */",
      `  --secondary: ${color.secondary};`,
      `  --secondary-foreground: ${color.secondaryText};`,
      "  /* 10% — CTAs, links, highlights */",
      `  --accent: ${color.accent};`,
      `  --accent-foreground: ${color.accentContrast};`,
      "  /* supporting */",
      `  --border: ${color.border};`,
      `  --muted: ${color.muted};`,
      `  --radius: ${layout.radius};`,
      "}",
      "",
      "@theme inline {",
      "  --color-background: var(--background);",
      "  --color-foreground: var(--foreground);",
      "  --color-secondary: var(--secondary);",
      "  --color-secondary-foreground: var(--secondary-foreground);",
      "  --color-accent: var(--accent);",
      "  --color-accent-foreground: var(--accent-foreground);",
      "  --color-border: var(--border);",
      "  --color-muted: var(--muted);",
      "  --font-body: var(--font-body);",
      "  --font-display: var(--font-display, var(--font-body));",
      "}",
      "",
      `/* Fonts are loaded with next/font in layout.tsx and exposed as`,
      `   --font-display (${type.display.family}) and --font-body (${type.body.family}). */`
    ].join("\n");
  }
  return [
    ":root {",
    "  /* 60% — dominant (page background + main text) */",
    `  --color-bg: ${color.bg};`,
    `  --color-text: ${color.text};`,
    "",
    "  /* 30% — secondary (alternate sections, cards) */",
    `  --color-secondary: ${color.secondary};`,
    `  --color-secondary-text: ${color.secondaryText};`,
    "",
    "  /* 10% — accent (CTAs, links, highlights) */",
    `  --color-accent: ${color.accent};`,
    `  --color-accent-contrast: ${color.accentContrast};`,
    "",
    "  /* supporting */",
    `  --color-border: ${color.border};`,
    `  --color-muted: ${color.muted};`,
    "",
    "  /* Typography */",
    `  --font-display: ${display2};`,
    `  --font-body: ${body};`,
    "",
    "  /* Fluid type scale */",
    `  --text-xl: ${type.scale.xl};`,
    `  --text-lg: ${type.scale.lg};`,
    `  --text-md: ${type.scale.md};`,
    `  --text-base: ${type.scale.base};`,
    `  --text-small: ${type.scale.small};`,
    "",
    "  /* Spacing rhythm */",
    `  --space-section: ${layout.sectionSpace};`,
    `  --space-gutter: ${layout.gutter};`,
    `  --max-width: ${layout.maxWidth};`,
    `  --radius: ${layout.radius};`,
    "}"
  ].join("\n");
}
function tierLabel(tier) {
  if (tier === "tier2") return "Tier 2 — Next.js + Tailwind";
  if (tier === "tier1") return "Tier 1 — static HTML/CSS/JS";
  return "not detected — the token names below assume Tier 1 (static)";
}
function buildGuide(guide) {
  const { meta, brand, color, type, layout, components, voice, motion, imagery, a11y, rules } = guide;
  const adjectives = clean(brand.adjectives);
  const fontLink = googleFontsLinkTag(
    [type.display, type.body].filter((font) => font.google && font.family.trim()).map((font) => ({ family: font.family, weights: font.weights }))
  );
  const colorRows = [
    ["`bg`", color.bg, "Page background. 60% of the surface."],
    ["`text`", color.text, "Body text on the background."],
    ["`secondary`", color.secondary, "Alternate sections and cards. 30%."],
    ["`secondary-text`", color.secondaryText, "Text on the secondary surface."],
    ["`accent`", color.accent, "CTAs, links, highlights. 10% — never a large area."],
    ["`accent-contrast`", color.accentContrast, "Text/icons placed on the accent."],
    ["`border`", color.border, "Hairlines, input borders, dividers."],
    ["`muted`", color.muted, "Captions, metadata, disabled text."]
  ];
  const typeRows = [
    ["`--text-xl`", type.scale.xl, "h1"],
    ["`--text-lg`", type.scale.lg, "h2"],
    ["`--text-md`", type.scale.md, "h3 and lead paragraphs"],
    ["`--text-base`", type.scale.base, "body"],
    ["`--text-small`", type.scale.small, "captions, metadata"]
  ];
  return `# Style guide — ${meta.siteName}

> This file is the design contract for this website. It was generated by the
> Ship Studio **Style Guide** plugin on ${meta.updatedAt.slice(0, 10)}.

## How to use this file

You are building or editing this website. Treat everything below as binding.

1. Use the design tokens by name. Never introduce a colour, font, size or
   spacing value that is not defined here.
2. Follow the **Always** and **Never** lists exactly — they matter more than
   your own defaults.
3. If something you need is genuinely missing from this guide, **ask** instead
   of inventing it, and offer to add the decision here afterwards.
4. When you finish a change, check it against the **Never** list before saying
   you are done.

Project tier: ${tierLabel(meta.tier)}.

## Brand

${section(
    adjectives.length ? `- **Three adjectives:** ${adjectives.join(", ")}` : null,
    line("Archetype", brand.archetype),
    line("Audience", brand.audience),
    line("Direction", brand.direction),
    line("The one memorable move", brand.memorableMove)
  ) || "_Not specified._"}

${brand.memorableMove.trim() ? "Everything else on the page stays quieter than the memorable move. It is the single loudest thing, and there is only one of it." : ""}

## Colour

A 60 / 30 / 10 palette: 60% background, 30% secondary surfaces, 10% accent.

| Token | Value | Role |
|---|---|---|
${colorRows.map(([token, value, role]) => `| ${token} | \`${value}\` | ${role} |`).join("\n")}

**Usage rules**

${bullets(color.usage)}

## Typography

- **Display / headings:** ${describeFont(type.display)}
- **Body:** ${describeFont(type.body)}
${fontLink ? `
Load them with:

\`\`\`html
${fontLink}
\`\`\`
` : ""}
| Token | Value | Used for |
|---|---|---|
${typeRows.map(([token, value, role]) => `| ${token} | \`${value}\` | ${role} |`).join("\n")}

${section(
    line("Heading case", type.headingCase === "sentence" ? "Sentence case — only the first word and proper nouns are capitalised." : "Title Case — capitalise the principal words."),
    line("Body line height", type.bodyLineHeight),
    line("Display line height", type.displayLineHeight),
    line("Maximum line length", `${type.maxLineLength} — paragraphs never run the full container width.`)
  )}

## Layout

${section(
    line("Content max width", layout.maxWidth),
    line("Vertical section rhythm", layout.sectionSpace),
    line("Horizontal gutter", layout.gutter),
    line("Corner radius", layout.radius)
  )}

${layout.gridNotes.trim() ? `**Grid and rhythm**

${prose(layout.gridNotes)}
` : ""}
${layout.sectionArchitecture.trim() ? `**Section architecture**

${prose(layout.sectionArchitecture)}
` : ""}
## Components

**Buttons**

${section(
    line("Variants", components.buttons.variants.join(", ")),
    line("Sizes", components.buttons.sizes.join(", ")),
    line("Radius", components.buttons.radius),
    line("States", components.buttons.states)
  ) || "_Not specified._"}

**Everything else**

${section(
    line("Links", components.links),
    line("Forms", components.forms),
    line("Cards", components.cards),
    line("Navigation", components.nav),
    line("Footer", components.footer)
  )}

## Voice and tone

${section(
    line("Tone", voice.tone),
    line("Headline length", `${voice.headlineMaxWords} words maximum.`)
  )}

${clean(voice.ctaExamples).length ? `**Calls to action — use these, or write in this register**

${bullets(voice.ctaExamples)}
` : ""}
${clean(voice.bannedWords).length ? `**Banned words** — never use these, in any form:

${clean(voice.bannedWords).map((word) => `\`${word}\``).join(", ")}
` : ""}
## Motion, imagery and accessibility

**Motion**

${section(
    line("Duration", motion.duration),
    line("Easing", motion.easing),
    line("Effect budget", motion.effectBudget),
    line("Reduced motion", motion.reducedMotion)
  )}

**Imagery**

${section(
    line("Style", imagery.style),
    line("Treatment", imagery.treatment),
    line("Aspect ratios", imagery.aspectRatios),
    line("Alt text", imagery.altTextRule)
  )}

**Accessibility**

${section(
    line("Minimum contrast", a11y.contrastMin),
    line("Focus ring", a11y.focusRing),
    line("Tap targets", a11y.tapTarget)
  )}

## Always

${bullets(rules.always, "_No rules added._")}

## Never

${bullets(rules.never, "_No rules added._")}

## Design tokens

Paste into ${meta.tier === "tier2" ? "`app/globals.css`" : "`css/style.css`"}. Every colour, size and spacing value in the site comes from here — nothing is hard-coded downstream.

\`\`\`css
${buildTokenBlock(guide)}
\`\`\`
`;
}
function buildPrompt(guide) {
  return `Below is the style guide for the website "${guide.meta.siteName}". Read all of it before you write any markup, CSS, or copy. Follow it exactly — the Always and Never lists override your own defaults. If something you need is missing, ask me rather than inventing a value.

---

${buildGuide(guide)}`;
}
const POINTER_LINE = "Read `STYLEGUIDE.md` in the project root before making any visual, layout, or copy decision. It is binding.";
function parseHex(input) {
  const hex = input.trim().replace(/^#/, "");
  if (/^[0-9a-f]{3}$/i.test(hex)) {
    return {
      r: parseInt(hex[0] + hex[0], 16),
      g: parseInt(hex[1] + hex[1], 16),
      b: parseInt(hex[2] + hex[2], 16)
    };
  }
  if (/^[0-9a-f]{6}$/i.test(hex)) {
    return {
      r: parseInt(hex.slice(0, 2), 16),
      g: parseInt(hex.slice(2, 4), 16),
      b: parseInt(hex.slice(4, 6), 16)
    };
  }
  return null;
}
function luminance({ r, g, b }) {
  const channel = (value) => {
    const v = value / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}
function contrastRatio(foreground, background) {
  const fg = parseHex(foreground);
  const bg = parseHex(background);
  if (!fg || !bg) return null;
  const lighter = Math.max(luminance(fg), luminance(bg));
  const darker = Math.min(luminance(fg), luminance(bg));
  return (lighter + 0.05) / (darker + 0.05);
}
function verdict(ratio) {
  if (ratio === null) return "unknown";
  if (ratio >= 4.5) return "pass";
  if (ratio >= 3) return "large-only";
  return "fail";
}
function formatRatio(ratio) {
  return ratio === null ? "—" : `${ratio.toFixed(1)}:1`;
}
function readableOn(background) {
  const rgb = parseHex(background);
  if (!rgb) return "#000000";
  return luminance(rgb) > 0.45 ? "#000000" : "#ffffff";
}
const ShipReact$3 = window.__SHIPSTUDIO_REACT__;
const HEADLINE = "A quiet building, precisely made";
const BODY = "Body copy sits at the base size with the line height from the guide. It should stay comfortable to read at this measure — if it does not, the scale or the line length needs another look.";
function Preview({ guide }) {
  const theme = useTheme();
  const { color, type, layout, components } = guide;
  const displayStack = fontStack(type.display.family, type.display.fallback);
  const bodyStack = fontStack(type.body.family, type.body.fallback);
  const fontUrl = googleFontsUrl(
    [type.display, type.body].filter((font) => font.google && font.family.trim()).map((font) => ({ family: font.family, weights: font.weights }))
  );
  useEffect(() => {
    if (!fontUrl) return;
    loadPreviewFonts(
      [type.display, type.body].filter((font) => font.google && font.family.trim()).map((font) => ({ family: font.family, weights: font.weights }))
    );
  }, [fontUrl]);
  const [fontsMissing, setFontsMissing] = useState(false);
  useEffect(() => {
    let cancelled = false;
    if (!fontUrl) {
      setFontsMissing(false);
      return;
    }
    const families = [type.display, type.body].filter((font) => font.google).map((font) => font.family);
    const timer = setTimeout(async () => {
      const results = await Promise.all(families.map((family) => fontIsAvailable(family)));
      if (!cancelled) setFontsMissing(results.some((available) => !available));
    }, 900);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [fontUrl]);
  return /* @__PURE__ */ ShipReact$3.createElement("div", null, fontsMissing ? /* @__PURE__ */ ShipReact$3.createElement(
    "div",
    {
      className: "styleg-preview-warning",
      style: { background: theme.bgTertiary, color: theme.textMuted, border: `1px solid ${theme.border}` }
    },
    "Font preview unavailable — this webview could not reach fonts.googleapis.com. The families are still recorded correctly and will appear in the exported guide."
  ) : null, /* @__PURE__ */ ShipReact$3.createElement("div", { className: "styleg-preview", style: { border: `1px solid ${theme.border}` } }, /* @__PURE__ */ ShipReact$3.createElement(
    "div",
    {
      className: "styleg-preview-block styleg-specimen",
      style: { background: color.bg, color: color.text, fontFamily: bodyStack }
    },
    /* @__PURE__ */ ShipReact$3.createElement("div", { className: "meta" }, "h1 · --text-xl"),
    /* @__PURE__ */ ShipReact$3.createElement(
      "h1",
      {
        style: {
          fontFamily: displayStack,
          fontSize: type.scale.xl,
          lineHeight: type.displayLineHeight,
          fontWeight: type.display.weights.includes(700) ? 700 : type.display.weights[0] ?? 400,
          letterSpacing: "-0.01em"
        }
      },
      applyCase(HEADLINE, guide)
    ),
    /* @__PURE__ */ ShipReact$3.createElement("div", { className: "meta", style: { marginTop: 14 } }, "h2 · --text-lg"),
    /* @__PURE__ */ ShipReact$3.createElement(
      "h2",
      {
        style: {
          fontFamily: displayStack,
          fontSize: type.scale.lg,
          lineHeight: type.displayLineHeight
        }
      },
      applyCase("Selected work", guide)
    ),
    /* @__PURE__ */ ShipReact$3.createElement("div", { className: "meta", style: { marginTop: 14 } }, "h3 · --text-md"),
    /* @__PURE__ */ ShipReact$3.createElement("h3", { style: { fontFamily: displayStack, fontSize: type.scale.md, lineHeight: 1.3 } }, applyCase("How we work", guide)),
    /* @__PURE__ */ ShipReact$3.createElement("div", { className: "meta", style: { marginTop: 14 } }, "body · --text-base"),
    /* @__PURE__ */ ShipReact$3.createElement(
      "p",
      {
        style: {
          fontSize: type.scale.base,
          lineHeight: type.bodyLineHeight,
          maxWidth: type.maxLineLength
        }
      },
      BODY,
      " ",
      /* @__PURE__ */ ShipReact$3.createElement("a", { href: "#", style: { color: color.accent }, onClick: (event) => event.preventDefault() }, "An inline link"),
      " ",
      "sits in the accent colour."
    ),
    /* @__PURE__ */ ShipReact$3.createElement("p", { style: { fontSize: type.scale.small, color: color.muted, marginBottom: 16 } }, "Small text and metadata use the muted colour."),
    /* @__PURE__ */ ShipReact$3.createElement("div", { className: "styleg-sample-row", style: { marginBottom: 14 } }, components.buttons.variants.slice(0, 4).map((variant, index) => /* @__PURE__ */ ShipReact$3.createElement(SampleButton, { key: variant, guide, variant, rank: index })), /* @__PURE__ */ ShipReact$3.createElement(SampleButton, { guide, variant: "disabled", rank: 0, disabled: true })),
    /* @__PURE__ */ ShipReact$3.createElement("div", { className: "styleg-sample-row", style: { marginBottom: 16 } }, components.buttons.sizes.slice(0, 3).map((size, index) => /* @__PURE__ */ ShipReact$3.createElement(
      SampleButton,
      {
        key: size,
        guide,
        variant: size,
        rank: 0,
        scale: [0.85, 1, 1.18][index] ?? 1
      }
    ))),
    /* @__PURE__ */ ShipReact$3.createElement(
      "div",
      {
        style: {
          background: color.secondary,
          color: color.secondaryText,
          borderRadius: layout.radius,
          padding: 14,
          marginBottom: 14
        }
      },
      /* @__PURE__ */ ShipReact$3.createElement("strong", { style: { fontFamily: displayStack, display: "block", marginBottom: 4 } }, applyCase("A card on the secondary surface", guide)),
      /* @__PURE__ */ ShipReact$3.createElement("span", { style: { fontSize: type.scale.small, lineHeight: type.bodyLineHeight } }, "Cards, alternate sections and pull-quotes live on the 30% colour.")
    ),
    /* @__PURE__ */ ShipReact$3.createElement("label", { style: { fontSize: type.scale.small, display: "block", marginBottom: 4 } }, "Email address"),
    /* @__PURE__ */ ShipReact$3.createElement(
      "input",
      {
        readOnly: true,
        value: "you@example.com",
        style: {
          width: "100%",
          boxSizing: "border-box",
          padding: "8px 10px",
          borderRadius: layout.radius,
          border: `1px solid ${color.border}`,
          background: color.bg,
          color: color.text,
          fontFamily: bodyStack,
          fontSize: type.scale.base
        }
      }
    )
  )), /* @__PURE__ */ ShipReact$3.createElement(SectionLabel, null, "Palette"), /* @__PURE__ */ ShipReact$3.createElement("div", { className: "styleg-swatch-grid" }, [
    ["bg", color.bg, "60%"],
    ["text", color.text, ""],
    ["secondary", color.secondary, "30%"],
    ["secondary-text", color.secondaryText, ""],
    ["accent", color.accent, "10%"],
    ["accent-contrast", color.accentContrast, ""],
    ["border", color.border, ""],
    ["muted", color.muted, ""]
  ].map(([name2, value, share]) => /* @__PURE__ */ ShipReact$3.createElement(
    "div",
    {
      key: name2,
      className: "styleg-swatch",
      style: {
        background: value,
        color: readableOn(value),
        border: `1px solid ${theme.border}`
      }
    },
    /* @__PURE__ */ ShipReact$3.createElement("b", null, name2, share ? ` · ${share}` : ""),
    /* @__PURE__ */ ShipReact$3.createElement("code", null, value)
  ))), /* @__PURE__ */ ShipReact$3.createElement(SectionLabel, null, "Contrast"), /* @__PURE__ */ ShipReact$3.createElement("div", { className: "styleg-ratio-list" }, /* @__PURE__ */ ShipReact$3.createElement(Ratio, { label: "text on bg", foreground: color.text, background: color.bg, needs: 4.5 }), /* @__PURE__ */ ShipReact$3.createElement(
    Ratio,
    {
      label: "secondary-text on secondary",
      foreground: color.secondaryText,
      background: color.secondary,
      needs: 4.5
    }
  ), /* @__PURE__ */ ShipReact$3.createElement(
    Ratio,
    {
      label: "accent-contrast on accent",
      foreground: color.accentContrast,
      background: color.accent,
      needs: 4.5
    }
  ), /* @__PURE__ */ ShipReact$3.createElement(Ratio, { label: "accent on bg", foreground: color.accent, background: color.bg, needs: 4.5 }), /* @__PURE__ */ ShipReact$3.createElement(Ratio, { label: "muted on bg", foreground: color.muted, background: color.bg, needs: 4.5 }), /* @__PURE__ */ ShipReact$3.createElement(Ratio, { label: "border on bg", foreground: color.border, background: color.bg, needs: 3, advisory: true })), /* @__PURE__ */ ShipReact$3.createElement(SectionLabel, null, "Rhythm"), /* @__PURE__ */ ShipReact$3.createElement(
    "div",
    {
      className: "styleg-rhythm",
      style: { background: theme.bgSecondary, color: theme.textMuted, border: `1px solid ${theme.border}` }
    },
    /* @__PURE__ */ ShipReact$3.createElement("div", { className: "styleg-rhythm-bar" }, /* @__PURE__ */ ShipReact$3.createElement("div", { style: { background: theme.bgTertiary, flex: "0 0 14%" }, title: "gutter" }), /* @__PURE__ */ ShipReact$3.createElement("div", { style: { background: theme.accent, opacity: 0.35, flex: "1 1 auto" }, title: "content" }), /* @__PURE__ */ ShipReact$3.createElement("div", { style: { background: theme.bgTertiary, flex: "0 0 14%" }, title: "gutter" })),
    /* @__PURE__ */ ShipReact$3.createElement("div", null, "max-width ", layout.maxWidth, " · gutter ", layout.gutter),
    /* @__PURE__ */ ShipReact$3.createElement("div", null, "section rhythm ", layout.sectionSpace, " · radius ", layout.radius)
  ));
}
function SectionLabel({ children }) {
  const theme = useTheme();
  return /* @__PURE__ */ ShipReact$3.createElement("div", { className: "styleg-section-title", style: { color: theme.textMuted } }, children);
}
function Ratio({
  label,
  foreground,
  background,
  needs,
  advisory
}) {
  const theme = useTheme();
  const ratio = contrastRatio(foreground, background);
  const result = ratio === null ? "unknown" : ratio >= needs ? "pass" : verdict(ratio);
  const dot = advisory ? theme.textMuted : result === "pass" ? theme.success : result === "large-only" ? "var(--warning, #f59e0b)" : result === "fail" ? theme.error : theme.textMuted;
  return /* @__PURE__ */ ShipReact$3.createElement("div", { className: "styleg-ratio-row", style: { color: theme.textSecondary } }, /* @__PURE__ */ ShipReact$3.createElement("span", { className: "styleg-ratio-dot", style: { background: dot } }), /* @__PURE__ */ ShipReact$3.createElement("code", null, formatRatio(ratio)), /* @__PURE__ */ ShipReact$3.createElement("span", { style: { color: theme.textMuted } }, label, " · ", advisory ? `${needs}:1 if it outlines an input` : `needs ${needs}:1`));
}
function SampleButton({
  guide,
  variant,
  rank,
  scale = 1,
  disabled
}) {
  const { color, type, components } = guide;
  const base = {
    borderRadius: components.buttons.radius,
    padding: `${Math.round(8 * scale)}px ${Math.round(16 * scale)}px`,
    fontSize: `calc(${type.scale.base} * ${0.94 * scale})`,
    fontFamily: fontStack(type.body.family, type.body.fallback),
    fontWeight: 600,
    cursor: "default",
    border: "1px solid transparent",
    opacity: disabled ? 0.5 : 1
  };
  const style = rank === 0 ? { ...base, background: color.accent, color: color.accentContrast } : rank === 1 ? { ...base, background: "transparent", color: color.text, borderColor: color.border } : { ...base, background: "transparent", color: color.accent };
  return /* @__PURE__ */ ShipReact$3.createElement("button", { type: "button", style, disabled, onClick: (event) => event.preventDefault() }, applyCase(variant, guide));
}
function applyCase(text, guide) {
  if (guide.type.headingCase !== "title") {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }
  const small = /* @__PURE__ */ new Set(["a", "an", "the", "and", "or", "but", "on", "in", "at", "to", "of", "with"]);
  return text.split(" ").map(
    (word, index) => index > 0 && small.has(word.toLowerCase()) ? word.toLowerCase() : word.charAt(0).toUpperCase() + word.slice(1)
  ).join(" ");
}
const ShipReact$2 = window.__SHIPSTUDIO_REACT__;
function SectionTitle({ children }) {
  const theme = useTheme();
  return /* @__PURE__ */ ShipReact$2.createElement("div", { className: "styleg-section-title", style: { color: theme.textMuted } }, children);
}
function Note({
  children,
  tone = "info"
}) {
  const theme = useTheme();
  const border = tone === "error" ? theme.error : tone === "warn" ? "var(--warning, #f59e0b)" : theme.border;
  return /* @__PURE__ */ ShipReact$2.createElement(
    "div",
    {
      className: "styleg-note",
      style: {
        background: theme.bgSecondary,
        color: theme.textSecondary,
        border: `1px solid ${border}`
      }
    },
    children
  );
}
function Field({
  label,
  hint,
  children
}) {
  const theme = useTheme();
  return /* @__PURE__ */ ShipReact$2.createElement("div", { className: "styleg-field" }, /* @__PURE__ */ ShipReact$2.createElement("label", { className: "styleg-label", style: { color: theme.textMuted } }, label), children, hint ? /* @__PURE__ */ ShipReact$2.createElement("p", { className: "styleg-hint", style: { color: theme.textMuted } }, hint) : null);
}
function inputStyle(theme) {
  return {
    background: theme.bgSecondary,
    color: theme.textPrimary,
    border: `1px solid ${theme.border}`
  };
}
function TextInput({
  value,
  onChange,
  placeholder,
  mono: mono2
}) {
  const theme = useTheme();
  return /* @__PURE__ */ ShipReact$2.createElement(
    "input",
    {
      className: `styleg-input${mono2 ? " mono" : ""}`,
      style: inputStyle(theme),
      value,
      placeholder,
      spellCheck: false,
      onChange: (event) => onChange(event.target.value)
    }
  );
}
function TextArea({
  value,
  onChange,
  placeholder,
  rows = 3
}) {
  const theme = useTheme();
  return /* @__PURE__ */ ShipReact$2.createElement(
    "textarea",
    {
      className: "styleg-textarea",
      style: inputStyle(theme),
      value,
      rows,
      placeholder,
      onChange: (event) => onChange(event.target.value)
    }
  );
}
function NumberInput({
  value,
  onChange,
  min = 1,
  max = 40
}) {
  const theme = useTheme();
  return /* @__PURE__ */ ShipReact$2.createElement(
    "input",
    {
      type: "number",
      className: "styleg-input",
      style: inputStyle(theme),
      value,
      min,
      max,
      onChange: (event) => {
        const next = Number(event.target.value);
        if (Number.isFinite(next)) onChange(next);
      }
    }
  );
}
function Select({
  value,
  options,
  onChange
}) {
  const theme = useTheme();
  return /* @__PURE__ */ ShipReact$2.createElement(
    "select",
    {
      className: "styleg-select",
      style: inputStyle(theme),
      value,
      onChange: (event) => onChange(event.target.value)
    },
    options.map((option) => /* @__PURE__ */ ShipReact$2.createElement("option", { key: option.value, value: option.value }, option.label))
  );
}
function verdictColor(theme, ratio) {
  const result = verdict(ratio);
  if (result === "pass") return theme.success;
  if (result === "large-only") return "var(--warning, #f59e0b)";
  if (result === "fail") return theme.error;
  return theme.textMuted;
}
function ColorField({
  label,
  value,
  onChange,
  against,
  againstLabel,
  hint,
  advisory
}) {
  const theme = useTheme();
  const ratio = against ? contrastRatio(value, against) : null;
  const isHex = /^#?[0-9a-f]{3}([0-9a-f]{3})?$/i.test(value.trim());
  return /* @__PURE__ */ ShipReact$2.createElement(Field, { label, hint }, /* @__PURE__ */ ShipReact$2.createElement("div", { className: "styleg-color-row" }, /* @__PURE__ */ ShipReact$2.createElement(
    "input",
    {
      type: "color",
      className: "styleg-swatch-input",
      value: isHex ? normaliseHex(value) : "#000000",
      onChange: (event) => onChange(event.target.value),
      title: `Pick ${label.toLowerCase()}`
    }
  ), /* @__PURE__ */ ShipReact$2.createElement(
    "input",
    {
      className: "styleg-input mono",
      style: inputStyle(theme),
      value,
      spellCheck: false,
      onChange: (event) => onChange(event.target.value)
    }
  ), against ? /* @__PURE__ */ ShipReact$2.createElement(
    "span",
    {
      className: "styleg-contrast",
      style: { color: advisory ? theme.textMuted : verdictColor(theme, ratio) },
      title: `Contrast against ${againstLabel ?? "the paired colour"}`
    },
    formatRatio(ratio)
  ) : null));
}
function normaliseHex(input) {
  const hex = input.trim().replace(/^#/, "");
  if (hex.length === 3) {
    return `#${hex[0]}${hex[0]}${hex[1]}${hex[1]}${hex[2]}${hex[2]}`;
  }
  return `#${hex}`;
}
function ChipList({
  label,
  values,
  onChange,
  placeholder,
  hint
}) {
  const theme = useTheme();
  const [draft, setDraft] = useState("");
  const add = () => {
    const text = draft.trim();
    if (!text) return;
    if (!values.includes(text)) onChange([...values, text]);
    setDraft("");
  };
  return /* @__PURE__ */ ShipReact$2.createElement(Field, { label, hint }, values.length ? /* @__PURE__ */ ShipReact$2.createElement("div", { className: "styleg-chips" }, values.map((item, index) => /* @__PURE__ */ ShipReact$2.createElement(
    "span",
    {
      key: `${item}-${index}`,
      className: "styleg-chip",
      style: { background: theme.bgTertiary, color: theme.textSecondary }
    },
    /* @__PURE__ */ ShipReact$2.createElement("span", null, item),
    /* @__PURE__ */ ShipReact$2.createElement(
      "button",
      {
        type: "button",
        title: "Remove",
        onClick: () => onChange(values.filter((_, i) => i !== index))
      },
      "✕"
    )
  ))) : null, /* @__PURE__ */ ShipReact$2.createElement("div", { className: "styleg-row" }, /* @__PURE__ */ ShipReact$2.createElement(
    "input",
    {
      className: "styleg-input",
      style: inputStyle(theme),
      value: draft,
      placeholder: placeholder ?? "Add one and press Enter",
      spellCheck: false,
      onChange: (event) => setDraft(event.target.value),
      onKeyDown: (event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          add();
        }
      }
    }
  ), /* @__PURE__ */ ShipReact$2.createElement(
    "button",
    {
      type: "button",
      className: "styleg-btn",
      style: { background: theme.bgTertiary, color: theme.textSecondary },
      onClick: add,
      disabled: !draft.trim()
    },
    "Add"
  )));
}
const WEIGHT_OPTIONS = [300, 400, 500, 600, 700, 800, 900];
function FontPicker({
  label,
  value,
  onChange,
  hint
}) {
  const theme = useTheme();
  const listId = `styleg-fonts-${label.replace(/\s+/g, "-").toLowerCase()}`;
  const toggleWeight = (weight) => {
    const next = value.weights.includes(weight) ? value.weights.filter((item) => item !== weight) : [...value.weights, weight].sort((a, b) => a - b);
    onChange({ ...value, weights: next.length ? next : [400] });
  };
  return /* @__PURE__ */ ShipReact$2.createElement(Field, { label, hint }, /* @__PURE__ */ ShipReact$2.createElement("div", { className: "styleg-row" }, /* @__PURE__ */ ShipReact$2.createElement(
    "input",
    {
      className: "styleg-input",
      style: inputStyle(theme),
      list: listId,
      value: value.family,
      spellCheck: false,
      placeholder: "Family name",
      onChange: (event) => {
        const family = event.target.value;
        const known = GOOGLE_FONTS.find(
          (entry) => entry.family.toLowerCase() === family.trim().toLowerCase()
        );
        onChange(
          known ? { family: known.family, google: true, weights: known.weights, fallback: known.fallback } : { ...value, family }
        );
      }
    }
  ), /* @__PURE__ */ ShipReact$2.createElement("datalist", { id: listId }, GOOGLE_FONTS.map((entry) => /* @__PURE__ */ ShipReact$2.createElement("option", { key: entry.family, value: entry.family }))), /* @__PURE__ */ ShipReact$2.createElement(
    "input",
    {
      className: "styleg-input mono",
      style: { ...inputStyle(theme), maxWidth: 120 },
      value: value.fallback,
      spellCheck: false,
      title: "Fallback stack",
      onChange: (event) => onChange({ ...value, fallback: event.target.value })
    }
  )), /* @__PURE__ */ ShipReact$2.createElement("div", { className: "styleg-row", style: { marginTop: 6, alignItems: "center", flexWrap: "wrap" } }, /* @__PURE__ */ ShipReact$2.createElement("label", { style: { display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: theme.textMuted } }, /* @__PURE__ */ ShipReact$2.createElement(
    "input",
    {
      type: "checkbox",
      checked: value.google,
      onChange: (event) => onChange({ ...value, google: event.target.checked })
    }
  ), "Google Fonts"), value.google ? WEIGHT_OPTIONS.map((weight) => {
    const on = value.weights.includes(weight);
    return /* @__PURE__ */ ShipReact$2.createElement(
      "button",
      {
        key: weight,
        type: "button",
        className: "styleg-btn",
        style: {
          padding: "3px 7px",
          fontSize: 11,
          background: on ? theme.action : theme.bgTertiary,
          color: on ? theme.actionText : theme.textMuted
        },
        onClick: () => toggleWeight(weight),
        title: `${on ? "Remove" : "Load"} weight ${weight}`
      },
      weight
    );
  }) : null));
}
const ShipReact$1 = window.__SHIPSTUDIO_REACT__;
const TABS = [
  { id: "start", label: "Start" },
  { id: "brand", label: "Brand" },
  { id: "colour", label: "Colour" },
  { id: "type", label: "Type" },
  { id: "layout", label: "Layout" },
  { id: "components", label: "Components" },
  { id: "voice", label: "Voice" },
  { id: "rules", label: "Rules" },
  { id: "export", label: "Export" }
];
function StartTab(props) {
  const theme = useTheme();
  const { busy } = props;
  const card = {
    background: theme.bgSecondary,
    color: theme.textPrimary,
    border: `1px solid ${theme.border}`
  };
  return /* @__PURE__ */ ShipReact$1.createElement("div", null, /* @__PURE__ */ ShipReact$1.createElement(Note, null, "Four ways in. They stack — scan the project first, then let AI fill the gaps, then adjust anything by hand. Nothing here is final; every value stays editable."), /* @__PURE__ */ ShipReact$1.createElement(SectionTitle, null, "1 · Read what's already there"), /* @__PURE__ */ ShipReact$1.createElement(
    "button",
    {
      type: "button",
      className: "styleg-card",
      style: card,
      onClick: props.onScan,
      disabled: busy !== null
    },
    /* @__PURE__ */ ShipReact$1.createElement("strong", null, busy === "scan" ? "Scanning…" : "Scan this project"),
    /* @__PURE__ */ ShipReact$1.createElement("span", { style: { color: theme.textMuted } }, "Reads the stylesheet, SITE.md and package.json, and fills the form with the tokens the site actually uses.")
  ), props.scanReport ? /* @__PURE__ */ ShipReact$1.createElement("div", { style: { marginTop: 8, fontSize: 11, color: theme.textMuted, lineHeight: 1.6 } }, props.scanReport.found.map((item) => /* @__PURE__ */ ShipReact$1.createElement("div", { key: item }, "✓ ", item)), props.scanReport.missing.map((item) => /* @__PURE__ */ ShipReact$1.createElement("div", { key: item }, "· ", item))) : null, /* @__PURE__ */ ShipReact$1.createElement(SectionTitle, null, "2 · Let AI draft the rest"), /* @__PURE__ */ ShipReact$1.createElement(
    Field,
    {
      label: "Describe this site in a sentence or two",
      hint: "Who it's for, what it does, and how it should feel. The more specific, the less generic the draft."
    },
    /* @__PURE__ */ ShipReact$1.createElement(
      TextArea,
      {
        value: props.description,
        onChange: props.onDescriptionChange,
        rows: 3,
        placeholder: "A four-person architecture practice in Munich. Restrained, image-led, aimed at private clients planning a renovation."
      }
    )
  ), /* @__PURE__ */ ShipReact$1.createElement("div", { className: "styleg-row", style: { marginBottom: 8 } }, /* @__PURE__ */ ShipReact$1.createElement(
    "button",
    {
      type: "button",
      className: "styleg-btn",
      style: { background: theme.action, color: theme.actionText },
      onClick: props.onDraftWithClaude,
      disabled: busy !== null
    },
    busy === "draft" ? /* @__PURE__ */ ShipReact$1.createElement("span", { className: "styleg-spinner" }) : null,
    busy === "draft" ? "Claude is drafting…" : "Draft with Claude"
  ), /* @__PURE__ */ ShipReact$1.createElement(
    "button",
    {
      type: "button",
      className: "styleg-btn",
      style: { background: theme.bgTertiary, color: theme.textSecondary },
      onClick: props.onAskAgent,
      disabled: busy !== null
    },
    "Ask the agent instead"
  ), /* @__PURE__ */ ShipReact$1.createElement(
    "button",
    {
      type: "button",
      className: "styleg-btn",
      style: { background: theme.bgTertiary, color: theme.textSecondary },
      onClick: props.onImportDraft,
      disabled: busy !== null
    },
    "Import draft"
  )), /* @__PURE__ */ ShipReact$1.createElement("p", { className: "styleg-hint", style: { color: theme.textMuted, marginBottom: 4 } }, /* @__PURE__ */ ShipReact$1.createElement("strong", null, "Draft with Claude"), " runs the ", /* @__PURE__ */ ShipReact$1.createElement("code", null, "claude"), " CLI on your machine and uses your normal Claude usage — it can take up to a minute. ", /* @__PURE__ */ ShipReact$1.createElement("strong", null, "Ask the agent instead"), " ", "writes the same brief to ", /* @__PURE__ */ ShipReact$1.createElement("code", null, ".shipstudio/styleguide/brief.md"), " and hands it to the terminal; press ", /* @__PURE__ */ ShipReact$1.createElement("strong", null, "Import draft"), " once the agent has written its answer."), /* @__PURE__ */ ShipReact$1.createElement(SectionTitle, null, "3 · Or start from a direction"), /* @__PURE__ */ ShipReact$1.createElement("div", { className: "styleg-cards" }, STYLE_PRESETS.map((preset) => /* @__PURE__ */ ShipReact$1.createElement(
    "button",
    {
      key: preset.id,
      type: "button",
      className: "styleg-card",
      style: card,
      onClick: () => props.onPreset(preset.id),
      disabled: busy !== null
    },
    /* @__PURE__ */ ShipReact$1.createElement("strong", null, preset.label),
    /* @__PURE__ */ ShipReact$1.createElement("span", { style: { color: theme.textMuted } }, preset.blurb)
  ))), /* @__PURE__ */ ShipReact$1.createElement(SectionTitle, null, "4 · Apply archetype conventions"), /* @__PURE__ */ ShipReact$1.createElement("p", { className: "styleg-hint", style: { color: theme.textMuted, marginTop: 0, marginBottom: 8 } }, "Fills the section architecture, grid habits, imagery and motion budget for a", " ", /* @__PURE__ */ ShipReact$1.createElement("strong", null, props.guide.brand.archetype), " site. Change the archetype on the Brand tab first if that's not right."), /* @__PURE__ */ ShipReact$1.createElement(
    "button",
    {
      type: "button",
      className: "styleg-btn",
      style: { background: theme.bgTertiary, color: theme.textSecondary },
      onClick: props.onArchetypeDefaults,
      disabled: busy !== null
    },
    "Apply ",
    props.guide.brand.archetype,
    " conventions"
  ), /* @__PURE__ */ ShipReact$1.createElement(SectionTitle, null, "Start over"), /* @__PURE__ */ ShipReact$1.createElement(
    "button",
    {
      type: "button",
      className: "styleg-btn",
      style: { background: theme.bgTertiary, color: theme.error },
      onClick: props.onReset,
      disabled: busy !== null
    },
    "Reset to a blank guide"
  ));
}
const ARCHETYPE_OPTIONS = [
  { value: "marketing", label: "Marketing — convert visitors" },
  { value: "architecture", label: "Architecture / portfolio — let the work speak" },
  { value: "agency", label: "Agency / studio — the site is the portfolio piece" },
  { value: "culture", label: "Culture — museums, theatres, festivals" },
  { value: "other", label: "Other" }
];
function BrandTab({ guide, patch }) {
  const setAdjective = (index, value) => {
    const adjectives = [...guide.brand.adjectives];
    adjectives[index] = value;
    patch({ brand: { adjectives } });
  };
  return /* @__PURE__ */ ShipReact$1.createElement("div", null, /* @__PURE__ */ ShipReact$1.createElement(Field, { label: "Site name" }, /* @__PURE__ */ ShipReact$1.createElement(
    TextInput,
    {
      value: guide.meta.siteName,
      onChange: (siteName) => patch({ meta: { siteName } }),
      placeholder: "Studio Weber"
    }
  )), /* @__PURE__ */ ShipReact$1.createElement(
    Field,
    {
      label: "Three adjectives",
      hint: "Every visual decision has to be defensible against these. Plain words a person would use — not marketing language."
    },
    /* @__PURE__ */ ShipReact$1.createElement("div", { className: "styleg-row" }, [0, 1, 2].map((index) => /* @__PURE__ */ ShipReact$1.createElement(
      TextInput,
      {
        key: index,
        value: guide.brand.adjectives[index] ?? "",
        onChange: (value) => setAdjective(index, value),
        placeholder: ["warm", "precise", "unhurried"][index]
      }
    )))
  ), /* @__PURE__ */ ShipReact$1.createElement(Field, { label: "Archetype", hint: "Decides the section architecture and layout conventions." }, /* @__PURE__ */ ShipReact$1.createElement(
    Select,
    {
      value: guide.brand.archetype,
      options: ARCHETYPE_OPTIONS,
      onChange: (archetype) => patch({ brand: { archetype } })
    }
  )), /* @__PURE__ */ ShipReact$1.createElement(Field, { label: "Audience" }, /* @__PURE__ */ ShipReact$1.createElement(
    TextInput,
    {
      value: guide.brand.audience,
      onChange: (audience) => patch({ brand: { audience } }),
      placeholder: "Private clients planning a renovation"
    }
  )), /* @__PURE__ */ ShipReact$1.createElement(
    Field,
    {
      label: "The one memorable move",
      hint: "A single distinctive choice, executed precisely, beats five timid ones. Everything else on the page stays quieter than this."
    },
    /* @__PURE__ */ ShipReact$1.createElement(
      TextArea,
      {
        value: guide.brand.memorableMove,
        onChange: (memorableMove) => patch({ brand: { memorableMove } }),
        rows: 2,
        placeholder: "An oversized typographic hero with no image at all"
      }
    )
  ), /* @__PURE__ */ ShipReact$1.createElement(
    Field,
    {
      label: "Direction — one sentence",
      hint: '"This site is [adjectives], expressed through [type], [palette], and [the memorable move]."'
    },
    /* @__PURE__ */ ShipReact$1.createElement(
      TextArea,
      {
        value: guide.brand.direction,
        onChange: (direction) => patch({ brand: { direction } }),
        rows: 3
      }
    )
  ));
}
function ColourTab({ guide, patch }) {
  const { color } = guide;
  const set = (key, value) => patch({ color: { [key]: value } });
  return /* @__PURE__ */ ShipReact$1.createElement("div", null, /* @__PURE__ */ ShipReact$1.createElement(Note, null, "60 / 30 / 10: the background dominates, secondary surfaces break up the page, and the accent appears only on CTAs, links and highlights. The number beside each pair is its contrast ratio — 4.5:1 is the minimum for body text."), /* @__PURE__ */ ShipReact$1.createElement(SectionTitle, null, "60% · dominant"), /* @__PURE__ */ ShipReact$1.createElement(ColorField, { label: "Background", value: color.bg, onChange: (v) => set("bg", v) }), /* @__PURE__ */ ShipReact$1.createElement(
    ColorField,
    {
      label: "Text",
      value: color.text,
      onChange: (v) => set("text", v),
      against: color.bg,
      againstLabel: "the background"
    }
  ), /* @__PURE__ */ ShipReact$1.createElement(SectionTitle, null, "30% · secondary surfaces"), /* @__PURE__ */ ShipReact$1.createElement(ColorField, { label: "Secondary", value: color.secondary, onChange: (v) => set("secondary", v) }), /* @__PURE__ */ ShipReact$1.createElement(
    ColorField,
    {
      label: "Secondary text",
      value: color.secondaryText,
      onChange: (v) => set("secondaryText", v),
      against: color.secondary,
      againstLabel: "the secondary surface"
    }
  ), /* @__PURE__ */ ShipReact$1.createElement(SectionTitle, null, "10% · accent"), /* @__PURE__ */ ShipReact$1.createElement(
    ColorField,
    {
      label: "Accent",
      value: color.accent,
      onChange: (v) => set("accent", v),
      against: color.bg,
      againstLabel: "the background",
      hint: "Also used for links, so it needs to be readable on the background."
    }
  ), /* @__PURE__ */ ShipReact$1.createElement(
    ColorField,
    {
      label: "On-accent",
      value: color.accentContrast,
      onChange: (v) => set("accentContrast", v),
      against: color.accent,
      againstLabel: "the accent",
      hint: "Button labels and icons sitting on the accent colour."
    }
  ), /* @__PURE__ */ ShipReact$1.createElement(SectionTitle, null, "Supporting"), /* @__PURE__ */ ShipReact$1.createElement(
    ColorField,
    {
      label: "Border",
      value: color.border,
      onChange: (v) => set("border", v),
      against: color.bg,
      againstLabel: "the background",
      advisory: true,
      hint: "A decorative hairline can sit well below 3:1. Only a border that outlines an input has to reach it."
    }
  ), /* @__PURE__ */ ShipReact$1.createElement(
    ColorField,
    {
      label: "Muted",
      value: color.muted,
      onChange: (v) => set("muted", v),
      against: color.bg,
      againstLabel: "the background",
      hint: "Captions and metadata. Still has to be readable."
    }
  ), /* @__PURE__ */ ShipReact$1.createElement(
    ChipList,
    {
      label: "Usage rules",
      values: color.usage,
      onChange: (usage) => patch({ color: { usage } }),
      placeholder: "Accent never fills a full section",
      hint: "Where each colour may and may not be used. This is what stops an AI painting a hero in the accent."
    }
  ));
}
const CASE_OPTIONS = [
  { value: "sentence", label: 'Sentence case — "Our new studio"' },
  { value: "title", label: 'Title Case — "Our New Studio"' }
];
function TypeTab({ guide, patch }) {
  const { type } = guide;
  const setScale = (key, value) => patch({ type: { scale: { [key]: value } } });
  return /* @__PURE__ */ ShipReact$1.createElement("div", null, /* @__PURE__ */ ShipReact$1.createElement(
    FontPicker,
    {
      label: "Display / headings",
      value: type.display,
      onChange: (display2) => patch({ type: { display: display2 } }),
      hint: "Start typing to search the curated Google Fonts list, or type any family name for a self-hosted face."
    }
  ), /* @__PURE__ */ ShipReact$1.createElement(
    FontPicker,
    {
      label: "Body",
      value: type.body,
      onChange: (body) => patch({ type: { body } }),
      hint: "Should contrast with the display face rather than being a near-twin of it."
    }
  ), /* @__PURE__ */ ShipReact$1.createElement(SectionTitle, null, "Scale"), /* @__PURE__ */ ShipReact$1.createElement(Note, null, /* @__PURE__ */ ShipReact$1.createElement("code", null, "clamp(min, preferred, max)"), " grows the size with the viewport — one value covers mobile and desktop, so there are no breakpoint overrides to keep in sync."), /* @__PURE__ */ ShipReact$1.createElement(Field, { label: "--text-xl · h1" }, /* @__PURE__ */ ShipReact$1.createElement(TextInput, { value: type.scale.xl, onChange: (v) => setScale("xl", v), mono: true })), /* @__PURE__ */ ShipReact$1.createElement(Field, { label: "--text-lg · h2" }, /* @__PURE__ */ ShipReact$1.createElement(TextInput, { value: type.scale.lg, onChange: (v) => setScale("lg", v), mono: true })), /* @__PURE__ */ ShipReact$1.createElement(Field, { label: "--text-md · h3 and lead paragraphs" }, /* @__PURE__ */ ShipReact$1.createElement(TextInput, { value: type.scale.md, onChange: (v) => setScale("md", v), mono: true })), /* @__PURE__ */ ShipReact$1.createElement("div", { className: "styleg-grid-2" }, /* @__PURE__ */ ShipReact$1.createElement(Field, { label: "--text-base · body" }, /* @__PURE__ */ ShipReact$1.createElement(TextInput, { value: type.scale.base, onChange: (v) => setScale("base", v), mono: true })), /* @__PURE__ */ ShipReact$1.createElement(Field, { label: "--text-small · captions" }, /* @__PURE__ */ ShipReact$1.createElement(TextInput, { value: type.scale.small, onChange: (v) => setScale("small", v), mono: true }))), /* @__PURE__ */ ShipReact$1.createElement(SectionTitle, null, "Rules"), /* @__PURE__ */ ShipReact$1.createElement(Field, { label: "Heading case" }, /* @__PURE__ */ ShipReact$1.createElement(
    Select,
    {
      value: type.headingCase,
      options: CASE_OPTIONS,
      onChange: (headingCase) => patch({ type: { headingCase } })
    }
  )), /* @__PURE__ */ ShipReact$1.createElement("div", { className: "styleg-grid-2" }, /* @__PURE__ */ ShipReact$1.createElement(Field, { label: "Body line height" }, /* @__PURE__ */ ShipReact$1.createElement(
    TextInput,
    {
      value: type.bodyLineHeight,
      onChange: (bodyLineHeight) => patch({ type: { bodyLineHeight } }),
      mono: true
    }
  )), /* @__PURE__ */ ShipReact$1.createElement(Field, { label: "Display line height" }, /* @__PURE__ */ ShipReact$1.createElement(
    TextInput,
    {
      value: type.displayLineHeight,
      onChange: (displayLineHeight) => patch({ type: { displayLineHeight } }),
      mono: true
    }
  ))), /* @__PURE__ */ ShipReact$1.createElement(
    Field,
    {
      label: "Maximum line length",
      hint: "Paragraphs never run the full container width. 60–75 characters is the comfortable range."
    },
    /* @__PURE__ */ ShipReact$1.createElement(
      TextInput,
      {
        value: type.maxLineLength,
        onChange: (maxLineLength) => patch({ type: { maxLineLength } }),
        mono: true
      }
    )
  ));
}
function LayoutTab({ guide, patch }) {
  const { layout } = guide;
  const set = (key, value) => patch({ layout: { [key]: value } });
  return /* @__PURE__ */ ShipReact$1.createElement("div", null, /* @__PURE__ */ ShipReact$1.createElement("div", { className: "styleg-grid-2" }, /* @__PURE__ */ ShipReact$1.createElement(Field, { label: "Content max width" }, /* @__PURE__ */ ShipReact$1.createElement(TextInput, { value: layout.maxWidth, onChange: (v) => set("maxWidth", v), mono: true })), /* @__PURE__ */ ShipReact$1.createElement(Field, { label: "Corner radius" }, /* @__PURE__ */ ShipReact$1.createElement(TextInput, { value: layout.radius, onChange: (v) => set("radius", v), mono: true })), /* @__PURE__ */ ShipReact$1.createElement(Field, { label: "Section rhythm" }, /* @__PURE__ */ ShipReact$1.createElement(TextInput, { value: layout.sectionSpace, onChange: (v) => set("sectionSpace", v), mono: true })), /* @__PURE__ */ ShipReact$1.createElement(Field, { label: "Horizontal gutter" }, /* @__PURE__ */ ShipReact$1.createElement(TextInput, { value: layout.gutter, onChange: (v) => set("gutter", v), mono: true }))), /* @__PURE__ */ ShipReact$1.createElement(
    Field,
    {
      label: "Grid and rhythm",
      hint: "How the page is built and where it's allowed to break its own grid. One idea per line."
    },
    /* @__PURE__ */ ShipReact$1.createElement(TextArea, { value: layout.gridNotes, onChange: (v) => set("gridNotes", v), rows: 4 })
  ), /* @__PURE__ */ ShipReact$1.createElement(
    Field,
    {
      label: "Section architecture",
      hint: "What a page is made of, in order. One line per rule — this is the single most useful thing you can tell an AI about a page."
    },
    /* @__PURE__ */ ShipReact$1.createElement(
      TextArea,
      {
        value: layout.sectionArchitecture,
        onChange: (v) => set("sectionArchitecture", v),
        rows: 8,
        placeholder: "Homepage, in order: hero → proof → problem → solution → how it works → testimonials → FAQ → final CTA."
      }
    )
  ));
}
function ComponentsTab({ guide, patch }) {
  const { components } = guide;
  const setButtons = (value) => patch({ components: { buttons: value } });
  const set = (key, value) => patch({ components: { [key]: value } });
  return /* @__PURE__ */ ShipReact$1.createElement("div", null, /* @__PURE__ */ ShipReact$1.createElement(SectionTitle, null, "Buttons"), /* @__PURE__ */ ShipReact$1.createElement(
    ChipList,
    {
      label: "Variants",
      values: components.buttons.variants,
      onChange: (variants) => setButtons({ variants }),
      placeholder: "primary",
      hint: "In order of prominence — the first is the filled one. The preview updates as you add them."
    }
  ), /* @__PURE__ */ ShipReact$1.createElement(
    ChipList,
    {
      label: "Sizes",
      values: components.buttons.sizes,
      onChange: (sizes) => setButtons({ sizes }),
      placeholder: "large"
    }
  ), /* @__PURE__ */ ShipReact$1.createElement(Field, { label: "Button radius" }, /* @__PURE__ */ ShipReact$1.createElement(
    TextInput,
    {
      value: components.buttons.radius,
      onChange: (radius) => setButtons({ radius }),
      mono: true
    }
  )), /* @__PURE__ */ ShipReact$1.createElement(Field, { label: "States", hint: "Hover, focus and disabled — describe them once, precisely." }, /* @__PURE__ */ ShipReact$1.createElement(
    TextArea,
    {
      value: components.buttons.states,
      onChange: (states) => setButtons({ states }),
      rows: 3
    }
  )), /* @__PURE__ */ ShipReact$1.createElement(SectionTitle, null, "Everything else"), /* @__PURE__ */ ShipReact$1.createElement(Field, { label: "Links" }, /* @__PURE__ */ ShipReact$1.createElement(TextArea, { value: components.links, onChange: (v) => set("links", v), rows: 2 })), /* @__PURE__ */ ShipReact$1.createElement(Field, { label: "Forms" }, /* @__PURE__ */ ShipReact$1.createElement(TextArea, { value: components.forms, onChange: (v) => set("forms", v), rows: 3 })), /* @__PURE__ */ ShipReact$1.createElement(Field, { label: "Cards" }, /* @__PURE__ */ ShipReact$1.createElement(TextArea, { value: components.cards, onChange: (v) => set("cards", v), rows: 2 })), /* @__PURE__ */ ShipReact$1.createElement(Field, { label: "Navigation" }, /* @__PURE__ */ ShipReact$1.createElement(TextArea, { value: components.nav, onChange: (v) => set("nav", v), rows: 2 })), /* @__PURE__ */ ShipReact$1.createElement(Field, { label: "Footer" }, /* @__PURE__ */ ShipReact$1.createElement(TextArea, { value: components.footer, onChange: (v) => set("footer", v), rows: 2 })));
}
function VoiceTab({ guide, patch }) {
  const { voice } = guide;
  return /* @__PURE__ */ ShipReact$1.createElement("div", null, /* @__PURE__ */ ShipReact$1.createElement(Note, null, "Tokens alone still produce generic sites. This tab is what stops an AI writing in default SaaS enthusiasm."), /* @__PURE__ */ ShipReact$1.createElement(Field, { label: "Tone", hint: "How this site sounds. One or two sentences." }, /* @__PURE__ */ ShipReact$1.createElement(
    TextArea,
    {
      value: voice.tone,
      onChange: (tone) => patch({ voice: { tone } }),
      rows: 3,
      placeholder: "Plain and specific. Short sentences. Explains rather than sells, and never uses an exclamation mark."
    }
  )), /* @__PURE__ */ ShipReact$1.createElement(
    Field,
    {
      label: "Headline maximum words",
      hint: "A hard cap. Without one, headlines drift to fourteen words."
    },
    /* @__PURE__ */ ShipReact$1.createElement(
      NumberInput,
      {
        value: voice.headlineMaxWords,
        onChange: (headlineMaxWords) => patch({ voice: { headlineMaxWords } })
      }
    )
  ), /* @__PURE__ */ ShipReact$1.createElement(
    ChipList,
    {
      label: "Call-to-action examples",
      values: voice.ctaExamples,
      onChange: (ctaExamples) => patch({ voice: { ctaExamples } }),
      placeholder: "See the projects",
      hint: "Real button labels in this site's register. An AI copies the register far more reliably than it follows a description of it."
    }
  ), /* @__PURE__ */ ShipReact$1.createElement(
    ChipList,
    {
      label: "Banned words",
      values: voice.bannedWords,
      onChange: (bannedWords) => patch({ voice: { bannedWords } }),
      placeholder: "seamless",
      hint: "Never to appear, in any form. The defaults are the usual marketing-fluff offenders."
    }
  ));
}
function RulesTab({ guide, patch }) {
  const { motion, imagery, a11y, rules } = guide;
  return /* @__PURE__ */ ShipReact$1.createElement("div", null, /* @__PURE__ */ ShipReact$1.createElement(SectionTitle, null, "Motion"), /* @__PURE__ */ ShipReact$1.createElement("div", { className: "styleg-grid-2" }, /* @__PURE__ */ ShipReact$1.createElement(Field, { label: "Duration" }, /* @__PURE__ */ ShipReact$1.createElement(TextInput, { value: motion.duration, onChange: (duration) => patch({ motion: { duration } }) })), /* @__PURE__ */ ShipReact$1.createElement(Field, { label: "Easing" }, /* @__PURE__ */ ShipReact$1.createElement(TextInput, { value: motion.easing, onChange: (easing) => patch({ motion: { easing } }) }))), /* @__PURE__ */ ShipReact$1.createElement(Field, { label: "Effect budget", hint: "How much movement this site gets in total." }, /* @__PURE__ */ ShipReact$1.createElement(
    TextArea,
    {
      value: motion.effectBudget,
      onChange: (effectBudget) => patch({ motion: { effectBudget } }),
      rows: 2
    }
  )), /* @__PURE__ */ ShipReact$1.createElement(Field, { label: "Reduced motion" }, /* @__PURE__ */ ShipReact$1.createElement(
    TextArea,
    {
      value: motion.reducedMotion,
      onChange: (reducedMotion) => patch({ motion: { reducedMotion } }),
      rows: 2
    }
  )), /* @__PURE__ */ ShipReact$1.createElement(SectionTitle, null, "Imagery"), /* @__PURE__ */ ShipReact$1.createElement(Field, { label: "Style", hint: "What the photography is of, and how it looks." }, /* @__PURE__ */ ShipReact$1.createElement(TextArea, { value: imagery.style, onChange: (style) => patch({ imagery: { style } }), rows: 2 })), /* @__PURE__ */ ShipReact$1.createElement(Field, { label: "Treatment" }, /* @__PURE__ */ ShipReact$1.createElement(
    TextInput,
    {
      value: imagery.treatment,
      onChange: (treatment) => patch({ imagery: { treatment } })
    }
  )), /* @__PURE__ */ ShipReact$1.createElement(Field, { label: "Aspect ratios" }, /* @__PURE__ */ ShipReact$1.createElement(
    TextInput,
    {
      value: imagery.aspectRatios,
      onChange: (aspectRatios) => patch({ imagery: { aspectRatios } })
    }
  )), /* @__PURE__ */ ShipReact$1.createElement(Field, { label: "Alt text rule" }, /* @__PURE__ */ ShipReact$1.createElement(
    TextArea,
    {
      value: imagery.altTextRule,
      onChange: (altTextRule) => patch({ imagery: { altTextRule } }),
      rows: 2
    }
  )), /* @__PURE__ */ ShipReact$1.createElement(SectionTitle, null, "Accessibility"), /* @__PURE__ */ ShipReact$1.createElement(Field, { label: "Minimum contrast" }, /* @__PURE__ */ ShipReact$1.createElement(
    TextInput,
    {
      value: a11y.contrastMin,
      onChange: (contrastMin) => patch({ a11y: { contrastMin } })
    }
  )), /* @__PURE__ */ ShipReact$1.createElement("div", { className: "styleg-grid-2" }, /* @__PURE__ */ ShipReact$1.createElement(Field, { label: "Focus ring" }, /* @__PURE__ */ ShipReact$1.createElement(TextInput, { value: a11y.focusRing, onChange: (focusRing) => patch({ a11y: { focusRing } }) })), /* @__PURE__ */ ShipReact$1.createElement(Field, { label: "Tap targets" }, /* @__PURE__ */ ShipReact$1.createElement(TextInput, { value: a11y.tapTarget, onChange: (tapTarget) => patch({ a11y: { tapTarget } }) }))), /* @__PURE__ */ ShipReact$1.createElement(SectionTitle, null, "Always / Never"), /* @__PURE__ */ ShipReact$1.createElement(Note, null, "The highest-leverage part of the whole document. The defaults are the anti-generic rules from the design-direction skill — remove any that don't apply, and add the ones specific to this site."), /* @__PURE__ */ ShipReact$1.createElement(
    ChipList,
    {
      label: "Always",
      values: rules.always,
      onChange: (always) => patch({ rules: { always } }),
      placeholder: "Always check the layout at 375px first"
    }
  ), /* @__PURE__ */ ShipReact$1.createElement(
    ChipList,
    {
      label: "Never",
      values: rules.never,
      onChange: (never) => patch({ rules: { never } }),
      placeholder: "Never use a drop shadow"
    }
  ));
}
const TIER_OPTIONS = [
  { value: "tier1", label: "Tier 1 — static (--color-bg, --text-xl, …)" },
  { value: "tier2", label: "Tier 2 — Next.js + Tailwind (--background, @theme)" },
  { value: "unknown", label: "Not sure — use Tier 1 names" }
];
function ExportTab(props) {
  const theme = useTheme();
  const { guide, patch, busy } = props;
  return /* @__PURE__ */ ShipReact$1.createElement("div", null, /* @__PURE__ */ ShipReact$1.createElement(
    Field,
    {
      label: "Token naming",
      hint: "Which starter template this project uses. It decides the variable names in the exported token block — getting it wrong produces CSS that doesn't match the stylesheet."
    },
    /* @__PURE__ */ ShipReact$1.createElement(
      Select,
      {
        value: guide.meta.tier,
        options: TIER_OPTIONS,
        onChange: (tier) => patch({ meta: { tier } })
      }
    )
  ), /* @__PURE__ */ ShipReact$1.createElement(SectionTitle, null, "Hand it to an AI"), /* @__PURE__ */ ShipReact$1.createElement("div", { className: "styleg-row", style: { marginBottom: 10 } }, /* @__PURE__ */ ShipReact$1.createElement(
    "button",
    {
      type: "button",
      className: "styleg-btn",
      style: { background: theme.action, color: theme.actionText },
      onClick: props.onCopy,
      disabled: busy !== null
    },
    "Copy AI prompt"
  ), /* @__PURE__ */ ShipReact$1.createElement(
    "button",
    {
      type: "button",
      className: "styleg-btn",
      style: { background: theme.bgTertiary, color: theme.textSecondary },
      onClick: props.onSave,
      disabled: busy !== null
    },
    busy === "save" ? /* @__PURE__ */ ShipReact$1.createElement("span", { className: "styleg-spinner" }) : null,
    "Save STYLEGUIDE.md"
  )), /* @__PURE__ */ ShipReact$1.createElement(SectionTitle, null, "Make sure the agent reads it"), /* @__PURE__ */ ShipReact$1.createElement("p", { className: "styleg-hint", style: { color: theme.textMuted, marginTop: 0, marginBottom: 8 } }, "A file in the repo does nothing unless something points at it. This appends one line —", " ", /* @__PURE__ */ ShipReact$1.createElement("em", null, props.pointerLine), " — to the instructions file your agent already reads. It's added once; pressing it twice changes nothing."), /* @__PURE__ */ ShipReact$1.createElement("div", { className: "styleg-row", style: { marginBottom: 4 } }, /* @__PURE__ */ ShipReact$1.createElement(
    "button",
    {
      type: "button",
      className: "styleg-btn",
      style: { background: theme.bgTertiary, color: theme.textSecondary },
      onClick: () => props.onAddPointer("CLAUDE.md"),
      disabled: busy !== null
    },
    "Add to CLAUDE.md"
  ), /* @__PURE__ */ ShipReact$1.createElement(
    "button",
    {
      type: "button",
      className: "styleg-btn",
      style: { background: theme.bgTertiary, color: theme.textSecondary },
      onClick: () => props.onAddPointer("AGENTS.md"),
      disabled: busy !== null
    },
    "Add to AGENTS.md"
  )), /* @__PURE__ */ ShipReact$1.createElement(SectionTitle, null, "The document"), /* @__PURE__ */ ShipReact$1.createElement(
    "div",
    {
      className: "styleg-doc",
      style: { background: theme.bgSecondary, color: theme.textSecondary, border: `1px solid ${theme.border}` }
    },
    props.document
  ));
}
const ShipReact = window.__SHIPSTUDIO_REACT__;
const GUIDE_PATH = "STYLEGUIDE.md";
const ALTERNATE_PATH = "STYLEGUIDE.new.md";
function Icon() {
  return /* @__PURE__ */ ShipReact.createElement("svg", { width: "15", height: "15", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8" }, /* @__PURE__ */ ShipReact.createElement("circle", { cx: "12", cy: "12", r: "9" }), /* @__PURE__ */ ShipReact.createElement("circle", { cx: "8.5", cy: "9.5", r: "1.3", fill: "currentColor", stroke: "none" }), /* @__PURE__ */ ShipReact.createElement("circle", { cx: "15.5", cy: "9.5", r: "1.3", fill: "currentColor", stroke: "none" }), /* @__PURE__ */ ShipReact.createElement("circle", { cx: "12", cy: "16", r: "1.3", fill: "currentColor", stroke: "none" }));
}
function Panel({ onClose }) {
  const ctx = usePluginContext();
  const theme = useTheme();
  const ctxRef = useRef(ctx);
  ctxRef.current = ctx;
  const [guide, setGuide] = useState(() => {
    var _a;
    return defaultGuide(((_a = ctx == null ? void 0 : ctx.project) == null ? void 0 : _a.name) ?? "");
  });
  const [tab, setTab] = useState("start");
  const [description, setDescription] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [busy, setBusy] = useState(null);
  const [status, setStatus] = useState(null);
  const [scanReport, setScanReport] = useState(null);
  const [pendingSave, setPendingSave] = useState(null);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const context = ctxRef.current;
      if (!(context == null ? void 0 : context.project)) {
        setHydrated(true);
        return;
      }
      const data = await loadStorage(context);
      if (cancelled) return;
      if (data.schema === 1 && data.guide) {
        setGuide(mergeGuide(defaultGuide(context.project.name), data.guide));
        if (data.lastTab) setTab(data.lastTab);
      } else {
        setGuide(defaultGuide(context.project.name));
      }
      if (data.description) setDescription(data.description);
      setHydrated(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);
  useEffect(() => {
    if (!hydrated) return;
    const timer = setTimeout(() => {
      const context = ctxRef.current;
      if (!(context == null ? void 0 : context.project)) return;
      void saveStorage(context, { schema: 1, guide, description, lastTab: tab });
    }, 700);
    return () => clearTimeout(timer);
  }, [guide, description, tab, hydrated]);
  const patch = useCallback((value) => {
    setGuide(
      (current) => mergeGuide(current, { ...value, meta: { ...value.meta, updatedAt: (/* @__PURE__ */ new Date()).toISOString() } })
    );
  }, []);
  const documentText = useMemo(() => buildGuide(guide), [guide]);
  const run = useCallback(async (key, action) => {
    setBusy(key);
    setStatus(null);
    try {
      const message = await action();
      if (message) setStatus({ text: message, tone: "info" });
    } catch (error) {
      setStatus({ text: error instanceof Error ? error.message : String(error), tone: "error" });
    } finally {
      setBusy(null);
    }
  }, []);
  const onScan = () => void run("scan", async () => {
    const context = ctxRef.current;
    if (!(context == null ? void 0 : context.project)) return null;
    const result = await scanProject(context.shell);
    setScanReport({ found: result.found, missing: result.missing });
    patch(result.patch);
    return `Scanned ${context.project.name}.`;
  });
  const onPreset = (presetId) => {
    const preset = findPreset(presetId);
    if (!preset) return;
    patch(preset.patch);
    if (!guide.brand.adjectives.some((word) => word.trim())) {
      patch({ brand: { adjectives: preset.adjectives } });
    }
    setStatus({ text: `Applied "${preset.label}". Adjust anything on the other tabs.`, tone: "info" });
  };
  const onArchetypeDefaults = () => {
    patch(ARCHETYPE_DEFAULTS[guide.brand.archetype]);
    setStatus({ text: `Applied ${guide.brand.archetype} conventions to Layout.`, tone: "info" });
  };
  const draftInput = useCallback(async () => {
    const context = ctxRef.current;
    const siteMd = context ? await readFile(context.shell, "SITE.md") : null;
    return {
      siteName: guide.meta.siteName,
      description,
      siteMd,
      existingTokens: buildTokenBlock(guide)
    };
  }, [guide, description]);
  const onDraftWithClaude = () => void run("draft", async () => {
    const context = ctxRef.current;
    if (!(context == null ? void 0 : context.project)) return null;
    const outcome = await draftWithClaude(context.shell, await draftInput());
    if (!outcome.ok) throw new Error(outcome.message);
    patch(outcome.patch);
    return "Draft applied. Everything is still editable — check the Colour and Voice tabs first.";
  });
  const onAskAgent = () => void run("agent", async () => {
    const context = ctxRef.current;
    if (!(context == null ? void 0 : context.project)) return null;
    const command = await writeBriefForAgent(context.shell, await draftInput());
    const copied = await copyText(command);
    context.actions.focusTerminal();
    return copied ? 'Brief written. Paste the copied line into the terminal, then press "Import draft".' : "Brief written to .shipstudio/styleguide/brief.md — tell the agent to read it.";
  });
  const onImportDraft = () => void run("import", async () => {
    const context = ctxRef.current;
    if (!(context == null ? void 0 : context.project)) return null;
    const outcome = await importAgentDraft(context.shell);
    if (!outcome.ok) throw new Error(outcome.message);
    patch(outcome.patch);
    return "Draft imported.";
  });
  const onReset = () => {
    var _a;
    const context = ctxRef.current;
    setGuide(defaultGuide(((_a = context == null ? void 0 : context.project) == null ? void 0 : _a.name) ?? ""));
    setScanReport(null);
    setStatus({ text: "Reset to a blank guide.", tone: "info" });
  };
  const onCopy = () => void run("copy", async () => {
    const copied = await copyText(buildPrompt(guide));
    if (!copied) throw new Error("Could not reach the clipboard. Save STYLEGUIDE.md instead.");
    return "Style guide copied — paste it into any AI chat.";
  });
  const writeGuideTo = (path) => void run("save", async () => {
    const context = ctxRef.current;
    if (!(context == null ? void 0 : context.project)) return null;
    await writeFile(context.shell, path, documentText);
    setPendingSave(null);
    context.actions.showToast(`${path} written`, "success");
    context.actions.refreshGitStatus();
    return `Written to ${path}. Review it before you commit.`;
  });
  const onSave = () => void run("save", async () => {
    const context = ctxRef.current;
    if (!(context == null ? void 0 : context.project)) return null;
    const info = await statFile(context.shell, GUIDE_PATH);
    if (info.exists) {
      setPendingSave(info);
      return null;
    }
    await writeFile(context.shell, GUIDE_PATH, documentText);
    context.actions.showToast("STYLEGUIDE.md written", "success");
    context.actions.refreshGitStatus();
    return `Written to ${GUIDE_PATH}. Review it before you commit.`;
  });
  const onAddPointer = (file) => void run("pointer", async () => {
    const context = ctxRef.current;
    if (!(context == null ? void 0 : context.project)) return null;
    const result = await appendLineOnce(context.shell, file, POINTER_LINE);
    context.actions.refreshGitStatus();
    return result === "added" ? `Pointer added to ${file}.` : `${file} already points at the guide.`;
  });
  if (!(ctx == null ? void 0 : ctx.project)) {
    return /* @__PURE__ */ ShipReact.createElement(Shell, { title: "Style Guide", onClose }, /* @__PURE__ */ ShipReact.createElement("div", { style: { color: theme.textMuted, textAlign: "center", padding: 40, fontSize: 13 } }, "Open a project first — a style guide belongs to a site."));
  }
  return /* @__PURE__ */ ShipReact.createElement(
    Shell,
    {
      title: "Style Guide",
      subtitle: guide.meta.siteName || ctx.project.name,
      onClose,
      confirm: pendingSave ? /* @__PURE__ */ ShipReact.createElement(
        "div",
        {
          style: {
            background: theme.bgSecondary,
            borderTop: `1px solid ${theme.border}`,
            padding: "10px 14px",
            fontSize: 12,
            display: "flex",
            alignItems: "center",
            gap: 8,
            flexWrap: "wrap"
          }
        },
        /* @__PURE__ */ ShipReact.createElement("span", { style: { flex: 1, color: theme.textSecondary } }, /* @__PURE__ */ ShipReact.createElement("strong", null, GUIDE_PATH), " already exists — ", formatBytes(pendingSave.size), ", last changed ", formatDate(pendingSave.modified), "."),
        /* @__PURE__ */ ShipReact.createElement(
          "button",
          {
            className: "styleg-btn",
            style: { background: theme.bgTertiary, color: theme.textSecondary },
            onClick: () => setPendingSave(null)
          },
          "Cancel"
        ),
        /* @__PURE__ */ ShipReact.createElement(
          "button",
          {
            className: "styleg-btn",
            style: { background: theme.bgTertiary, color: theme.textSecondary },
            onClick: () => writeGuideTo(ALTERNATE_PATH)
          },
          "Save as ",
          ALTERNATE_PATH
        ),
        /* @__PURE__ */ ShipReact.createElement(
          "button",
          {
            className: "styleg-btn",
            style: { background: theme.error, color: "#fff" },
            onClick: () => writeGuideTo(GUIDE_PATH)
          },
          "Overwrite"
        )
      ) : null,
      footer: /* @__PURE__ */ ShipReact.createElement(ShipReact.Fragment, null, /* @__PURE__ */ ShipReact.createElement("span", { style: { color: (status == null ? void 0 : status.tone) === "error" ? theme.error : theme.textMuted, flex: 1 } }, (status == null ? void 0 : status.text) ?? (isUsable(guide) ? "Autosaved to this project. Nothing is written to your site until you export." : "Add a site name on the Brand tab — the guide is exportable without one, but it will be titled “Style guide — ”.")), /* @__PURE__ */ ShipReact.createElement(
        "button",
        {
          className: "styleg-btn",
          style: { background: theme.bgTertiary, color: theme.textSecondary },
          onClick: onCopy,
          disabled: busy !== null
        },
        "Copy AI prompt"
      ), /* @__PURE__ */ ShipReact.createElement(
        "button",
        {
          className: "styleg-btn",
          style: { background: theme.action, color: theme.actionText },
          onClick: onSave,
          disabled: busy !== null
        },
        busy === "save" ? /* @__PURE__ */ ShipReact.createElement("span", { className: "styleg-spinner" }) : null,
        "Save STYLEGUIDE.md"
      ))
    },
    /* @__PURE__ */ ShipReact.createElement("div", { className: "styleg-body" }, /* @__PURE__ */ ShipReact.createElement("div", { className: "styleg-form" }, /* @__PURE__ */ ShipReact.createElement("div", { className: "styleg-tabs", style: { borderBottom: `1px solid ${theme.border}` } }, TABS.map((item) => /* @__PURE__ */ ShipReact.createElement(
      "button",
      {
        key: item.id,
        className: "styleg-tab",
        style: {
          background: tab === item.id ? theme.bgSecondary : "transparent",
          color: tab === item.id ? theme.textPrimary : theme.textMuted,
          fontWeight: tab === item.id ? 600 : 400
        },
        onClick: () => setTab(item.id)
      },
      item.label
    ))), /* @__PURE__ */ ShipReact.createElement("div", { className: "styleg-tab-body" }, tab === "start" ? /* @__PURE__ */ ShipReact.createElement(
      StartTab,
      {
        guide,
        patch,
        busy,
        scanReport,
        description,
        onDescriptionChange: setDescription,
        onScan,
        onPreset,
        onArchetypeDefaults,
        onDraftWithClaude,
        onAskAgent,
        onImportDraft,
        onReset
      }
    ) : null, tab === "brand" ? /* @__PURE__ */ ShipReact.createElement(BrandTab, { guide, patch }) : null, tab === "colour" ? /* @__PURE__ */ ShipReact.createElement(ColourTab, { guide, patch }) : null, tab === "type" ? /* @__PURE__ */ ShipReact.createElement(TypeTab, { guide, patch }) : null, tab === "layout" ? /* @__PURE__ */ ShipReact.createElement(LayoutTab, { guide, patch }) : null, tab === "components" ? /* @__PURE__ */ ShipReact.createElement(ComponentsTab, { guide, patch }) : null, tab === "voice" ? /* @__PURE__ */ ShipReact.createElement(VoiceTab, { guide, patch }) : null, tab === "rules" ? /* @__PURE__ */ ShipReact.createElement(RulesTab, { guide, patch }) : null, tab === "export" ? /* @__PURE__ */ ShipReact.createElement(
      ExportTab,
      {
        guide,
        patch,
        busy,
        document: documentText,
        pointerLine: POINTER_LINE,
        onCopy,
        onSave,
        onAddPointer
      }
    ) : null)), /* @__PURE__ */ ShipReact.createElement("div", { className: "styleg-pane", style: { background: theme.bgSecondary } }, /* @__PURE__ */ ShipReact.createElement(Preview, { guide })))
  );
}
function Shell({
  title,
  subtitle,
  onClose,
  children,
  footer,
  confirm
}) {
  const theme = useTheme();
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return /* @__PURE__ */ ShipReact.createElement("div", { className: "styleg-overlay", onClick: onClose }, /* @__PURE__ */ ShipReact.createElement(
    "div",
    {
      className: "styleg-modal",
      style: {
        background: theme.bgPrimary,
        color: theme.textPrimary,
        border: `1px solid ${theme.border}`,
        // Published as a custom property so the stylesheet can use the host
        // theme's border colour in media queries.
        "--styleg-border": theme.border
      },
      onClick: (event) => event.stopPropagation()
    },
    /* @__PURE__ */ ShipReact.createElement("div", { className: "styleg-modal-header", style: { borderBottom: `1px solid ${theme.border}` } }, /* @__PURE__ */ ShipReact.createElement("span", null, title), subtitle ? /* @__PURE__ */ ShipReact.createElement("span", { className: "styleg-sub", style: { color: theme.textMuted } }, subtitle) : null, /* @__PURE__ */ ShipReact.createElement("button", { className: "styleg-close", style: { color: theme.textMuted }, onClick: onClose }, "✕")),
    children,
    confirm,
    footer ? /* @__PURE__ */ ShipReact.createElement("div", { className: "styleg-modal-footer", style: { borderTop: `1px solid ${theme.border}` } }, footer) : null
  ));
}
function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} bytes`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}
function formatDate(iso) {
  if (!iso) return "unknown";
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}
function ToolbarButton() {
  const [open, setOpen] = useState(false);
  return /* @__PURE__ */ ShipReact.createElement(ShipReact.Fragment, null, /* @__PURE__ */ ShipReact.createElement(
    "button",
    {
      className: "toolbar-icon-btn",
      title: "Style Guide — design rules for your AI",
      onClick: () => setOpen(true)
    },
    /* @__PURE__ */ ShipReact.createElement(Icon, null)
  ), open ? /* @__PURE__ */ ShipReact.createElement(Panel, { onClose: () => setOpen(false) }) : null);
}
const name = "Style Guide";
const slots = { toolbar: ToolbarButton };
function onActivate() {
  injectStyles();
}
function onDeactivate() {
  removeStyles();
  unloadPreviewFonts();
}
export {
  name,
  onActivate,
  onDeactivate,
  slots
};
