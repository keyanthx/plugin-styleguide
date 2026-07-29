/**
 * Style Guide — a Ship Studio plugin.
 *
 * GUI rethought with hierarchy: 5 nav sections (left rail), proportional
 * palette hearth, severity-ordered contrast, Always/Never promoted.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePluginContext, useTheme } from './context.ts';
import { injectStyles, removeStyles } from './styles.ts';
import { unloadPreviewFonts } from './fonts.ts';
import { copyText } from './clipboard.ts';
import { appendLineOnce, readFile, statFile, writeFile, type FileInfo } from './files.ts';
import { scanProject } from './scan.ts';
import { draftWith, detectProviders, importAgentDraft, writeBriefForAgent, PROVIDERS, type ProviderId } from './ai.ts';
import { ARCHETYPE_DEFAULTS, findPreset, STYLE_PRESETS } from './presets.ts';
import { buildGuide, buildPrompt, buildTokenBlock, POINTER_LINE } from './markdown.ts';
import { defaultGuide, isUsable, mergeGuide, type DeepPartial, type StyleGuide } from './model.ts';
import { Preview } from './ui/preview.tsx';
import {
  ComponentsTab,
  DirectionTab,
  ExportTab,
  GuardrailsTab,
  TokensTab,
  type SectionProps,
} from './ui/tabs.tsx';
import { Nav, sectionCompleteness, type SectionId } from './ui/nav.tsx';
import { Icon } from './ui/icons.tsx';
import { loadStorage, saveStorage } from './storage.ts';

const GUIDE_PATH = 'STYLEGUIDE.md';
const ALTERNATE_PATH = 'STYLEGUIDE.new.md';

interface StoredData {
  schema?: 1;
  guide?: StyleGuide;
  description?: string;
  lastSection?: SectionId;
  provider?: ProviderId;
}

function ToolbarIcon() {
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

  const ctxRef = useRef(ctx);
  ctxRef.current = ctx;

  const [guide, setGuide] = useState<StyleGuide>(() => defaultGuide(ctx?.project?.name ?? ''));
  const [section, setSection] = useState<SectionId>('direction');
  const [description, setDescription] = useState('');
  const [hydrated, setHydrated] = useState(false);
  const [provider, setProvider] = useState<ProviderId>('claude');
  const [availableProviders, setAvailableProviders] = useState<ProviderId[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [status, setStatus] = useState<{ text: string; tone: 'info' | 'error' } | null>(null);
  const [scanReport, setScanReport] = useState<{ found: string[]; missing: string[] } | null>(null);
  const [pendingSave, setPendingSave] = useState<FileInfo | null>(null);
  const [presetsOpen, setPresetsOpen] = useState(false);

  // ---- hydrate ----------------------------------------------------------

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
        setGuide(mergeGuide(defaultGuide(context.project.name), data.guide));
        if (data.lastSection) setSection(data.lastSection);
      } else {
        setGuide(defaultGuide(context.project.name));
      }
      if (data.description) setDescription(data.description);

      const avail = await detectProviders(context.shell);
      if (!cancelled) setAvailableProviders(avail);
      const stored = data.provider;
      if (stored && avail.includes(stored)) {
        setProvider(stored);
      } else if (avail.length > 0) {
        setProvider(avail[0]);
      }

      setHydrated(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // ---- autosave ----------------------------------------------------------

  useEffect(() => {
    if (!hydrated) return;
    const timer = setTimeout(() => {
      const context = ctxRef.current;
      if (!context?.project) return;
      void saveStorage(context, {
        schema: 1,
        guide,
        description,
        lastSection: section,
        provider,
      } as Record<string, unknown>);
    }, 700);
    return () => clearTimeout(timer);
  }, [guide, description, section, provider, hydrated]);

  // ---- editing -----------------------------------------------------------

  const patch = useCallback((value: DeepPartial<StyleGuide>) => {
    setGuide((current) =>
      mergeGuide(current, {
        ...value,
        meta: { ...value.meta, updatedAt: new Date().toISOString() },
      })
    );
  }, []);

  const documentText = useMemo(() => buildGuide(guide), [guide]);

  const completeness = useMemo(() => sectionCompleteness(guide), [guide]);

  // ---- helpers -----------------------------------------------------------

  const run = useCallback(async (key: string, action: () => Promise<string | null>) => {
    setBusy(key);
    setStatus(null);
    try {
      const message = await action();
      if (message) setStatus({ text: message, tone: 'info' });
    } catch (error) {
      setStatus({
        text: error instanceof Error ? error.message : String(error),
        tone: 'error',
      });
    } finally {
      setBusy(null);
    }
  }, []);

  // ---- shelf actions -----------------------------------------------------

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
    if (!guide.brand.adjectives.some((word) => word.trim())) {
      patch({ brand: { adjectives: preset.adjectives } });
    }
    setPresetsOpen(false);
    setStatus({
      text: `Applied "${preset.label}". Adjust anything on the other sections.`,
      tone: 'info',
    });
  };

  const onArchetypeDefaults = () => {
    patch(ARCHETYPE_DEFAULTS[guide.brand.archetype]);
    setStatus({
      text: `Applied ${guide.brand.archetype} conventions to Layout.`,
      tone: 'info',
    });
  };

  // ---- AI draft ----------------------------------------------------------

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

  const onDraftWith = () =>
    void run('draft', async () => {
      const context = ctxRef.current;
      if (!context?.project) return null;
      const outcome = await draftWith(context.shell, provider, await draftInput());
      if (!outcome.ok) throw new Error(outcome.message);
      patch(outcome.patch);
      return 'Draft applied. Everything is still editable — check the Colour and Voice sections first.';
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

  // ---- export ------------------------------------------------------------

  const onCopy = () =>
    void run('copy', async () => {
      const copied = await copyText(buildPrompt(guide));
      if (!copied)
        throw new Error('Could not reach the clipboard. Save STYLEGUIDE.md instead.');
      return 'Style guide copied — paste it into any AI chat.';
    });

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
      return result === 'added'
        ? `Pointer added to ${file}.`
        : `${file} already points at the guide.`;
    });

  // ---- render ------------------------------------------------------------

  const sharedSectionProps: SectionProps = { guide, patch };

  if (!ctx?.project) {
    return (
      <Shell title="Style Guide" onClose={onClose}>
        <div
          style={{
            color: theme.textMuted,
            textAlign: 'center',
            padding: 40,
            fontSize: 13,
          }}
        >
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
              <strong>{GUIDE_PATH}</strong> already exists — {formatBytes(pendingSave.size)},
              last changed {formatDate(pendingSave.modified)}.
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
          <span
            style={{
              color: status?.tone === 'error' ? theme.error : theme.textMuted,
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            {status ? (
              <Icon
                name={status.tone === 'error' ? 'alert-triangle' : 'check-circle'}
                size={13}
              />
            ) : null}
            {status?.text ??
              (isUsable(guide)
                ? 'Autosaved to this project. Nothing is written to your site until you export.'
                : 'Add a site name and pick a palette — the guide is exportable without them, but it will be thin.')}
          </span>
          <button
            className="styleg-btn"
            style={{ background: theme.bgTertiary, color: theme.textSecondary }}
            onClick={onCopy}
            disabled={busy !== null}
          >
            <Icon name="clipboard" size={12} />
            Copy AI prompt
          </button>
          <button
            className="styleg-btn"
            style={{ background: theme.action, color: theme.actionText }}
            onClick={onSave}
            disabled={busy !== null}
          >
            {busy === 'save' ? <span className="styleg-spinner" /> : <Icon name="disk" size={12} />}
            Save STYLEGUIDE.md
          </button>
        </>
      }
    >
      {/* ---- quick-start shelf ---- */}
      <div className="styleg-shelf" style={{ borderColor: theme.border }}>
        <button
          type="button"
          className="styleg-shelf-btn"
          style={{ background: theme.bgTertiary, color: theme.textSecondary }}
          onClick={onScan}
          disabled={busy !== null}
          title="Scan this project"
        >
          <Icon name="scan" size={12} />
          {busy === 'scan' ? 'Scanning…' : 'Scan'}
        </button>

        <div style={{ position: 'relative' }}>
          <button
            type="button"
            className="styleg-shelf-btn"
            style={{ background: theme.bgTertiary, color: theme.textSecondary }}
            onClick={() => setPresetsOpen((prev) => !prev)}
            disabled={busy !== null}
          >
            <Icon name="grid" size={12} />
            Presets ▾
          </button>
          {presetsOpen ? (
            <div
              style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                marginTop: 4,
                width: 240,
                background: theme.bgPrimary,
                border: `1px solid ${theme.border}`,
                borderRadius: 6,
                zIndex: 10,
                boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
              }}
            >
              {STYLE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className="styleg-preset-card"
                  style={{
                    display: 'block',
                    width: '100%',
                    textAlign: 'left',
                    background: 'none',
                    color: theme.textSecondary,
                    fontSize: 11,
                    padding: '8px 10px',
                    border: 'none',
                    borderRadius: 0,
                    fontFamily: 'inherit',
                    cursor: 'pointer',
                  }}
                  onClick={() => onPreset(preset.id)}
                >
                  {/* Mini live specimen */}
                  <div
                    className="styleg-preset-specimen"
                    style={{
                      background: preset.swatches[0],
                      color: '#1c1917',
                      borderRadius: 4,
                      padding: '5px 7px',
                      marginBottom: 6,
                      fontSize: 13,
                      fontWeight: 600,
                      lineHeight: 1.2,
                      fontFamily: preset.fontPair.split(' · ')[0] + ', sans-serif',
                    }}
                  >
                    Ag
                    <span
                      style={{
                        color: preset.swatches[2],
                        textDecoration: 'underline',
                        fontSize: 11,
                      }}
                    >
                      {' '}link
                    </span>
                  </div>
                  <strong style={{ display: 'block', fontSize: 11 }}>{preset.label}</strong>
                  <span
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      marginTop: 2,
                    }}
                  >
                    {preset.swatches.map((hex, i) => (
                      <span
                        key={i}
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          background: hex,
                          display: 'inline-block',
                          border: '1px solid rgba(128,128,128,0.3)',
                        }}
                      />
                    ))}
                    <span style={{ fontSize: 10, color: theme.textMuted }}>
                      {preset.fontPair}
                    </span>
                  </span>
                </button>
              ))}
              <button
                type="button"
                style={{
                  display: 'block',
                  width: '100%',
                  textAlign: 'left',
                  background: 'none',
                  color: theme.textMuted,
                  fontSize: 10,
                  padding: '5px 10px',
                  border: 'none',
                  borderTop: `1px solid ${theme.border}`,
                  borderRadius: 0,
                  fontFamily: 'inherit',
                  cursor: 'pointer',
                }}
                onClick={() => setPresetsOpen(false)}
              >
                Close
              </button>
            </div>
          ) : null}
        </div>

        <button
          type="button"
          className="styleg-shelf-btn"
          style={{ background: theme.bgTertiary, color: theme.textSecondary }}
          onClick={onImportDraft}
          disabled={busy !== null}
        >
          <Icon name="download" size={12} />
          Import
        </button>

        <button
          type="button"
          className="styleg-shelf-btn"
          style={{ background: theme.bgTertiary, color: theme.textSecondary }}
          onClick={onArchetypeDefaults}
          disabled={busy !== null}
        >
          <Icon name="cube" size={12} />
          Archetype
        </button>

        <span className="styleg-shelf-spacer" />

        <button
          type="button"
          className="styleg-ghost-link"
          style={{ color: theme.textMuted }}
          onClick={onReset}
          disabled={busy !== null}
        >
          <Icon name="undo" size={12} />
          Reset
        </button>
      </div>

      {/* ---- main body ---- */}
      <div className="styleg-body">
        <Nav active={section} onSelect={setSection} completeness={completeness} />

        <div className="styleg-form">
          <div className="styleg-tab-body">
            {section === 'direction' ? (
              <>
                <AIDraftBlock
                  description={description}
                  onDescriptionChange={setDescription}
                  provider={provider}
                  availableProviders={availableProviders}
                  onProviderChange={setProvider}
                  onDraftWith={onDraftWith}
                  onAskAgent={onAskAgent}
                  busy={busy}
                />
                <DirectionTab {...sharedSectionProps} />
              </>
            ) : null}
            {section === 'tokens' ? <TokensTab {...sharedSectionProps} /> : null}
            {section === 'components' ? <ComponentsTab {...sharedSectionProps} /> : null}
            {section === 'guardrails' ? <GuardrailsTab {...sharedSectionProps} /> : null}
            {section === 'export' ? (
              <ExportTab
                {...sharedSectionProps}
                document={documentText}
                onCopy={onCopy}
                onSave={onSave}
                busy={busy}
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
// AI draft block (shown at top of Direction section)
// ---------------------------------------------------------------------------

function AIDraftBlock({
  description,
  onDescriptionChange,
  provider,
  availableProviders,
  onProviderChange,
  onDraftWith,
  onAskAgent,
  busy,
}: {
  description: string;
  onDescriptionChange: (v: string) => void;
  provider: ProviderId;
  availableProviders: ProviderId[];
  onProviderChange: (v: ProviderId) => void;
  onDraftWith: () => void;
  onAskAgent: () => void;
  busy: string | null;
}) {
  const theme = useTheme();
  const providerLabel = PROVIDERS[provider]?.label ?? provider;

  return (
    <div
      style={{
        marginBottom: 16,
        padding: 12,
        borderRadius: 8,
        background: theme.bgSecondary,
        border: `1px solid ${theme.border}`,
      }}
    >
      <div style={{ fontSize: 11, fontWeight: 600, marginBottom: 6, color: theme.textMuted }}>
        DRAFT WITH AI
      </div>
      <textarea
        className="styleg-textarea"
        style={{
          background: theme.bgTertiary,
          color: theme.textPrimary,
          border: `1px solid ${theme.border}`,
          marginBottom: 8,
          resize: 'vertical',
          minHeight: 56,
        }}
        value={description}
        rows={3}
        placeholder="A four-person architecture practice in Munich. Restrained, image-led, aimed at private clients planning a renovation."
        onChange={(e) => onDescriptionChange(e.target.value)}
      />
      <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
        {availableProviders.length > 1
          ? availableProviders.map((id) => {
              const active = id === provider;
              const label = PROVIDERS[id]?.label ?? id;
              const letter = label.charAt(0).toUpperCase();
              return (
                <button
                  key={id}
                  type="button"
                  className="styleg-shelf-btn"
                  style={{
                    background: active ? theme.action : theme.bgTertiary,
                    color: active ? theme.actionText : theme.textSecondary,
                    border: active ? `1px solid ${theme.accent}` : `1px solid ${theme.border}`,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                  }}
                  onClick={() => onProviderChange(id)}
                  title={label}
                >
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 16,
                      height: 16,
                      borderRadius: '50%',
                      background: active ? 'rgba(255,255,255,0.2)' : theme.bgSecondary,
                      fontSize: 9,
                      fontWeight: 700,
                      lineHeight: 1,
                    }}
                  >
                    {letter}
                  </span>
                  {label}
                </button>
              );
            })
          : null}
        <button
          type="button"
          className="styleg-btn"
          style={{ background: theme.action, color: theme.actionText, fontSize: 11 }}
          onClick={onDraftWith}
          disabled={busy !== null}
        >
          {busy === 'draft' ? <span className="styleg-spinner" /> : null}
          {busy === 'draft'
            ? 'Drafting…'
            : `Draft with ${availableProviders.length > 1 ? '' : 'AI'}`}
        </button>
        <button
          type="button"
          className="styleg-btn"
          style={{
            background: theme.bgTertiary,
            color: theme.textSecondary,
            fontSize: 11,
          }}
          onClick={onAskAgent}
          disabled={busy !== null}
        >
          Ask the agent instead
        </button>
      </div>
    </div>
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
            '--styleg-border': theme.border,
          } as React.CSSProperties
        }
        onClick={(event) => event.stopPropagation()}
      >
        <div
          className="styleg-modal-header"
          style={{ borderBottom: `1px solid ${theme.border}` }}
        >
          <span>{title}</span>
          {subtitle ? (
            <span className="styleg-sub" style={{ color: theme.textMuted }}>
              {subtitle}
            </span>
          ) : null}
          <button
            className="styleg-close"
            style={{ color: theme.textMuted }}
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        {children}
        {confirm}

        {footer ? (
          <div
            className="styleg-modal-footer"
            style={{ borderTop: `1px solid ${theme.border}` }}
          >
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}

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
        <ToolbarIcon />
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
