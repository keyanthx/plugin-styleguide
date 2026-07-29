# Style Guide — a Ship Studio plugin

Write down a website's design system in a GUI, see it rendered live, and hand it
to an AI as something it can actually follow.

A visual style guide — the Relume kind, with swatches and type specimens — is
made for humans to *look at*. An AI can't look. So this plugin shows you the
visual thing while producing, from the same data, a document made of **rules**:
every token labelled with its role, an explicit always/never list, and a
paste-ready CSS block using this project's own variable names.

## What it does

**Four ways to start**, and they stack:

| | |
|---|---|
| **Scan this project** | Reads `css/style.css` or `app/globals.css`, `SITE.md` and `package.json`, and fills the form with the tokens the site actually uses. |
| **Draft with an AI runner** | Runs the `claude`, `opencode`, `codex` or `gemini` CLI that's on your machine (whichever is available — pick from a dropdown) and asks it to propose a palette, type pairing. Falls back to writing a brief for Ship Studio's own agent terminal if none of the CLIs are reachable. The provider choice persists in storage. |
| **Presets** | The five font/palette directions from the `design-direction` skill. |
| **Blank** | Neutral defaults, always available. |

**Eight tabs** covering brand, colour, typography (Google Fonts), layout and
section architecture, components, motion, imagery,
accessibility, and the always/never rules — with a live preview beside them
showing real swatches, contrast ratios, type at its actual `clamp()` size in the
actual font, and buttons in the site's own styling.

**Two outputs**, both assembled deterministically — no model produces the
document:

- **Copy AI prompt** — the guide plus an instruction header, on the clipboard.
- **Save STYLEGUIDE.md** — written to the project root, with a confirmation step
  showing the size and date of anything it would replace.
- Optionally, a one-line pointer appended to `CLAUDE.md` or `AGENTS.md`, because
  a file in the repo does nothing unless something tells the agent to read it.

The plugin never edits your CSS. It writes `STYLEGUIDE.md` and its own
`.shipstudio/styleguide/` directory, and nothing else.

## Token naming

Both tiers of the website framework are supported, and the exported CSS matches
whichever one this project uses:

- **Tier 1 (static)** — `--color-bg`, `--color-accent`, `--text-xl`,
  `--space-section`, `--max-width`
- **Tier 2 (Next.js)** — `--background`, `--accent`, plus the Tailwind v4
  `@theme inline` mapping

The tier is detected from the stylesheet's location, and can be overridden on
the Export tab.

## Develop

```bash
npm install
npm run dev          # the whole UI in a browser on port 3656 (or Ship Studio's port)
npm run test         # the pure layers — model, contrast, scan, document
npm run typecheck
npm run build        # writes dist/index.js — commit it
npm run build:watch  # auto-rebuild on src changes (for Link Dev Plugin loop)
```

Then in Ship Studio: **Plugins → Plugin Manager → Link Dev Plugin** and pick this
folder. After each change, rebuild and hit **Reload** on the plugin's row.

The preview harness ships a fake Tier 1 project (tokens, a `SITE.md`, a Google
Fonts link) so scanning, drafting and saving all work offline. In its console:

- `sgReset()` — clear the stored guide and reload
- `sgFile('STYLEGUIDE.md')` — read back whatever the plugin wrote

The harness deliberately hands the plugin a **freshly built context object on a
timer**, exactly as Ship Studio does. That's what makes it catch the failure mode
where an effect keyed on `ctx` overwrites whatever you're typing — don't
"simplify" it into a single frozen context.

React is deliberately **not** bundled — it comes from
`window.__SHIPSTUDIO_REACT__`. Bundling a second copy breaks hooks instantly:

```bash
grep -c 'ReactCurrentDispatcher\|react-dom/client' dist/index.js   # expect 0
```
