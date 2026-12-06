// Eduvelto — server-rendered HTML evidence for PdfFormFillerTool
// (PDF batch, final edit quintet, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (drop zone + options panel + run button) in bn AND en, and
// that the empty state shows no download link and no bogus result.
// The async fill logic is covered by the pdfFormFiller logic tests;
// this file covers the UI wiring only.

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
    import('../PdfFormFillerTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { PdfFormFillerTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(PdfFormFillerTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('PdfFormFillerTool rendered HTML', () => {
  it('renders the drop zone and options panel side by side in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('Fill PDF Forms');
    expect(html).toContain('প্রতিটি ঘরে উত্তর লিখুন');
    expect(html).toContain('id="pdf-form-file"');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('পূরণ করা সংরক্ষণ');
    expect(html).toContain('ফ্ল্যাট করে সংরক্ষণ করুন');
    expect(html).toContain('নমুনা ফর্ম দিয়ে চেষ্টা করুন');
    // How-to / About / FAQ live in the shell (toolsMeta) since the
    // 6 Dec 2026 content alignment — the component must NOT render
    // its own copies (no duplication).
    expect(html).not.toContain('কীভাবে করবেন');
    expect(html).not.toContain('এই টুল সম্পর্কে');
    expect(html).not.toContain('সচরাচর জিজ্ঞাসা');
    expect(html).not.toContain('কোনো ঘর না পেলে কী হবে?');
    expect(html).not.toContain('ফ্ল্যাট করা মানে কী?');
  });

  it('empty state shows no download link and no result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('filled.pdf');
    expect(html).not.toContain('flattened.pdf');
    expect(html).not.toContain('উত্তর লেখা হয়েছে');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ফাইল সরান');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Fill PDF Forms');
    expect(html).toContain('Write answers into every field');
    expect(html).toContain('Set your options');
    expect(html).toContain('Save filled');
    expect(html).toContain('Save flattened');
    // How-to / About / FAQ live in the shell (toolsMeta) since the
    // 6 Dec 2026 content alignment — the component must NOT render
    // its own copies (no duplication).
    expect(html).not.toContain('How to do it');
    expect(html).not.toContain('About this tool');
    expect(html).not.toContain('Frequently asked questions');
    expect(html).not.toContain('প্রতিটি ঘরে উত্তর লিখুন');
  });
});
