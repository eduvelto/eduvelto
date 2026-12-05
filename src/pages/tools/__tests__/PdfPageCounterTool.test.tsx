// Eduvelto — server-rendered HTML evidence for PdfPageCounterTool
// (PDF batch, slice 1, 5 Dec 2026). Same pattern as
// PdfSplitterTool.test.tsx: renderToString in plain node proves the
// form renders in bn AND en; the counting logic is covered by the
// pdfBatch1Counters logic tests.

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
    import('../PdfPageCounterTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { PdfPageCounterTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(PdfPageCounterTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('PdfPageCounterTool rendered HTML', () => {
  it('renders the multi-file form in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('PDF Page Counter');
    expect(html).toContain('অনেকগুলো PDF-এর পাতা গুনুন');
    expect(html).toContain('id="pdf-pc-files"');
    expect(html).toContain('multiple');
    expect(html).toContain('নমুনা PDF দিয়ে চেষ্টা করুন');
  });

  it('empty state shows no table and no CSV button', async () => {
    const html = await renderTool();
    expect(html).not.toContain('page-count.csv');
    expect(html).not.toContain('CSV ডাউনলোড করুন');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('PDF Page Counter');
    expect(html).toContain('Count the pages in many PDFs');
    expect(html).not.toContain('অনেকগুলো PDF-এর পাতা গুনুন');
  });
});
