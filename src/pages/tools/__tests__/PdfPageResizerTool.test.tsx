// Eduvelto — server-rendered HTML evidence for PdfPageResizerTool
// (PDF batch, slice 2a, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (drop zone + options panel side by side, Run button) in
// bn AND en, and that the empty state shows no download link and no
// bogus result. The resize logic is covered by the pdfPrintLayout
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
    import('../PdfPageResizerTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { PdfPageResizerTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(PdfPageResizerTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('PdfPageResizerTool rendered HTML', () => {
  it('renders the drop zone + options panel in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('PDF Resizer');
    expect(html).toContain('সব পাতা A4, Letter, A3, A5, Legal');
    expect(html).toContain('id="pdf-resize-file"');
    expect(html).toContain('ফাইল দিয়ে শুরু করুন');
    expect(html).toContain('ফাইল এখানে ছাড়ুন');
    expect(html).toContain('ফাইল বাছুন');
    expect(html).toContain('নমুনা PDF দিয়ে চেষ্টা করুন');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('নতুন পাতার আকার');
    expect(html).toContain('ফাইল সরান');
    expect(html).toContain('আকার বদলান');
    expect(html).toContain('আপনার ফাইল এই ব্রাউজার ট্যাবেই থাকে');
    // Below-the-fold sections live in toolsMeta + the shared shell
    // now, not in this component (6 Dec 2026 redesign).
    expect(html).not.toContain('কীভাবে করবেন');
    expect(html).not.toContain('এই টুল সম্পর্কে');
    expect(html).not.toContain('সাধারণ প্রশ্ন');
  });

  it('empty state shows no download link, no result and no warning', async () => {
    const html = await renderTool();
    expect(html).not.toContain('resized.pdf');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('কিনারা কেটে যাবে');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('PDF Resizer');
    expect(html).toContain('START WITH A FILE');
    expect(html).toContain('Drop files here');
    expect(html).toContain('Browse files');
    expect(html).toContain('Set your options');
    expect(html).toContain('New page size');
    expect(html).toContain('Remove files');
    expect(html).toContain('Resize the pages');
    expect(html).toContain('Your files stay in this browser tab');
    expect(html).not.toContain('সব পাতা A4, Letter, A3, A5, Legal');
  });
});
