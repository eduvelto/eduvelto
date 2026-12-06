// Eduvelto — server-rendered HTML evidence for PdfOcrTool
// (PDF batch, step 5, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (drop zone + language select + run button) in bn AND en,
// and that the empty state shows no result textarea and no bogus
// result. The async OCR logic is covered by the pdfOcr logic tests
// (stubbed recognizer); this file covers the UI wiring only.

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
    import('../PdfOcrTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { PdfOcrTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(PdfOcrTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('PdfOcrTool rendered HTML', () => {
  it('renders the drop zone and language select in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('OCR PDF');
    expect(html).toContain('স্ক্যান করা PDF-এর ছবির পাতা থেকে লেখা পড়ুন');
    expect(html).toContain('id="pdf-ocr-file"');
    expect(html).toContain('id="pdf-ocr-language"');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('ইংরেজি');
    expect(html).toContain('বাংলা');
    expect(html).toContain('ইংরেজি + বাংলা');
    expect(html).toContain('স্ক্যান করা নমুনা PDF দিয়ে চেষ্টা করুন');
    expect(html).toContain('লেখা বের করুন');
    // Sections moved to toolsMetaDetails (6 Dec 2026, coordinator #7):
    // the inline About/How-to/FAQ duplicated the shell fallbacks.
    expect(html).not.toContain('সচরাচর জিজ্ঞাসা');
    expect(html).not.toContain('লেখার স্তর থাকা পাতায় OCR চলে কি?');
  });

  it('empty state shows no result textarea and no download', async () => {
    const html = await renderTool();
    expect(html).not.toContain('id="pdf-ocr-result"');
    expect(html).not.toContain('পাওয়া লেখা');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ফাইল সরান');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('OCR PDF');
    expect(html).toContain('Read the text out of a scanned PDF');
    expect(html).toContain('Set your options');
    expect(html).toContain('English');
    expect(html).toContain('Bangla');
    // Sections moved to toolsMetaDetails (6 Dec 2026, coordinator #7).
    expect(html).not.toContain('How to do it');
    expect(html).not.toContain('About this tool');
    expect(html).not.toContain('Frequently asked questions');
    expect(html).not.toContain('Does OCR run on pages that already have a text layer?');
    expect(html).not.toContain('স্ক্যান করা PDF-এর ছবির পাতা থেকে লেখা পড়ুন');
  });
});
