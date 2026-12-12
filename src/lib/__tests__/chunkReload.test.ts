import { describe, it, expect, vi } from 'vitest';
import { isChunkLoadError, reloadForStaleChunk, RELOAD_WINDOW_MS } from '../chunkReload';

describe('isChunkLoadError', () => {
  it('matches dynamic import failures', () => {
    expect(
      isChunkLoadError(
        new TypeError(
          'Failed to fetch dynamically imported module: https://eduvelto.com/assets/ToolsHubPage-x.js',
        ),
      ),
    ).toBe(true);
    expect(isChunkLoadError(new Error('error loading dynamically imported module'))).toBe(true);
    expect(isChunkLoadError(new Error('Importing a module script failed.'))).toBe(true);
    const named = new Error('x');
    named.name = 'ChunkLoadError';
    expect(isChunkLoadError(named)).toBe(true);
  });

  it('does not match ordinary render errors', () => {
    expect(isChunkLoadError(new Error('boom'))).toBe(false);
    expect(isChunkLoadError(null)).toBe(false);
    expect(isChunkLoadError(undefined)).toBe(false);
  });
});

describe('reloadForStaleChunk', () => {
  function fakeStorage() {
    const map = new Map<string, string>();
    return {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => void map.set(k, v),
    };
  }

  it('reloads once, then refuses inside the guard window (no loop)', () => {
    const storage = fakeStorage();
    const reload = vi.fn();
    expect(reloadForStaleChunk({ storage, reload, now: () => 100_000 })).toBe(true);
    expect(reload).toHaveBeenCalledTimes(1);
    expect(reloadForStaleChunk({ storage, reload, now: () => 100_000 + 5_000 })).toBe(false);
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('allows another reload after the guard window (a later deploy)', () => {
    const storage = fakeStorage();
    const reload = vi.fn();
    reloadForStaleChunk({ storage, reload, now: () => 100_000 });
    expect(
      reloadForStaleChunk({ storage, reload, now: () => 100_000 + RELOAD_WINDOW_MS + 1 }),
    ).toBe(true);
    expect(reload).toHaveBeenCalledTimes(2);
  });
});
