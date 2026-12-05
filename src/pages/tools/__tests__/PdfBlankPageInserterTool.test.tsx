// Eduvelto — server-rendered HTML evidence for PdfBlankPageInserterTool
// (PDF batch, slice 1, 5 Dec 2026). Same pattern as
// PdfSplitterTool.test.tsx: renderToString in plain node proves the
// form renders in bn AND en; the async insert logic is covered by
// the pdfBatch1PageOps logic tests.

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
    import('../PdfBlankPageInserterTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { PdfBlankPageInserterTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(PdfBlankPageInserterTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('PdfBlankPageInserterTool rendered HTML', () => {
  it('renders the form in Bangla with the file input', async () => {
    const html = await renderTool();
    expect(html).toContain('Insert Blank Pages');
    expect(html).toContain('ফাঁকা পাতা যোগ করুন');
    expect(html).toContain('id="pdf-ib-file"');
    expect(html).toContain('নমুনা PDF দিয়ে চেষ্টা করুন');
  });

  it('empty state shows no download link and no result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('blank-added.pdf');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Insert Blank Pages');
    expect(html).toContain('Add blank pages to a PDF');
    expect(html).not.toContain('ফাঁকা পাতা যোগ করুন');
  });
});
