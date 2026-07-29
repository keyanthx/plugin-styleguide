/**
 * Dev preview entry point. `npm run preview` renders the toolbar slot the way
 * Ship Studio would, against the fake context in `setup.ts`.
 */
import { PreviewPluginContext, makeContext } from './setup.ts';
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { onActivate, slots } from '../src/index.tsx';

onActivate();

const Toolbar = slots.toolbar;

/**
 * Stands in for Ship Studio's workspace: it re-renders on its own schedule and
 * hands the plugin a brand-new context object each time, the way PluginSlot
 * does. Without this the preview would be a friendlier environment than the
 * real one and would keep hiding context-churn bugs — inputs that reset
 * themselves, views that bounce back, shell commands firing in a loop.
 */
function Host() {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((value) => value + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const ctx = makeContext(); // new identity every render, exactly like the host
  (window as unknown as Record<string, unknown>).__SHIPSTUDIO_PLUGIN_CONTEXT__ = ctx;

  return (
    <PreviewPluginContext.Provider value={ctx}>
      <Toolbar />
      <span style={{ fontSize: 10, color: 'var(--text-muted)', marginLeft: 10 }}>
        host renders: {tick}
      </span>
    </PreviewPluginContext.Provider>
  );
}

const root = document.getElementById('root');
if (root) createRoot(root).render(<Host />);
