// Eduvelto — server-rendered HTML evidence for PdfToMarkdownTool
// (PDF batch, slice 2b, 6 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (drop zone + options panel + run button) in bn AND en, and
// that the empty state shows no preview and no bogus result. The
// async convert logic is covered by the pdfToMarkdown logic tests;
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
    import('../PdfToMarkdownTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { PdfToMarkdownTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(PdfToMarkdownTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('PdfToMarkdownTool rendered HTML', () => {
  it('renders the drop zone and options panel side by side in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('PDF to Markdown');
    expect(html).toContain('PDF-কে পরিষ্কার Markdown ফাইলে');
    expect(html).toContain('id="pdf-md-file"');
    expect(html).toContain('সেটিংস ঠিক করুন');
    expect(html).toContain('অক্ষরের আকার দেখে শিরোনাম বানান');
    expect(html).toContain('একটানা একটি ফাইল');
    expect(html).toContain('নমুনা PDF দিয়ে চেষ্টা করুন');
    expect(html).toContain('Markdown বানান');
    expect(html).toContain('কীভাবে করবেন');
    expect(html).toContain('এই টুল সম্পর্কে');
    expect(html).toContain('সচরাচর জিজ্ঞাসা');
    expect(html).toContain('টেবিল কি Markdown টেবিল হবে?');
  });

  it('empty state shows no preview and no result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('Markdown ফলাফল');
    expect(html).not.toContain('বিনামূল্যে ডাউনলোড করুন');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ফাইল সরান');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('PDF to Markdown');
    expect(html).toContain('Turn a PDF into a clean Markdown file');
    expect(html).toContain('Set your options');
    expect(html).toContain('Detect headings from font size');
    expect(html).toContain('One continuous document');
    expect(html).toContain('How to do it');
    expect(html).toContain('About this tool');
    expect(html).toContain('Frequently asked questions');
    expect(html).not.toContain('PDF-কে পরিষ্কার Markdown');
  });
});
