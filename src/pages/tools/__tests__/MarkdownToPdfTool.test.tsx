// Eduvelto — server-rendered HTML evidence for MarkdownToPdfTool
// (PDF batch 4, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (Markdown textarea + options panel + run button) in bn AND
// en, and that the empty state shows no preview and no result. The
// Markdown rendering is covered by the markdownToPdf logic tests;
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
    import('../MarkdownToPdfTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { MarkdownToPdfTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(MarkdownToPdfTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('MarkdownToPdfTool rendered HTML', () => {
  it('renders the textarea and options panel in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('Markdown to PDF');
    expect(html).toContain('Markdown লেখা থেকে পরিষ্কার, সুন্দর PDF বানান');
    expect(html).toContain('id="md-pdf-input"');
    expect(html).toContain('id="md-pdf-name"');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('ফাইলের নাম');
    expect(html).toContain('নমুনা Markdown দিয়ে চেষ্টা করুন');
    expect(html).toContain('PDF বানান');
    // How-to / About / FAQ live in the shell (toolsMeta) since the
    // 6 Dec 2026 content alignment — the component must NOT render
    // its own copies (no duplication).
    expect(html).not.toContain('কীভাবে করবেন');
    expect(html).not.toContain('এই টুল সম্পর্কে');
    expect(html).not.toContain('সচরাচর জিজ্ঞাসা');
    expect(html).not.toContain('কোন Markdown জিনিসগুলো কাজ করে?');
  });

  it('empty state shows no preview and no result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('প্রিভিউ — এটিই PDF হবে');
    expect(html).not.toContain('PDF তৈরি হয়েছে');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ফাইল সরান');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Markdown to PDF');
    expect(html).toContain('Turn Markdown into a clean, styled PDF');
    expect(html).toContain('Set your options');
    expect(html).toContain('File name');
    expect(html).toContain('Try with sample Markdown');
    expect(html).toContain('Make the PDF');
    // How-to / About / FAQ live in the shell (toolsMeta) since the
    // 6 Dec 2026 content alignment — the component must NOT render
    // its own copies (no duplication).
    expect(html).not.toContain('How to do it');
    expect(html).not.toContain('About this tool');
    expect(html).not.toContain('Frequently asked questions');
    expect(html).not.toContain('Markdown লেখা থেকে পরিষ্কার, সুন্দর PDF বানান');
  });
});
