// Eduvelto — server-rendered HTML evidence for PdfSignerTool
// (PDF batch, slice 3, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (drop zone + sample button + info sections) in bn AND en,
// and that the empty state shows no download link and no bogus
// result. The signature storage/date logic is covered by the
// pdfSigner logic tests; this file covers the UI wiring only.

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
    import('../PdfSignerTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { PdfSignerTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(PdfSignerTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('PdfSignerTool rendered HTML', () => {
  it('renders the drop zone and sample button in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('Sign PDF');
    expect(html).toContain('আঁকা, টাইপ করা বা আপলোড করা স্বাক্ষর যেকোনো পাতায় বসান');
    expect(html).toContain('id="pdf-sign-file"');
    expect(html).toContain('নমুনা PDF দিয়ে চেষ্টা করুন');
    // Sections moved to toolsMetaDetails (6 Dec 2026, coordinator #7):
    // the inline About/How-to/FAQ duplicated the shell fallbacks.
    expect(html).not.toContain('সচরাচর জিজ্ঞাসা');
    expect(html).not.toContain('এটা কি ডিজিটাল স্বাক্ষর?');
    expect(html).not.toContain('JPG স্বাক্ষরে সাদা ব্যাকগ্রাউন্ড কেন থাকে?');
    expect(html).not.toContain('সংরক্ষিত স্বাক্ষর কোথায় থাকে?');
  });

  it('empty state shows no download link and no result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('signed.pdf');
    expect(html).not.toContain('স্বাক্ষর/তারিখ বসানো হয়েছে');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ফাইল সরান');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Sign PDF');
    expect(html).toContain('Draw, type or upload a signature');
    // Sections moved to toolsMetaDetails (6 Dec 2026, coordinator #7).
    expect(html).not.toContain('How to do it');
    expect(html).not.toContain('About this tool');
    expect(html).not.toContain('Frequently asked questions');
    expect(html).not.toContain('Is this a digital signature?');
    expect(html).not.toContain('আঁকা, টাইপ করা বা আপলোড করা স্বাক্ষর');
  });
});
