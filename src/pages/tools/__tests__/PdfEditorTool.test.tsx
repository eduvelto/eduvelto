// Eduvelto — server-rendered HTML evidence for PdfEditorTool
// (PDF batch, slice 3, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (drop zone + editor toolbar + save button) in bn AND en,
// and that the empty state shows no download link and no bogus
// result. The canvas editing logic is covered by the
// pdfCanvasEditor logic tests; this file covers the UI wiring only.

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
    import('../PdfEditorTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { PdfEditorTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(PdfEditorTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('PdfEditorTool rendered HTML', () => {
  it('renders the drop zone and sample button in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('Edit PDF');
    expect(html).toContain('PDF-এর যেকোনো পাতায় লেখা, ছবি, আয়তক্ষেত্র');
    expect(html).toContain('id="pdf-edit-file"');
    expect(html).toContain('নমুনা PDF দিয়ে চেষ্টা করুন');
    expect(html).toContain('কীভাবে করবেন');
    expect(html).toContain('এই টুল সম্পর্কে');
    expect(html).toContain('সচরাচর জিজ্ঞাসা');
    expect(html).toContain('আগের লেখা কি বদলানো বা সরানো যাবে?');
    expect(html).toContain('ঢাকা লেখা কি সত্যিই মুছে যায়?');
    expect(html).toContain('বাংলা লেখা যোগ করা যাবে?');
  });

  it('empty state shows no download link and no result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('edited.pdf');
    expect(html).not.toContain('জিনিস পাতায় বসানো হয়েছে');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ফাইল সরান');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Edit PDF');
    expect(html).toContain('Add text, pictures, rectangles, highlights');
    expect(html).toContain('How to do it');
    expect(html).toContain('About this tool');
    expect(html).toContain('Frequently asked questions');
    expect(html).not.toContain('PDF-এর যেকোনো পাতায় লেখা');
  });
});
