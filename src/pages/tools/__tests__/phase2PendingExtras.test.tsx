// Phase2 pending-137 slice C extras (18 Dec 2026): internet-speed-test
// upload-body bytes (regression: single getRandomValues call over 65,536
// bytes throws QuotaExceededError, so upload measurement always failed)
// and cover-letter-builder alias page render (initialTab='letter').
import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import React from 'react';
import { randomBytes } from '../InternetSpeedTestTool';
import { MemoryRouter } from 'react-router-dom';

vi.mock('../../../lib/auth', () => ({
  useAuth: () => ({ user: null, profile: null, saveProfile: vi.fn(() => Promise.resolve()) }),
}));

describe('internet-speed-test upload body', () => {
  it('fills 2 MiB without QuotaExceededError and is not all zeros', () => {
    const buf = randomBytes(2 * 1024 * 1024);
    expect(buf).toHaveLength(2 * 1024 * 1024);
    expect(buf.some((b) => b !== 0)).toBe(true);
    expect(randomBytes(0)).toHaveLength(0);
    expect(randomBytes(65537)).toHaveLength(65537);
  });
});

describe('cover-letter-builder alias', () => {
  it('renders OpportunityCvBuilderPage with letter tab in bn+en', async () => {
    for (const lang of ['bn', 'en']) {
      const store: Record<string, string> = { 'eduvelto-language': lang };
      (globalThis as unknown as { window: unknown }).window = {
        location: { hostname: 'eduvelto.com', search: '', href: 'https://eduvelto.com/' },
        localStorage: {
          getItem: (k: string) => store[k] ?? null,
          setItem: (k: string, v: string) => { store[k] = v; },
          removeItem: (k: string) => { delete store[k]; },
        },
        history: { replaceState: () => {} },
        matchMedia: () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }),
        addEventListener: () => {}, removeEventListener: () => {},
        innerWidth: 390, innerHeight: 844,
      };
      (globalThis as unknown as { document: unknown }).document = {
        documentElement: { lang: '', style: {}, classList: { add: () => {}, remove: () => {} } },
        body: { style: {} },
        createElement: () => ({ style: {}, getContext: () => null }),
        querySelector: () => null, querySelectorAll: () => [],
        addEventListener: () => {}, removeEventListener: () => {},
      };
      (globalThis as unknown as { localStorage: unknown }).localStorage =
        (globalThis as unknown as { window: { localStorage: unknown } }).window.localStorage;
      try {
        const [pageMod, ctx] = await Promise.all([
          import('../../OpportunityCvBuilderPage'),
          import('../../../i18n/LanguageContext'),
        ]);
        const html = renderToString(
          React.createElement(MemoryRouter, null,
            React.createElement(ctx.LanguageProvider, null,
              React.createElement(pageMod.default, { initialTab: 'letter' as const }))),
        );
        expect(html.length).toBeGreaterThan(500);
        expect(html).not.toMatch(/>\s*(NaN|Infinity|undefined)\s*</);
      } finally {
        delete (globalThis as unknown as { window?: unknown }).window;
        delete (globalThis as unknown as { document?: unknown }).document;
        delete (globalThis as unknown as { localStorage?: unknown }).localStorage;
      }
    }
  });
});
