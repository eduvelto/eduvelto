// Eduvelto — server-rendered HTML evidence for PdfNUpTool
// (PDF batch, slice 2a, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (drop zone + options panel side by side, Run button) in
// bn AND en, and that the empty state shows no download link and no
// bogus result. The imposition logic is covered by the
// pdfPrintLayout logic tests; this file covers the UI wiring only.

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
    import('../PdfNUpTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { PdfNUpTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(PdfNUpTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('PdfNUpTool rendered HTML', () => {
  it('renders the drop zone + options panel in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('Pages per Sheet (N-Up)');
    expect(html).toContain('২, ৪, ৬, ৮, ৯ বা ১৬টি পাতা');
    expect(html).toContain('id="pdf-nup-file"');
    expect(html).toContain('নমুনা PDF দিয়ে চেষ্টা করুন');
    expect(html).toContain('আপনার অপশন ঠিক করুন');
    expect(html).toContain('প্রতি শিটে পাতা');
    expect(html).toContain('ফাইল সরান');
    expect(html).toContain('শিট বানান');
    expect(html).toContain('আসল আকারে ছাপুন');
    expect(html).toContain('কীভাবে করবেন');
    expect(html).toContain('এই টুল সম্পর্কে');
    expect(html).toContain('সাধারণ প্রশ্ন');
    expect(html).toContain('কত পাতা বসালে লেখা পড়া যায়?');
  });

  it('empty state shows no download link and no result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('n-up.pdf');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Pages per Sheet (N-Up)');
    expect(html).toContain('Set your options');
    expect(html).toContain('Pages per sheet');
    expect(html).toContain('Remove files');
    expect(html).toContain('Make the sheets');
    expect(html).toContain('How to use it');
    expect(html).toContain('Frequently asked questions');
    expect(html).not.toContain('২, ৪, ৬, ৮, ৯ বা ১৬টি পাতা');
  });
});
