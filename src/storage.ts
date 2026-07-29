/**
 * Plugin storage helpers.
 *
 * Storage is one JSON blob per plugin per project, at
 * `{project}/.shipstudio/plugins/{id}/storage.json`, with whole-object
 * semantics — so every write is a read, merge, write.
 */
import type { PluginContextValue, Shell } from './types.ts';

export async function loadStorage<T extends Record<string, unknown>>(
  ctx: PluginContextValue
): Promise<Partial<T>> {
  try {
    return ((await ctx.storage.read()) ?? {}) as Partial<T>;
  } catch {
    // A corrupt or missing blob shouldn't take the panel down.
    return {};
  }
}

export async function saveStorage<T extends Record<string, unknown>>(
  ctx: PluginContextValue,
  patch: Partial<T>
): Promise<Partial<T>> {
  const current = await loadStorage<T>(ctx);
  const next = { ...current, ...patch };
  await ctx.storage.write(next as Record<string, unknown>);
  return next;
}

/**
 * True when this project's plugin storage is gitignored.
 *
 * Ship Studio's templates ignore `.shipstudio/`, but not every repo does — check
 * before storing an API key or anything else that shouldn't be committed, and
 * tell the user if it would be.
 */
export async function storageIsGitignored(shell: Shell, pluginId: string): Promise<boolean> {
  const result = await shell
    .exec('git', ['check-ignore', '-q', `.shipstudio/plugins/${pluginId}/storage.json`], {
      timeout: 15,
    })
    .catch(() => null);
  return result?.exit_code === 0;
}
