// Eduvelto — server-rendered HTML evidence for TextToPdfTool.
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (title, font size, font, page size, margin, file name,
// page-number checkbox, text area, build button) in bn AND en, and
// that the empty state shows no download link and no result. The PDF
// building logic is covered by the textPdf logic tests; this file
// covers the UI wiring only.

import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import React from 'react';

vi.mock('../../../lib/auth', () => ({
  useAuth: () => ({ user: null, profile: null, saveProfile: vi.fn(() => Promise.resolve()) }),
}));

async function renderTool(storedLang?: string): Promise<string> {
  const store: Record<string, string> = {};
  store['eduvelto-language'] = storedLang ?? 'bn';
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
    import('../TextToPdfTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { TextToPdfTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(TextToPdfTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('TextToPdfTool rendered HTML', () => {
  it('renders the form in Bangla with the text input', async () => {
    const html = await renderTool();
    expect(html).toContain('লেখা থেকে পিডিএফ');
    expect(html).toContain('শিরোনাম');
    expect(html).toContain('id="text-pdf-title"');
    expect(html).toContain('অক্ষরের আকার');
    expect(html).toContain('id="text-pdf-size"');
    expect(html).toContain('লেখা');
    expect(html).toContain('id="text-pdf-text"');
    expect(html).toContain('পিডিএফ বানান');
    expect(html).not.toContain('আপলোড হয় না');
  });

  it('shows the font, page-size, margin, file-name and page-number controls (Alignment 1A)', async () => {
    const html = await renderTool();
    expect(html).toContain('ফন্ট');
    expect(html).toContain('id="text-pdf-font"');
    expect(html).toContain('স্যান্স');
    expect(html).toContain('সেরিফ');
    expect(html).toContain('মনোস্পেস');
    expect(html).toContain('পাতার আকার');
    expect(html).toContain('id="text-pdf-page-size"');
    expect(html).toContain('মার্জিন');
    expect(html).toContain('id="text-pdf-margin"');
    expect(html).toContain('ফাইলের নাম');
    expect(html).toContain('id="text-pdf-filename"');
    expect(html).toContain('পাতার নম্বর দিন');
  });

  it('defaults the page size to A4, not Letter (audit claim check)', async () => {
    const html = await renderTool('en');
    expect(html).toMatch(/<option value="a4"[^>]*selected/);
    expect(html).not.toMatch(/<option value="letter"[^>]*selected/);
    expect(html.indexOf('value="a4"')).toBeLessThan(html.indexOf('value="letter"'));
  });

  it('empty state shows no download link and no result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('text.pdf');
    expect(html).not.toContain('ডাউনলোড করুন');
    // The word/character count line (role="status") renders always —
    // it is the live counter, not a result — so it is not asserted here.
    expect(html).not.toContain('role="alert"');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Text to PDF');
    expect(html).toContain('Title');
    expect(html).toContain('Font size');
    expect(html).toContain('Font');
    expect(html).toContain('Sans');
    expect(html).toContain('Serif');
    expect(html).toContain('Monospaced');
    expect(html).toContain('Page size');
    expect(html).toContain('Margin');
    expect(html).toContain('File name');
    expect(html).toContain('Number the pages');
    expect(html).toContain('Make PDF');
    expect(html).not.toContain('লেখা থেকে পিডিএফ');
  });
});
