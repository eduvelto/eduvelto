// Eduvelto — server-rendered HTML evidence for PdfBlankPageRemoverTool
// (PDF batch, slice 2b, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (drop zone + options panel + run button) in bn AND en, and
// that the empty state shows no download link and no bogus result.
// The async remove logic is covered by the pdfBlankPageRemover logic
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
    import('../PdfBlankPageRemoverTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { PdfBlankPageRemoverTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(PdfBlankPageRemoverTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('PdfBlankPageRemoverTool rendered HTML', () => {
  it('renders the drop zone and options panel side by side in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('Remove Blank Pages');
    expect(html).toContain('খালি পাতা সরান');
    expect(html).toContain('id="pdf-blank-file"');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('সাধারণ — 0.2% (কয়েকটি দাগ চলবে)');
    expect(html).toContain('নমুনা PDF দিয়ে চেষ্টা করুন');
    expect(html).toContain('খালি পাতা সরান');
    expect(html).toContain('কীভাবে করবেন');
    expect(html).toContain('এই টুল সম্পর্কে');
    expect(html).toContain('সচরাচর জিজ্ঞাসা');
    expect(html).toContain('সব পাতা খালি মনে হলে কী হবে?');
  });

  it('empty state shows no download link and no result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('no-blank-pages.pdf');
    expect(html).not.toContain('সরানো পাতা:');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ফাইল সরান');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Remove Blank Pages');
    expect(html).toContain('Find the blank backs');
    expect(html).toContain('Set your options');
    expect(html).toContain('Normal — 0.2% (a few specks allowed)');
    expect(html).toContain('How to do it');
    expect(html).toContain('About this tool');
    expect(html).toContain('Frequently asked questions');
    expect(html).not.toContain('খালি পাতা সরান');
  });
});
