// Eduvelto — server-rendered HTML evidence for PdfReverserTool
// (PDF batch, slice 1, 5 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (PDF file input + reverse button) in bn AND en, and that
// the empty state shows no download link and no bogus result. The
// async reverse logic is covered by the pdfBatch1PageOps logic
// tests; this file covers the UI wiring only.

import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import React from 'react';

vi.mock('../../../lib/auth', () => ({
  useAuth: () => ({ user: null, profile: null, saveProfile: vi.fn(() => Promise.resolve()) }),
}));

async function renderTool(storedLang?: string): Promise<string> {
  const store: Record<string, string> = {};
  if (storedLang) store['eduvelto-language'] = storedLang;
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
  vi.resetModules();
  const [toolMod, ctxMod] = await Promise.all([
    import('../PdfReverserTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { PdfReverserTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(PdfReverserTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('PdfReverserTool rendered HTML', () => {
  it('renders the form in Bangla with the file input and reverse button hint', async () => {
    const html = await renderTool();
    expect(html).toContain('Reverse PDF');
    expect(html).toContain('পাতার ক্রম উল্টে');
    expect(html).toContain('id="pdf-rev-file"');
    expect(html).toContain('নমুনা PDF দিয়ে চেষ্টা করুন');
    expect(html).toContain('আসল ফাইল অপরিবর্তিত থাকে');
  });

  it('empty state shows no download link and no result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('reversed.pdf');
    expect(html).not.toContain('ডাউনলোড করুন');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Reverse PDF');
    expect(html).toContain('Flip the page order');
    expect(html).not.toContain('পাতার ক্রম উল্টে');
  });
});
