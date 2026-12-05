// Eduvelto — server-rendered HTML evidence for PdfRedactorTool
// (PDF batch, slice 3, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (drop zone + sample button + info sections) in bn AND en,
// and that the empty state shows no download link and no bogus
// result. The rasterise-and-rebuild pipeline is covered by the
// pdfRedactor logic tests; this file covers the UI wiring only.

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
    import('../PdfRedactorTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { PdfRedactorTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(PdfRedactorTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('PdfRedactorTool rendered HTML', () => {
  it('renders the drop zone and sample button in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('Redact PDF');
    expect(html).toContain('গোপন লেখা বা ছবির ওপর বাক্স টানুন');
    expect(html).toContain('id="pdf-redact-file"');
    expect(html).toContain('নমুনা PDF দিয়ে চেষ্টা করুন');
    expect(html).toContain('কীভাবে করবেন');
    expect(html).toContain('এই টুল সম্পর্কে');
    expect(html).toContain('সচরাচর জিজ্ঞাসা');
    expect(html).toContain('কালো বাক্স আঁকলেই কি যথেষ্ট?');
    expect(html).toContain('একটি শব্দ খুঁজে সব জায়গা থেকে মুছে দেবে?');
    expect(html).toContain('মেটাডেটা কি মুছে যায়?');
  });

  it('empty state shows no download link and no result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('redacted.pdf');
    expect(html).not.toContain('মোছা পাতা:');
    expect(html).not.toContain('নিচের লেখা আর ফাইলে নেই');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ফাইল সরান');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Redact PDF');
    expect(html).toContain('Drag boxes over private text or pictures');
    expect(html).toContain('How to do it');
    expect(html).toContain('About this tool');
    expect(html).toContain('Frequently asked questions');
    expect(html).not.toContain('গোপন লেখা বা ছবির ওপর বাক্স টানুন');
  });
});
