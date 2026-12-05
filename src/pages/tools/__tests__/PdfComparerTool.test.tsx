// Eduvelto — server-rendered HTML evidence for PdfComparerTool
// (PDF batch, step 5, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (two drop zones + tolerance slider + view switch + run
// button) in bn AND en, and that the empty state shows no preview
// image and no bogus result. The async compare logic is covered by
// the pdfComparer logic tests; this file covers the UI wiring only.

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
    import('../PdfComparerTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { PdfComparerTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(PdfComparerTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('PdfComparerTool rendered HTML', () => {
  it('renders both drop zones, tolerance slider and view switch in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('Compare PDFs');
    expect(html).toContain('একই ফাইলের দুটি সংস্করণ পাশাপাশি মিলিয়ে দেখুন');
    expect(html).toContain('id="pdf-compare-file-a"');
    expect(html).toContain('id="pdf-compare-file-b"');
    expect(html).toContain('id="pdf-compare-tolerance"');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('সহনশীলতা: 10');
    expect(html).toContain('পার্থক্য');
    expect(html).toContain('পুরনো (A)');
    expect(html).toContain('নতুন (B)');
    expect(html).toContain('নমুনা ফাইল দিয়ে চেষ্টা করুন');
    expect(html).toContain('তুলনা করুন');
    expect(html).toContain('কীভাবে করবেন');
    expect(html).toContain('এই টুল সম্পর্কে');
    expect(html).toContain('সচরাচর জিজ্ঞাসা');
    expect(html).toContain('একটি লাইন যোগ করলে নিচের সব লাইন লাল দেখায় কেন?');
  });

  it('empty state shows no preview, no page navigation and no result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('diff.pdf');
    expect(html).not.toContain('তুলনা হয়েছে');
    expect(html).not.toContain('আগের পাতা');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ফাইল সরান');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Compare PDFs');
    expect(html).toContain('Check two versions of the same document');
    expect(html).toContain('Set your options');
    expect(html).toContain('Tolerance: 10');
    expect(html).toContain('How to do it');
    expect(html).toContain('About this tool');
    expect(html).toContain('Frequently asked questions');
    expect(html).not.toContain('একই ফাইলের দুটি সংস্করণ পাশাপাশি মিলিয়ে দেখুন');
  });
});
