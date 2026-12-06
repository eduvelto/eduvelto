// Eduvelto — server-rendered HTML evidence for HtmlToPdfTool
// (PDF batch 4, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (drop zone + paste box + options panel + run button) in bn
// AND en, and that the empty state shows no result. The async convert
// logic is covered by the htmlCanvasToPdf logic tests; this file
// covers the UI wiring only.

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
    import('../HtmlToPdfTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { HtmlToPdfTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(HtmlToPdfTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('HtmlToPdfTool rendered HTML', () => {
  it('renders the drop zone, paste box and options panel in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('HTML to PDF');
    expect(html).toContain('HTML ফাইল বা লেখা কোড থেকে PDF বানান');
    expect(html).toContain('id="html-pdf-file"');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('অথবা HTML কোড লিখুন / আটকান');
    expect(html).toContain('নমুনা HTML দিয়ে চেষ্টা করুন');
    expect(html).toContain('PDF বানান');
    // How-to / About / FAQ live in the shell (toolsMeta) since the
    // 6 Dec 2026 content alignment — the component must NOT render
    // its own copies (no duplication).
    expect(html).not.toContain('কীভাবে করবেন');
    expect(html).not.toContain('এই টুল সম্পর্কে');
    expect(html).not.toContain('সচরাচর জিজ্ঞাসা');
    expect(html).not.toContain('ছবি কি আসবে?');
  });

  it('empty state shows no result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('PDF তৈরি হয়েছে');
    expect(html).not.toContain('নতুন ট্যাবে খুলুন');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ফাইল সরান');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('HTML to PDF');
    expect(html).toContain('Turn an HTML file or pasted code into a PDF');
    expect(html).toContain('Set your options');
    expect(html).toContain('Or paste / write HTML code');
    expect(html).toContain('Try with sample HTML');
    expect(html).toContain('Make the PDF');
    // How-to / About / FAQ live in the shell (toolsMeta) since the
    // 6 Dec 2026 content alignment — the component must NOT render
    // its own copies (no duplication).
    expect(html).not.toContain('How to do it');
    expect(html).not.toContain('About this tool');
    expect(html).not.toContain('Frequently asked questions');
    expect(html).not.toContain('HTML ফাইল বা লেখা কোড থেকে PDF বানান');
  });
});
