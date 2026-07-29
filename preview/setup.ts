/**
 * Dev-preview shim: stands in for the globals Ship Studio hands to plugins.
 *
 * Must be imported before `src/index.tsx` — the JSX transform reads
 * `window.__SHIPSTUDIO_REACT__` when each module is first evaluated, and ES
 * module imports are evaluated in order.
 *
 * Faithfulness matters here. The host rebuilds the plugin context object on
 * every one of its own renders (`buildContext(...)` is called inline inside
 * PluginSlot's map, unmemoized). A preview that hands the plugin one frozen
 * context is easier to write but hides every bug caused by that churn — the
 * kind where a text field snaps back to an old value a moment after you type.
 * So `makeContext()` is a factory, and main.tsx calls it on a timer.
 *
 * Preview only. Never part of the built plugin bundle.
 */
import * as React from 'react';
import * as ReactDOM from 'react-dom';

const w = window as unknown as Record<string, unknown>;
w.__SHIPSTUDIO_REACT__ = React;
w.__SHIPSTUDIO_REACT_DOM__ = ReactDOM;

const STORAGE_KEY = 'styleg-preview-storage';

function ok(stdout: string) {
  return Promise.resolve({ stdout, stderr: '', exit_code: 0 });
}

function fail(stderr: string) {
  return Promise.resolve({ stdout: '', stderr, exit_code: 1 });
}

// ---------------------------------------------------------------------------
// A fake project on disk
// ---------------------------------------------------------------------------

/**
 * Modelled on a real Tier 1 site so "Scan this project" has something true to
 * find: tokens whose names and values differ from the plugin's defaults, and a
 * SITE.md in the shape the site-onboarding skill writes.
 */
const FILES: Record<string, string> = {
  'package.json': JSON.stringify({ name: 'fahrschule-weber', private: true }, null, 2),

  'css/style.css': `:root {
  --color-bg: #fafaf9;
  --color-text: #1c1917;
  --color-secondary: #ede8df;
  --color-secondary-text: #44403c;
  --color-accent: #b45309;
  --color-accent-contrast: #ffffff;
  --font-display: "Outfit", system-ui, sans-serif;
  --font-body: "Source Sans 3", system-ui, sans-serif;
  --text-xl: clamp(2.2rem, 6vw, 3.8rem);
  --text-lg: clamp(1.5rem, 3.5vw, 2.2rem);
  --text-md: clamp(1.2rem, 2vw, 1.4rem);
  --space-section: clamp(4rem, 10vw, 8rem);
  --space-gutter: clamp(1rem, 4vw, 2.5rem);
  --max-width: 72rem;
  --radius: 0.75rem;
}`,

  'index.html':
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;600&family=Source+Sans+3:wght@400;600&display=swap" />',

  'SITE.md': `# Fahrschule Weber

## Site
- Goal: Leads | Audience: Fahranfaenger 17-25 in Muenchen-Ost | Problem: Unsicherheit
- Archetype: marketing

## Brand
- Direction: zuverlaessig, nahbar, klar - Amber als Akzent
- This site is zuverlaessig, nahbar, klar, expressed through Outfit/Source Sans 3, warm neutrals with amber accent, and an oversized Bestehensquote in the hero.
`,
};

/** Files the plugin has written this session, so a save is visible to a re-stat. */
const written = new Map<string, string>();

function readVirtual(path: string): string | undefined {
  return written.get(path) ?? FILES[path];
}

/** UTF-8 safe base64 decode, mirroring the plugin's `toBase64`. */
function fromBase64(value: string): string {
  const binary = atob(value);
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/** What `claude -p` pretends to answer, so the AI path is exercisable offline. */
const FAKE_DRAFT = {
  brand: {
    adjectives: ['zuverlaessig', 'nahbar', 'klar'],
    archetype: 'marketing',
    audience: 'Fahranfaenger zwischen 17 und 25 im Muenchner Osten',
    memorableMove: 'Eine ueberdimensionale Bestehensquote als Hero',
  },
  color: {
    bg: '#faf9f7',
    text: '#1c1917',
    secondary: '#ede8df',
    secondaryText: '#44403c',
    accent: '#b45309',
    accentContrast: '#ffffff',
  },
};

/**
 * Fake shell.
 *
 * Dispatches the way the real thing would: the plugin always runs Node with an
 * inline script and the interesting values in argv, so matching on the script's
 * contents plus the arguments covers every call it makes.
 */
async function exec(command: string, args: string[]) {
  const script = args[1] ?? '';
  const path = args[2] ?? '';

  if (command === 'git' && args[0] === 'check-ignore') return ok('');

  if (command === 'sh' && args[0] === '-c') {
    // Pretend every AI CLI is installed so detectProviders sees them.
    if (args[1]?.includes('command -v')) return ok('/opt/homebrew/bin/' + args[1].replace('command -v ', ''));
    return fail('preview: unhandled sh command');
  }

  if (command === 'claude') {
    await new Promise((resolve) => setTimeout(resolve, 1200)); // feel the wait
    return ok(JSON.stringify({ type: 'result', result: JSON.stringify(FAKE_DRAFT) }));
  }

  if (command === 'opencode') {
    await new Promise((resolve) => setTimeout(resolve, 1200));
    const textLine = JSON.stringify({ type: 'text', part: { type: 'text', text: JSON.stringify(FAKE_DRAFT) } });
    return ok(
      [
        JSON.stringify({ type: 'step_start', part: { type: 'step-start' } }),
        textLine,
        JSON.stringify({ type: 'step_finish', part: { type: 'step-finish' } }),
      ].join('\n')
    );
  }

  if (command === 'node' && args[0] === '-e') {
    if (script.includes('statSync')) {
      const content = readVirtual(path);
      return ok(
        JSON.stringify(
          content === undefined
            ? { exists: false, size: 0, modified: '' }
            : { exists: true, size: content.length, modified: new Date().toISOString() }
        )
      );
    }

    if (script.includes('already-present')) {
      const current = readVirtual(path) ?? '';
      const lineText = fromBase64(args[3] ?? '');
      if (current.includes(lineText)) return ok('already-present');
      written.set(path, `${current}\n${lineText}\n`);
      console.log(`[append] ${path}`);
      return ok('added');
    }

    if (script.includes('writeFileSync')) {
      const content = fromBase64(args[3] ?? '');
      written.set(path, content);
      console.log(`[write] ${path} — ${content.length} chars`);
      return ok('');
    }

    if (script.includes('readFileSync')) {
      const content = readVirtual(path);
      return content === undefined ? fail(`ENOENT ${path}`) : ok(content);
    }
  }

  return fail(`preview: unhandled ${command} ${args[0] ?? ''}`);
}

/** A fresh context object, exactly as the host builds one per render. */
export function makeContext() {
  return {
    pluginId: 'styleguide',
    project: {
      name: 'fahrschule-weber',
      path: '/repo/fahrschule-weber',
      currentBranch: 'main',
      hasUncommittedChanges: false,
    },
    actions: {
      showToast: (message: string, type?: string) =>
        console.log(`[toast:${type ?? 'info'}] ${message}`),
      refreshGitStatus: () => {},
      refreshBranches: () => {},
      focusTerminal: () => console.log('[action] focusTerminal'),
      openUrl: (url: string) => window.open(url, '_blank'),
    },
    shell: { exec },
    storage: {
      read: async () => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}'),
      write: async (data: Record<string, unknown>) =>
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data)),
    },
    invoke: {
      call: async (command: string) => {
        if (command === 'read_project_metadata') return { publish: { production: null } };
        return null;
      },
    },
    theme: {
      bgPrimary: '#16181d',
      bgSecondary: '#1c1f26',
      bgTertiary: '#252932',
      textPrimary: '#e6e8ec',
      textSecondary: '#a8adb8',
      textMuted: '#6f7681',
      border: '#2c313b',
      accent: '#7aa2f7',
      accentHover: '#93b4ff',
      action: '#3b6fd4',
      actionHover: '#4a7ee4',
      actionText: '#ffffff',
      error: '#f04a4a',
      success: '#3fbf6f',
    },
  };
}

/**
 * The channel `usePluginContext()` prefers: a real React context whose object
 * lives on a window global. The host does the same via `exposePluginContextRef`.
 */
export const PreviewPluginContext = React.createContext<ReturnType<typeof makeContext> | null>(null);
w.__SHIPSTUDIO_PLUGIN_CONTEXT_REF__ = PreviewPluginContext;

// Legacy single global, kept populated for the fallback path.
w.__SHIPSTUDIO_PLUGIN_CONTEXT__ = makeContext();

/** Reset the preview to a first-run state. Call `sgReset()` in the console. */
(w as { sgReset?: () => void }).sgReset = () => {
  localStorage.removeItem(STORAGE_KEY);
  location.reload();
};

/** Read back a file the plugin wrote. Call `sgFile('STYLEGUIDE.md')`. */
(w as { sgFile?: (path: string) => string | undefined }).sgFile = (path: string) =>
  readVirtual(path);
