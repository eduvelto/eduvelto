// Eduvelto — server-rendered HTML evidence for PdfMarginAdderTool
// (PDF batch, slice 2a, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (drop zone + options panel side by side, Run button) in
// bn AND en, and that the empty state shows no download link and no
// bogus result. The margin logic is covered by the pdfPrintLayout
// logic tests; this file covers the UI wiring only.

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
    import('../PdfMarginAdderTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { PdfMarginAdderTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(PdfMarginAdderTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('PdfMarginAdderTool rendered HTML', () => {
  it('renders the drop zone + options panel in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('Add Margins to PDF');
    expect(html).toContain('প্রতিটি পাতার চারপাশে সাদা জায়গা বাড়ান');
    expect(html).toContain('id="pdf-margin-file"');
    expect(html).toContain('নমুনা PDF দিয়ে চেষ্টা করুন');
    expect(html).toContain('আপনার অপশন ঠিক করুন');
    expect(html).toContain('উপরে (মিমি)');
    expect(html).toContain('জোড় পাতায় উল্টিয়ে দিন');
    expect(html).toContain('ফাইল সরান');
    expect(html).toContain('মার্জিন যোগ করুন');
    expect(html).toContain('কীভাবে করবেন');
    expect(html).toContain('এই টুল সম্পর্কে');
    expect(html).toContain('সাধারণ প্রশ্ন');
    expect(html).toContain('মিরর মার্জিন মানে কী?');
  });

  it('empty state shows no download link and no result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('margins.pdf');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Add Margins to PDF');
    expect(html).toContain('Set your options');
    expect(html).toContain('Top (mm)');
    expect(html).toContain('Mirror on even pages');
    expect(html).toContain('Remove files');
    expect(html).toContain('Add the margins');
    expect(html).toContain('How to use it');
    expect(html).toContain('Frequently asked questions');
    expect(html).not.toContain('প্রতিটি পাতার চারপাশে সাদা জায়গা বাড়ান');
  });
});
