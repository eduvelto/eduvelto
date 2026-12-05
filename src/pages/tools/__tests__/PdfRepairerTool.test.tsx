// Eduvelto — server-rendered HTML evidence for PdfRepairerTool
// (PDF batch, step 5, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (drop zone + no-options note + run button) in bn AND en,
// and that the empty state shows no download link and no bogus
// result. The async repair logic is covered by the pdfRepairer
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
    import('../PdfRepairerTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { PdfRepairerTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(PdfRepairerTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('PdfRepairerTool rendered HTML', () => {
  it('renders the drop zone and no-options note in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('Repair PDF');
    expect(html).toContain('নষ্ট বা খুলতে না পারা PDF ফাইল ঠিক করুন');
    expect(html).toContain('id="pdf-repair-file"');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('কোনো সেটিংস নেই');
    expect(html).toContain('নমুনা PDF দিয়ে চেষ্টা করুন');
    expect(html).toContain('মেরামত করুন');
    expect(html).toContain('কীভাবে করবেন');
    expect(html).toContain('এই টুল সম্পর্কে');
    expect(html).toContain('সচরাচর জিজ্ঞাসা');
    expect(html).toContain('কী কী ঠিক করা যায়, আর কী যায় না?');
  });

  it('empty state shows no download link and no result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('repaired.pdf');
    expect(html).not.toContain('মেরামত হয়েছে');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ফাইল সরান');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Repair PDF');
    expect(html).toContain('Fix a damaged PDF');
    expect(html).toContain('Set your options');
    expect(html).toContain('How to do it');
    expect(html).toContain('About this tool');
    expect(html).toContain('Frequently asked questions');
    expect(html).not.toContain('নষ্ট বা খুলতে না পারা PDF ফাইল ঠিক করুন');
  });
});
