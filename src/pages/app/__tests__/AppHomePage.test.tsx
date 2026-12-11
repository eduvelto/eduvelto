// Eduvelto app — rendered-HTML evidence for the app screens
// (10 Dec 2026, owner-sent mockups).
//
// renderToString runs in plain node (no jsdom): it proves the Home
// screen renders the greeting, the Word-of-the-Day card (real data),
// the four section cards with the owner-decided names ("Edu Scanner" /
// "Edu Studio", 10 Dec 06:49 — NOT the mockup competitor names), the
// Trending Templates and Recent Activity sections, and that the bottom
// nav carries all five entries. Camera capture, PDF export and
// dictionary audio are browser-only and covered by the engine tests
// and the live probe; this file covers screen wiring.

import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';

vi.mock('../../../lib/auth', () => ({
  useAuth: () => ({
    user: { displayName: 'Mizan' },
    profile: { displayName: 'Mizan' },
    saveProfile: vi.fn(() => Promise.resolve()),
  }),
}));

function mockWindow(): void {
  const store: Record<string, string> = {};
  (globalThis as unknown as { window: unknown }).window = {
    location: { hostname: 'eduvelto.web.app', search: '', href: 'https://eduvelto.web.app/' },
    localStorage: {
      getItem: (k: string) => store[k] ?? null,
      setItem: (k: string, v: string) => {
        store[k] = v;
      },
    },
    history: { replaceState: () => {} },
  };
  (globalThis as unknown as { document: unknown }).document = {
    documentElement: { lang: '' },
  };
}

function unmockWindow(): void {
  delete (globalThis as unknown as { window?: unknown }).window;
  delete (globalThis as unknown as { document?: unknown }).document;
}

describe('AppHomePage rendered HTML', () => {
  it('renders the greeting, Word of the Day and the four section cards', async () => {
    mockWindow();
    vi.resetModules();
    const [homeMod, wotdMod] = await Promise.all([
      import('../AppHomePage'),
      import('../../../lib/dictionaryWordOfDay'),
    ]);
    const { default: AppHomePage } = homeMod;
    const { verifiedWordOfDayForDate } = wotdMod;
    try {
      const html = renderToString(
        React.createElement(MemoryRouter, null, React.createElement(AppHomePage)),
      );
      // SSR splits the greeting's text nodes with <!-- --> comments:
      // "Hello<!-- -->, Mizan<!-- -->!" — assert the parts, not the
      // joined string.
      expect(html).toContain('Hello');
      expect(html).toContain('Mizan');
      expect(html).toContain('WORD OF THE DAY');
      const wotd = verifiedWordOfDayForDate(new Date());
      expect(html).toContain(wotd.charAt(0).toUpperCase() + wotd.slice(1));
      // Owner-decided section names (10 Dec 06:49) — never the mockup
      // competitor names.
      expect(html).toContain('Edu Scanner');
      expect(html).toContain('Edu Studio');
      expect(html).not.toContain('CamScanner');
      expect(html).not.toContain('Canva Studio');
      expect(html).toContain('Edu Dictionary');
      expect(html).toContain('Edu Tools');
      expect(html).toContain('300+ Utility Tools');
      expect(html).toContain('Trending Templates');
      expect(html).toContain('Recent Activity');
      // v0.2.1 (10 Dec 2026): app UI is English-only — no Bangla UI
      // chrome remains (dictionary Bangla meanings are content, not
      // chrome, and are unaffected). v0.2.8: the template cards link
      // to their real Studio template, so the "Coming soon" pills
      // are gone — assert the deep links instead.
      expect(html).not.toContain('Coming soon');
      expect(html).toContain('/app/studio?template=exam-notice');
      expect(html).toContain('/app/studio?template=facebook-cover');
      expect(html).not.toContain('শীঘ্রই আসছে');
      // v0.2.2 (10 Dec 2026, mockup exact match): PRO badge next to
      // "Eduvelto Studio", template titles, and NO "See all files"
      // link under Recent Activity (the mockup has none).
      expect(html).toContain('PRO');
      expect(html).toContain('Eduvelto Studio');
      expect(html).toContain('Exam Notice Poster');
      expect(html).toContain('Facebook Cover Design');
      expect(html).toContain('See All');
      expect(html).not.toContain('See all files');
    } finally {
      unmockWindow();
    }
  });
});

describe('AppBottomNav rendered HTML', () => {
  it('carries Home, Dictionary, Scan, Edu Studio and Tools', async () => {
    mockWindow();
    vi.resetModules();
    const { default: AppBottomNav } = await import('../../../components/AppBottomNav');
    try {
      const html = renderToString(
        React.createElement(MemoryRouter, null, React.createElement(AppBottomNav)),
      );
      expect(html).toContain('Home');
      expect(html).toContain('Dictionary');
      expect(html).toContain('Scan');
      // Nav tabs use the mockups' short labels (f09 does the same);
      // the full decided names live on cards and screen titles.
      expect(html).toContain('Studio');
      expect(html).toContain('Tools');
      expect(html).toContain('href="/app/scanner"');
      expect(html).not.toContain('CamScanner');
      expect(html).not.toContain('Canva');
    } finally {
      unmockWindow();
    }
  });
});

describe('AppScannerPage rendered HTML', () => {
  it('renders the Edu Scanner title and the mode strip', async () => {
    mockWindow();
    vi.resetModules();
    const [pageMod, ctxMod] = await Promise.all([
      import('../AppScannerPage'),
      import('../../../i18n/LanguageContext'),
    ]);
    const { default: AppScannerPage } = pageMod;
    const { LanguageProvider } = ctxMod;
    try {
      const html = renderToString(
        React.createElement(
          MemoryRouter,
          null,
          React.createElement(LanguageProvider, null, React.createElement(AppScannerPage)),
        ),
      );
      expect(html).toContain('Edu Scanner');
      expect(html).toContain('Document');
      expect(html).toContain('ID Card');
      expect(html).toContain('Book');
      expect(html).toContain('OCR Text');
      expect(html).toContain('QR/Barcode');
      expect(html).not.toContain('CamScanner');
    } finally {
      unmockWindow();
    }
  });
});
