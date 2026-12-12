// Eduvelto — stale-chunk recovery (12 Dec 2026, owner screenshot:
// /bn/tools showed the ErrorBoundary fallback repeatedly).
//
// ROOT CAUSE: the site deploys many times a day. A page opened before
// a deploy holds the OLD build's lazy-chunk filenames; after the
// deploy those hashed files no longer exist, so navigating to a lazy
// route (e.g. ToolsHubPage) fails with "Failed to fetch dynamically
// imported module". React.lazy caches the rejected promise, so the
// ErrorBoundary's state-reset "retry" re-threw instantly — the owner
// was stuck on the fallback until a manual full reload. Reproduced
// live 12 Dec 2026 by fulfilling a lazy chunk with index.html (what
// Cloudflare Pages' SPA fallback returns for a deleted chunk).
//
// FIX: a chunk-load error triggers ONE automatic full reload (the
// reload fetches the fresh index.html + current chunk names). A
// sessionStorage timestamp guards against loops: at most one
// auto-reload per RELOAD_WINDOW_MS; if the chunk is genuinely broken
// the fallback shows instead of reloading forever.

const RELOAD_KEY = 'eduvelto-chunk-reload-at';
export const RELOAD_WINDOW_MS = 30_000;

/** True for dynamic-import / lazy-chunk load failures across browsers. */
export function isChunkLoadError(error: unknown): boolean {
  if (!error) return false;
  const name = (error as { name?: string }).name ?? '';
  const message = error instanceof Error ? error.message : String(error);
  return (
    name === 'ChunkLoadError' ||
    /Failed to fetch dynamically imported module/i.test(message) ||
    /error loading dynamically imported module/i.test(message) ||
    /Importing a module script failed/i.test(message) ||
    /Loading chunk [\w-]+ failed/i.test(message) ||
    /Failed to load module script/i.test(message)
  );
}

interface ReloadDeps {
  storage?: Pick<Storage, 'getItem' | 'setItem'> | null;
  reload?: () => void;
  now?: () => number;
}

/**
 * Reload once to pick up the current build. Returns true if a reload
 * was triggered. Injectable deps for tests; defaults use the browser.
 */
export function reloadForStaleChunk(deps: ReloadDeps = {}): boolean {
  const now = deps.now ?? (() => Date.now());
  const reload =
    deps.reload ??
    (() => {
      if (typeof window !== 'undefined') window.location.reload();
    });
  let storage = deps.storage;
  if (storage === undefined) {
    try {
      storage = typeof window !== 'undefined' ? window.sessionStorage : null;
    } catch {
      storage = null; // storage blocked — still reload once via caller flow
    }
  }
  if (storage) {
    try {
      const last = Number(storage.getItem(RELOAD_KEY) ?? 0);
      if (last && now() - last < RELOAD_WINDOW_MS) return false;
      storage.setItem(RELOAD_KEY, String(now()));
    } catch {
      // Ignore storage failures; the reload below is still correct.
    }
  }
  reload();
  return true;
}
