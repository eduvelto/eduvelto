// Eduvelto — server-rendered HTML evidence for PdfBookletMakerTool
// (PDF batch, slice 2a, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (drop zone + options panel side by side, Run button, the
// short-edge print instruction) in bn AND en, and that the empty
// state shows no download link and no bogus result. The imposition
// logic is covered by the pdfPrintLayout logic tests; this file
// covers the UI wiring only.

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
    import('../PdfBookletMakerTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { PdfBookletMakerTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(PdfBookletMakerTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('PdfBookletMakerTool rendered HTML', () => {
  it('renders the drop zone + options panel in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('PDF Booklet Maker');
    expect(html).toContain('দুই পাশে ছেপে ভাঁজ করলেই ছোট বই');
    expect(html).toContain('id="pdf-booklet-file"');
    expect(html).toContain('নমুনা PDF দিয়ে চেষ্টা করুন');
    expect(html).toContain('আপনার অপশন ঠিক করুন');
    expect(html).toContain('ভাঁজের দাগ দিন');
    expect(html).toContain('ফাইল সরান');
    expect(html).toContain('বুকলেট বানান');
    expect(html).toContain('ছোট দিক');
    expect(html).toContain('কীভাবে করবেন');
    expect(html).toContain('এই টুল সম্পর্কে');
    expect(html).toContain('সাধারণ প্রশ্ন');
    expect(html).toContain('পেছনের পাতা উল্টো আসছে কেন?');
  });

  it('empty state shows no download link and no result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('booklet.pdf');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('PDF Booklet Maker');
    expect(html).toContain('Set your options');
    expect(html).toContain('Remove files');
    expect(html).toContain('Make the booklet');
    expect(html).toContain('How to use it');
    expect(html).toContain('Frequently asked questions');
    expect(html).toContain('flipping on the short edge');
    expect(html).not.toContain('দুই পাশে ছেপে ভাঁজ করলেই ছোট বই');
  });
});
