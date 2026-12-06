// Eduvelto — server-rendered HTML evidence for PdfUnlockerTool
// (PDF batch, step 5, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (drop zone + password field + run button) in bn AND en,
// and that the empty state shows no download link and no bogus
// result. The async unlock logic is covered by the pdfUnlocker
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
    import('../PdfUnlockerTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { PdfUnlockerTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(PdfUnlockerTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('PdfUnlockerTool rendered HTML', () => {
  it('renders the drop zone, password field and options panel in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('Unlock PDF');
    expect(html).toContain('লক করা PDF-এর পাসওয়ার্ড খুলে দিন');
    expect(html).toContain('id="pdf-unlock-file"');
    expect(html).toContain('id="pdf-unlock-password"');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('লক করা নমুনা PDF দিয়ে চেষ্টা করুন');
    expect(html).toContain('আনলক করুন');
    // How-to / About / FAQ live in the shell (toolsMeta) since the
    // 6 Dec 2026 content alignment — the component must NOT render
    // its own copies (no duplication).
    expect(html).not.toContain('কীভাবে করবেন');
    expect(html).not.toContain('এই টুল সম্পর্কে');
    expect(html).not.toContain('সচরাচর জিজ্ঞাসা');
    expect(html).not.toContain('পাসওয়ার্ড না জানলে কি খোলা যাবে?');
  });

  it('empty state shows no download link and no result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('unlocked.pdf');
    expect(html).not.toContain('লক খোলা হয়েছে');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ফাইল সরান');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Unlock PDF');
    expect(html).toContain('Remove the password from a locked PDF');
    expect(html).toContain('Set your options');
    // How-to / About / FAQ live in the shell (toolsMeta) since the
    // 6 Dec 2026 content alignment — the component must NOT render
    // its own copies (no duplication).
    expect(html).not.toContain('How to do it');
    expect(html).not.toContain('About this tool');
    expect(html).not.toContain('Frequently asked questions');
    expect(html).not.toContain('লক করা PDF-এর পাসওয়ার্ড খুলে দিন');
  });
});
