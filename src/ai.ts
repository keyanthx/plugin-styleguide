/**
 * "Draft with AI" — the fastest way from an empty form to something to react to.
 *
 * It shells out to the Claude Code CLI that's already on the machine
 * (`claude -p`), so there is no API key to manage and no third-party HTTP from
 * the webview (which doesn't work anyway). If the CLI isn't reachable, we fall
 * back to handing the job to Ship Studio's own agent terminal.
 *
 * Nothing here is trusted blindly: the reply is parsed, checked against the
 * model, and merged as *suggestions* the user can still change.
 */
import { commandExists, lastJsonLine, readFile, writeFile } from './files.ts';
import { isGuideLike, type DeepPartial, type StyleGuide } from './model.ts';
import type { Shell } from './types.ts';

// ---------------------------------------------------------------------------
// Provider system — which AI CLI to shell out to
// ---------------------------------------------------------------------------

export type ProviderId = 'claude' | 'opencode' | 'codex' | 'gemini';

const BRIEF_PLACEHOLDER = '<brief>';

const identityUnwrap = (stdout: string): string => stdout;

export interface Provider {
  id: ProviderId;
  label: string;
  cmd: string;
  args: string[];
  unwrap: (stdout: string) => string;
}

export const PROVIDERS: Record<ProviderId, Provider> = {
  claude: {
    id: 'claude',
    label: 'Claude',
    cmd: 'claude',
    args: ['-p', BRIEF_PLACEHOLDER, '--output-format', 'json'],
    unwrap: (stdout) => unwrapCliOutput(stdout),
  },
  opencode: {
    id: 'opencode',
    label: 'OpenCode',
    cmd: 'opencode',
    args: ['run', '--format', 'json', BRIEF_PLACEHOLDER],
    unwrap: (stdout) => unwrapOpenCodeJson(stdout),
  },
  codex: {
    id: 'codex',
    label: 'Codex',
    cmd: 'codex',
    args: ['exec', BRIEF_PLACEHOLDER],
    unwrap: identityUnwrap,
  },
  gemini: {
    id: 'gemini',
    label: 'Gemini',
    cmd: 'gemini',
    args: ['-p', BRIEF_PLACEHOLDER],
    unwrap: identityUnwrap,
  },
};

const PRIORITY: ProviderId[] = ['claude', 'opencode', 'codex', 'gemini'];

/** Which providers are on this machine, in priority order. */
export async function detectProviders(shell: Shell): Promise<ProviderId[]> {
  const available: ProviderId[] = [];
  for (const id of PRIORITY) {
    if (await commandExists(shell, PROVIDERS[id].cmd)) {
      available.push(id);
    }
  }
  return available;
}

function buildArgs(provider: Provider, brief: string): string[] {
  return provider.args.map((arg) => (arg === BRIEF_PLACEHOLDER ? brief : arg));
}

/**
 * OpenCode's `--format json` outputs newline-delimited JSON events.
 * Pull the text from the last assistant-text event.
 */
export function unwrapOpenCodeJson(stdout: string): string {
  const texts: string[] = [];
  for (const line of stdout.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    try {
      const event = JSON.parse(trimmed) as { part?: { type?: string; text?: string } };
      if (event?.part?.type === 'text' && typeof event.part.text === 'string') {
        texts.push(event.part.text);
      }
    } catch {
      // skip unparseable lines
    }
  }
  return texts.length ? texts.join('\n') : stdout;
}

/** Where the hand-off files live. Inside our own namespace, gitignored. */
export const BRIEF_PATH = '.shipstudio/styleguide/brief.md';
export const DRAFT_PATH = '.shipstudio/styleguide/draft.json';

/** What the user types into the "describe this brand" box. */
export interface DraftInput {
  siteName: string;
  description: string;
  /** Existing SITE.md, if any — the richest context available. */
  siteMd?: string | null;
  /** Tokens already in the stylesheet, so the draft doesn't fight the site. */
  existingTokens?: string;
}

/**
 * The instruction sent to Claude.
 *
 * Two things make the difference between a usable draft and a mess: naming the
 * exact keys wanted, and stating the taste constraints. Without the second, a
 * model reaches for the same blue-gradient defaults this whole plugin exists to
 * prevent.
 */
export function buildBrief(input: DraftInput): string {
  const context = [
    input.siteName.trim() ? `Site name: ${input.siteName.trim()}` : null,
    input.description.trim() ? `What the site is:\n${input.description.trim()}` : null,
    input.existingTokens?.trim()
      ? `Design tokens already in the stylesheet — stay consistent with these unless they are clearly placeholders:\n${input.existingTokens.trim()}`
      : null,
    input.siteMd?.trim() ? `Existing SITE.md:\n---\n${input.siteMd.trim().slice(0, 4000)}\n---` : null,
  ]
    .filter(Boolean)
    .join('\n\n');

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

// ---------------------------------------------------------------------------
// Parsing the reply
// ---------------------------------------------------------------------------

/**
 * Find the JSON object in whatever came back.
 *
 * Handles the three things that actually happen: a bare object, an object
 * inside a ```json fence, and an object with a sentence in front of it.
 */
export function extractJson(text: string): unknown | null {
  const trimmed = text.trim();
  if (!trimmed) return null;

  const candidates: string[] = [];

  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenced) candidates.push(fenced[1]);

  const first = trimmed.indexOf('{');
  const last = trimmed.lastIndexOf('}');
  if (first !== -1 && last > first) candidates.push(trimmed.slice(first, last + 1));

  candidates.push(trimmed);

  for (const candidate of candidates) {
    try {
      return JSON.parse(candidate);
    } catch {
      // Try the next shape.
    }
  }
  return null;
}

/**
 * Unwrap `claude -p --output-format json`, which returns an envelope with the
 * assistant's text in `result`. Falls back to treating stdout as the reply.
 */
export function unwrapCliOutput(stdout: string): string {
  const line = lastJsonLine(stdout);
  try {
    const envelope = JSON.parse(line) as { result?: unknown; is_error?: boolean };
    if (typeof envelope.result === 'string') return envelope.result;
  } catch {
    // Not an envelope — the plain-text path.
  }
  return stdout;
}

export type DraftOutcome =
  | { ok: true; patch: DeepPartial<StyleGuide> }
  | { ok: false; code: 'no-cli' | 'failed' | 'unparseable'; message: string };

/**
 * Run the draft with the chosen provider.
 *
 * Every provider gets a generous timeout; the UI shows a spinner.
 */
export async function draftWith(shell: Shell, providerId: ProviderId, input: DraftInput): Promise<DraftOutcome> {
  const provider = PROVIDERS[providerId];
  if (!provider) {
    return {
      ok: false,
      code: 'failed',
      message: `Unknown AI provider: "${providerId}".`,
    };
  }

  if (!(await commandExists(shell, provider.cmd))) {
    return {
      ok: false,
      code: 'no-cli',
      message:
        `The \`${provider.cmd}\` command isn't on Ship Studio's PATH. ` +
        'Use "Ask the agent instead" below — it hands the same brief to the terminal.',
    };
  }

  const brief = buildBrief(input);
  const args = buildArgs(provider, brief);
  const result = await shell
    .exec(provider.cmd, args, { timeout: 240 })
    .catch((error: unknown) => {
      return { stdout: '', stderr: error instanceof Error ? error.message : String(error), exit_code: 1 };
    });

  if (result.exit_code !== 0) {
    return {
      ok: false,
      code: 'failed',
      message:
        result.stderr.trim() ||
        `${provider.label} exited without producing anything. Check that \`${provider.cmd}\` runs in your terminal, then try again.`,
    };
  }

  const unwrapped = provider.unwrap(result.stdout);
  const parsed = extractJson(unwrapped);
  if (!isGuideLike(parsed)) {
    return {
      ok: false,
      code: 'unparseable',
      message: `${provider.label} replied, but not with a style guide. Try again, or add more detail to the description.`,
    };
  }

  return { ok: true, patch: parsed };
}

/**
 * Legacy wrapper — same as `draftWith(shell, 'claude', input)`.
 * Kept for backward compat so tests that import it don't break.
 */
export async function draftWithClaude(shell: Shell, input: DraftInput): Promise<DraftOutcome> {
  return draftWith(shell, 'claude', input);
}

// ---------------------------------------------------------------------------
// The hand-off fallback
// ---------------------------------------------------------------------------

/**
 * Write the brief to disk for Ship Studio's own agent terminal.
 *
 * Returns the line to paste into the terminal. Writing a file and pointing at
 * it beats pasting a 2 KB prompt: it survives a failed clipboard, and the agent
 * can re-read it.
 */
export async function writeBriefForAgent(shell: Shell, input: DraftInput): Promise<string> {
  const brief = [
    '# Style guide brief',
    '',
    'Fill in the JSON below and write it to `.shipstudio/styleguide/draft.json`.',
    'Then tell me it is ready — the Style Guide plugin has an **Import draft** button that reads that file.',
    '',
    '---',
    '',
    buildBrief(input),
  ].join('\n');

  await writeFile(shell, BRIEF_PATH, brief);
  return `Read ${BRIEF_PATH} and follow it.`;
}

/** Read back whatever the agent wrote. */
export async function importAgentDraft(shell: Shell): Promise<DraftOutcome> {
  const text = await readFile(shell, DRAFT_PATH);
  if (text === null) {
    return {
      ok: false,
      code: 'failed',
      message: `No draft yet at ${DRAFT_PATH}. Ask the agent in the terminal first, then press Import again.`,
    };
  }

  const parsed = extractJson(text);
  if (!isGuideLike(parsed)) {
    return {
      ok: false,
      code: 'unparseable',
      message: `${DRAFT_PATH} isn't a style guide draft. Ask the agent to rewrite it as a single JSON object.`,
    };
  }
  return { ok: true, patch: parsed };
}
