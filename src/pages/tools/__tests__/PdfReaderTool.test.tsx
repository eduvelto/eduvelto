// Eduvelto — server-rendered HTML evidence for PdfReaderTool
// (PDF batch, step 5, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (drop zone + sample button + info sections) in bn AND en,
// and that the empty state shows no viewer toolbar, canvas or
// thumbnails. The pdf.js rendering is browser work; this file covers
// the UI wiring only.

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
    import('../PdfReaderTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { PdfReaderTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(PdfReaderTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('PdfReaderTool rendered HTML', () => {
  it('renders the drop zone and info sections in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('PDF Reader');
    expect(html).toContain('id="pdf-reader-file"');
    expect(html).toContain('নমুনা PDF দিয়ে চেষ্টা করুন');
    expect(html).toContain('কীভাবে করবেন');
    expect(html).toContain('এই টুল সম্পর্কে');
    expect(html).toContain('সচরাচর জিজ্ঞাসা');
    expect(html).toContain('পাসওয়ার্ড দেওয়া ফাইল কি খুলবে?');
  });

  it('empty state shows no viewer toolbar, canvas or thumbnails', async () => {
    const html = await renderTool();
    expect(html).not.toContain('<canvas');
    expect(html).not.toContain('আগের পাতা');
    expect(html).not.toContain('পরের পাতা');
    expect(html).not.toContain('বন্ধ করুন');
    expect(html).not.toContain('পাতার ছোট ছবি');
    expect(html).not.toContain('role="alert"');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('PDF Reader');
    expect(html).toContain('Read your PDF right here');
    expect(html).toContain('How to do it');
    expect(html).toContain('About this tool');
    expect(html).toContain('Frequently asked questions');
    expect(html).not.toContain('ছাপান');
  });
});
