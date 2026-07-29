/**
 * Style Guide — a Ship Studio plugin.
 *
 * A GUI for writing down a website's design system, whose real output is a
 * document an AI can obey: tokens with their roles, explicit always/never
 * rules, and a paste-ready CSS block in this project's own variable names.
 *
 * The document is assembled deterministically from the form (see markdown.ts) —
 * no model is involved in producing it. AI appears in exactly one place, as an
 * optional way to *draft* the form's starting values.
 *
 * Architecture: one `guide` state object lives here. The tabs edit it, the
 * preview renders it, and the export reads it. Nothing else holds a copy.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePluginContext, useTheme } from './context.ts';
import { injectStyles, removeStyles } from './styles.ts';
import { loadStorage, saveStorage } from './storage.ts';
import { unloadPreviewFonts } from './fonts.ts';
import { copyText } from './clipboard.ts';
import { appendLineOnce, readFile, statFile, writeFile, type FileInfo } from './files.ts';
import { scanProject } from './scan.ts';
import { draftWithClaude, importAgentDraft, writeBriefForAgent } from './ai.ts';
import { ARCHETYPE_DEFAULTS, findPreset } from './presets.ts';
import { buildGuide, buildPrompt, buildTokenBlock, POINTER_LINE } from './markdown.ts';
import { defaultGuide, isUsable, mergeGuide, type DeepPartial, type StyleGuide } from './model.ts';
import { Preview } from './ui/preview.tsx';
import {
  BrandTab,
  ColourTab,
  ComponentsTab,
  ExportTab,
  LayoutTab,
  RulesTab,
  StartTab,
  TABS,
  TypeTab,
  VoiceTab,
  type TabId,
} from './ui/tabs.tsx';

const GUIDE_PATH = 'STYLEGUIDE.md';
const ALTERNATE_PATH = 'STYLEGUIDE.new.md';

/** Persisted shape. Versioned so an older blob is ignored, not half-read. */
interface StoredData {
  schema?: 1;
  guide?: StyleGuide;
  /** The "describe this site" box on the Start tab. */
  description?: string;
  lastTab?: TabId;
}

function Icon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="9" />
      <circle cx="8.5" cy="9.5" r="1.3" fill="currentColor" stroke="none" />
      <circle cx="15.5" cy="9.5" r="1.3" fill="currentColor" stroke="none" />
      <circle cx="12" cy="16" r="1.3" fill="currentColor" stroke="none" />
    </svg>
  );
}

function Panel({ onClose }: { onClose: () => void }) {
  const ctx = usePluginContext();
  const theme = useTheme();

  /**
   * Ship Studio rebuilds the context object several times a second, so `ctx`
   * must never appear in a dependency array — an effect keyed on it would
   * re-run constantly and overwrite whatever is being typed. Keep the newest
   * one in a ref and read it from inside effects and callbacks instead.
   */
  const ctxRef = useRef(ctx);
  ctxRef.current = ctx;

  const [guide, setGuide] = useState<StyleGuide>(() => defaultGuide(ctx?.project?.name ?? ''));
  const [tab, setTab] = useState<TabId>('start');
  const [description, setDescription] = useState('');
  const [hydrated, setHydrated] = useState(false);

  /** Which long-running action is in flight, so buttons can disable themselves. */
  const [busy, setBusy] = useState<string | null>(null);
  const [status, setStatus] = useState<{ text: string; tone: 'info' | 'error' } | null>(null);
  const [scanReport, setScanReport] = useState<{ found: string[]; missing: string[] } | null>(null);
  /** Set when STYLEGUIDE.md already exists and we need an answer before writing. */
  const [pendingSave, setPendingSave] = useState<FileInfo | null>(null);

  // ---- hydrate once ----------------------------------------------------

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const context = ctxRef.current;
      if (!context?.project) {
        setHydrated(true);
        return;
      }
      const data = (await loadStorage(context)) as StoredData;
      if (cancelled) return;

      if (data.schema === 1 && data.guide) {
        // Merge onto the defaults so a guide saved by an older build still has
        // every field the current UI expects.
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

  // ---- autosave --------------------------------------------------------

  // Debounced: typing a sentence shouldn't mean a write per keystroke.
  useEffect(() => {
    if (!hydrated) return;
    const timer = setTimeout(() => {
      const context = ctxRef.current;
      if (!context?.project) return;
      void saveStorage(context, { schema: 1, guide, description, lastTab: tab } as Record<
        string,
        unknown
      >);
    }, 700);
    return () => clearTimeout(timer);
  }, [guide, description, tab, hydrated]);

  // ---- editing ---------------------------------------------------------

  /**
   * The single way anything in the guide changes.
   *
   * Also stamps the edit time, so the exported document says when these
   * decisions were actually made rather than when the file happened to be
   * written.
   */
  const patch = useCallback((value: DeepPartial<StyleGuide>) => {
    setGuide((current) =>
      mergeGuide(current, { ...value, meta: { ...value.meta, updatedAt: new Date().toISOString() } })
    );
  }, []);

  const documentText = useMemo(() => buildGuide(guide), [guide]);

  // ---- helpers ---------------------------------------------------------

  /** Run an async action with the busy flag, a status line, and error handling. */
  const run = useCallback(async (key: string, action: () => Promise<string | null>) => {
    setBusy(key);
    setStatus(null);
    try {
      const message = await action();
      if (message) setStatus({ text: message, tone: 'info' });
    } catch (error) {
      setStatus({ text: error instanceof Error ? error.message : String(error), tone: 'error' });
    } finally {
      setBusy(null);
    }
  }, []);

  // ---- start-tab actions ----------------------------------------------

  const onScan = () =>
    void run('scan', async () => {
      const context = ctxRef.current;
      if (!context?.project) return null;
      const result = await scanProject(context.shell);
      setScanReport({ found: result.found, missing: result.missing });
      patch(result.patch);
      return `Scanned ${context.project.name}.`;
    });

  const onPreset = (presetId: string) => {
    const preset = findPreset(presetId);
    if (!preset) return;
    patch(preset.patch);
    // Only suggest adjectives when there aren't any — never overwrite the
    // user's own words with a preset's.
    if (!guide.brand.adjectives.some((word) => word.trim())) {
      patch({ brand: { adjectives: preset.adjectives } });
    }
    setStatus({ text: `Applied "${preset.label}". Adjust anything on the other tabs.`, tone: 'info' });
  };

  const onArchetypeDefaults = () => {
    patch(ARCHETYPE_DEFAULTS[guide.brand.archetype]);
    setStatus({ text: `Applied ${guide.brand.archetype} conventions to Layout.`, tone: 'info' });
  };

  /** Everything the AI is given to work from. */
  const draftInput = useCallback(async () => {
    const context = ctxRef.current;
    const siteMd = context ? await readFile(context.shell, 'SITE.md') : null;
    return {
      siteName: guide.meta.siteName,
      description,
      siteMd,
      existingTokens: buildTokenBlock(guide),
    };
  }, [guide, description]);

  const onDraftWithClaude = () =>
    void run('draft', async () => {
      const context = ctxRef.current;
      if (!context?.project) return null;
      const outcome = await draftWithClaude(context.shell, await draftInput());
      if (!outcome.ok) throw new Error(outcome.message);
      patch(outcome.patch);
      return 'Draft applied. Everything is still editable — check the Colour and Voice tabs first.';
    });

  const onAskAgent = () =>
    void run('agent', async () => {
      const context = ctxRef.current;
      if (!context?.project) return null;
      const command = await writeBriefForAgent(context.shell, await draftInput());
      const copied = await copyText(command);
      context.actions.focusTerminal();
      return copied
        ? 'Brief written. Paste the copied line into the terminal, then press "Import draft".'
        : 'Brief written to .shipstudio/styleguide/brief.md — tell the agent to read it.';
    });

  const onImportDraft = () =>
    void run('import', async () => {
      const context = ctxRef.current;
      if (!context?.project) return null;
      const outcome = await importAgentDraft(context.shell);
      if (!outcome.ok) throw new Error(outcome.message);
      patch(outcome.patch);
      return 'Draft imported.';
    });

  const onReset = () => {
    const context = ctxRef.current;
    setGuide(defaultGuide(context?.project?.name ?? ''));
    setScanReport(null);
    setStatus({ text: 'Reset to a blank guide.', tone: 'info' });
  };

  // ---- export actions --------------------------------------------------

  const onCopy = () =>
    void run('copy', async () => {
      const copied = await copyText(buildPrompt(guide));
      if (!copied) throw new Error('Could not reach the clipboard. Save STYLEGUIDE.md instead.');
      return 'Style guide copied — paste it into any AI chat.';
    });

  /** Write the document to a specific path, after the overwrite question is settled. */
  const writeGuideTo = (path: string) =>
    void run('save', async () => {
      const context = ctxRef.current;
      if (!context?.project) return null;
      await writeFile(context.shell, path, documentText);
      setPendingSave(null);
      context.actions.showToast(`${path} written`, 'success');
      context.actions.refreshGitStatus();
      return `Written to ${path}. Review it before you commit.`;
    });

  const onSave = () =>
    void run('save', async () => {
      const context = ctxRef.current;
      if (!context?.project) return null;
      const info = await statFile(context.shell, GUIDE_PATH);
      if (info.exists) {
        // Never silently overwrite someone's existing file.
        setPendingSave(info);
        return null;
      }
      await writeFile(context.shell, GUIDE_PATH, documentText);
      context.actions.showToast('STYLEGUIDE.md written', 'success');
      context.actions.refreshGitStatus();
      return `Written to ${GUIDE_PATH}. Review it before you commit.`;
    });

  const onAddPointer = (file: string) =>
    void run('pointer', async () => {
      const context = ctxRef.current;
      if (!context?.project) return null;
      const result = await appendLineOnce(context.shell, file, POINTER_LINE);
      context.actions.refreshGitStatus();
      return result === 'added' ? `Pointer added to ${file}.` : `${file} already points at the guide.`;
    });

  // ---- render ----------------------------------------------------------

  if (!ctx?.project) {
    return (
      <Shell title="Style Guide" onClose={onClose}>
        <div style={{ color: theme.textMuted, textAlign: 'center', padding: 40, fontSize: 13 }}>
          Open a project first — a style guide belongs to a site.
        </div>
      </Shell>
    );
  }

  return (
    <Shell
      title="Style Guide"
      subtitle={guide.meta.siteName || ctx.project.name}
      onClose={onClose}
      confirm={
        pendingSave ? (
          <div
            style={{
              background: theme.bgSecondary,
              borderTop: `1px solid ${theme.border}`,
              padding: '10px 14px',
              fontSize: 12,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              flexWrap: 'wrap',
            }}
          >
            <span style={{ flex: 1, color: theme.textSecondary }}>
              <strong>{GUIDE_PATH}</strong> already exists — {formatBytes(pendingSave.size)}, last
              changed {formatDate(pendingSave.modified)}.
            </span>
            <button
              className="styleg-btn"
              style={{ background: theme.bgTertiary, color: theme.textSecondary }}
              onClick={() => setPendingSave(null)}
            >
              Cancel
            </button>
            <button
              className="styleg-btn"
              style={{ background: theme.bgTertiary, color: theme.textSecondary }}
              onClick={() => writeGuideTo(ALTERNATE_PATH)}
            >
              Save as {ALTERNATE_PATH}
            </button>
            <button
              className="styleg-btn"
              style={{ background: theme.error, color: '#fff' }}
              onClick={() => writeGuideTo(GUIDE_PATH)}
            >
              Overwrite
            </button>
          </div>
        ) : null
      }
      footer={
        <>
          <span style={{ color: status?.tone === 'error' ? theme.error : theme.textMuted, flex: 1 }}>
            {status?.text ??
              (isUsable(guide)
                ? 'Autosaved to this project. Nothing is written to your site until you export.'
                : 'Add a site name on the Brand tab — the guide is exportable without one, but it will be titled “Style guide — ”.')}
          </span>
          <button
            className="styleg-btn"
            style={{ background: theme.bgTertiary, color: theme.textSecondary }}
            onClick={onCopy}
            disabled={busy !== null}
          >
            Copy AI prompt
          </button>
          <button
            className="styleg-btn"
            style={{ background: theme.action, color: theme.actionText }}
            onClick={onSave}
            disabled={busy !== null}
          >
            {busy === 'save' ? <span className="styleg-spinner" /> : null}
            Save STYLEGUIDE.md
          </button>
        </>
      }
    >
      <div className="styleg-body">
        <div className="styleg-form">
          <div className="styleg-tabs" style={{ borderBottom: `1px solid ${theme.border}` }}>
            {TABS.map((item) => (
              <button
                key={item.id}
                className="styleg-tab"
                style={{
                  background: tab === item.id ? theme.bgSecondary : 'transparent',
                  color: tab === item.id ? theme.textPrimary : theme.textMuted,
                  fontWeight: tab === item.id ? 600 : 400,
                }}
                onClick={() => setTab(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="styleg-tab-body">
            {tab === 'start' ? (
              <StartTab
                guide={guide}
                patch={patch}
                busy={busy}
                scanReport={scanReport}
                description={description}
                onDescriptionChange={setDescription}
                onScan={onScan}
                onPreset={onPreset}
                onArchetypeDefaults={onArchetypeDefaults}
                onDraftWithClaude={onDraftWithClaude}
                onAskAgent={onAskAgent}
                onImportDraft={onImportDraft}
                onReset={onReset}
              />
            ) : null}
            {tab === 'brand' ? <BrandTab guide={guide} patch={patch} /> : null}
            {tab === 'colour' ? <ColourTab guide={guide} patch={patch} /> : null}
            {tab === 'type' ? <TypeTab guide={guide} patch={patch} /> : null}
            {tab === 'layout' ? <LayoutTab guide={guide} patch={patch} /> : null}
            {tab === 'components' ? <ComponentsTab guide={guide} patch={patch} /> : null}
            {tab === 'voice' ? <VoiceTab guide={guide} patch={patch} /> : null}
            {tab === 'rules' ? <RulesTab guide={guide} patch={patch} /> : null}
            {tab === 'export' ? (
              <ExportTab
                guide={guide}
                patch={patch}
                busy={busy}
                document={documentText}
                pointerLine={POINTER_LINE}
                onCopy={onCopy}
                onSave={onSave}
                onAddPointer={onAddPointer}
              />
            ) : null}
          </div>
        </div>

        <div className="styleg-pane" style={{ background: theme.bgSecondary }}>
          <Preview guide={guide} />
        </div>
      </div>
    </Shell>
  );
}

// ---------------------------------------------------------------------------
// Chrome
// ---------------------------------------------------------------------------

function Shell({
  title,
  subtitle,
  onClose,
  children,
  footer,
  confirm,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
  confirm?: React.ReactNode;
}) {
  const theme = useTheme();

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="styleg-overlay" onClick={onClose}>
      <div
        className="styleg-modal"
        style={
          {
            background: theme.bgPrimary,
            color: theme.textPrimary,
            border: `1px solid ${theme.border}`,
            // Published as a custom property so the stylesheet can use the host
            // theme's border colour in media queries.
            '--styleg-border': theme.border,
          } as React.CSSProperties
        }
        onClick={(event) => event.stopPropagation()}
      >
        <div className="styleg-modal-header" style={{ borderBottom: `1px solid ${theme.border}` }}>
          <span>{title}</span>
          {subtitle ? (
            <span className="styleg-sub" style={{ color: theme.textMuted }}>
              {subtitle}
            </span>
          ) : null}
          <button className="styleg-close" style={{ color: theme.textMuted }} onClick={onClose}>
            ✕
          </button>
        </div>

        {children}
        {confirm}

        {footer ? (
          <div className="styleg-modal-footer" style={{ borderTop: `1px solid ${theme.border}` }}>
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}

/** "4.2 KB" — enough precision to recognise a file. */
function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} bytes`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function formatDate(iso: string): string {
  if (!iso) return 'unknown';
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

function ToolbarButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        className="toolbar-icon-btn"
        title="Style Guide — design rules for your AI"
        onClick={() => setOpen(true)}
      >
        <Icon />
      </button>
      {open ? <Panel onClose={() => setOpen(false)} /> : null}
    </>
  );
}

export const name = 'Style Guide';
export const slots = { toolbar: ToolbarButton };

export function onActivate() {
  injectStyles();
}

export function onDeactivate() {
  removeStyles();
  unloadPreviewFonts();
}
