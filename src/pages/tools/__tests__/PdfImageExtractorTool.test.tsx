// Eduvelto — server-rendered HTML evidence for PdfImageExtractorTool
// (PDF batch, slice 2b, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (drop zone + options panel + run button) in bn AND en, and
// that the empty state shows no image list and no bogus result. The
// async extract logic is covered by the pdfImageExtractor logic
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
    import('../PdfImageExtractorTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { PdfImageExtractorTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(PdfImageExtractorTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('PdfImageExtractorTool rendered HTML', () => {
  it('renders the drop zone and options panel side by side in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('Extract Images from PDF');
    expect(html).toContain('PDF-এর ভেতরে থাকা ছবিগুলো');
    expect(html).toContain('id="pdf-img-file"');
    expect(html).toContain('id="pdf-img-min"');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('এর চেয়ে ছোট ছবি বাদ দিন');
    expect(html).toContain('নমুনা PDF দিয়ে চেষ্টা করুন');
    expect(html).toContain('ছবি বের করুন');
    expect(html).toContain('কীভাবে করবেন');
    expect(html).toContain('এই টুল সম্পর্কে');
    expect(html).toContain('সচরাচর জিজ্ঞাসা');
    expect(html).toContain('স্ক্যান করা ফাইল থেকে ছবি বের হয় না কেন?');
  });

  it('empty state shows no image list and no result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('image-1.');
    expect(html).not.toContain('-images.zip');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ফাইল সরান');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Extract Images from PDF');
    expect(html).toContain('Save the photos stored inside a PDF');
    expect(html).toContain('Set your options');
    expect(html).toContain('Skip images smaller than');
    expect(html).toContain('How to do it');
    expect(html).toContain('About this tool');
    expect(html).toContain('Frequently asked questions');
    expect(html).not.toContain('PDF-এর ভেতরে থাকা ছবিগুলো');
  });
});
