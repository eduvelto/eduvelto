// Eduvelto app — Recent Activity store (v0.2.2, 10 Dec 2026).
//
// The Home screen lists REAL scanned exports only. recordAppScan()
// writes to localStorage when the page is under /app* and is a
// no-op elsewhere (the website scanner shares the code).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadAppRecentFiles, recordAppScan } from '../../../lib/appRecentFiles';

function stubStorage() {
  const store: Record<string, string> = {};
  const storage = {
    getItem: (k: string) => store[k] ?? null,
    setItem: (k: string, v: string) => {
      store[k] = v;
    },
    removeItem: (k: string) => {
      delete store[k];
    },
  };
  vi.stubGlobal('localStorage', storage);
  return store;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('appRecentFiles', () => {
  it('records a scan under /app and loads it back', () => {
    stubStorage();
    vi.stubGlobal('window', { location: { pathname: '/app/scanner' } });
    recordAppScan('scan.pdf', 1850000);
    const files = loadAppRecentFiles();
    expect(files.length).toBe(1);
    expect(files[0].name).toBe('scan.pdf');
    expect(files[0].size).toBe(1850000);
    expect(files[0].kind).toBe('scanned');
  });

  it('is a no-op outside /app (website scanner shares the code)', () => {
    stubStorage();
    vi.stubGlobal('window', { location: { pathname: '/bn/tools/scan-to-pdf' } });
    recordAppScan('scan.pdf', 1000);
    expect(loadAppRecentFiles()).toEqual([]);
  });

  it('returns [] when storage is empty or corrupt', () => {
    stubStorage();
    expect(loadAppRecentFiles()).toEqual([]);
    (globalThis as unknown as { localStorage: Storage }).localStorage.setItem(
      'eduvelto-app-recent-files',
      'not-json{{{',
    );
    expect(loadAppRecentFiles()).toEqual([]);
  });
});
