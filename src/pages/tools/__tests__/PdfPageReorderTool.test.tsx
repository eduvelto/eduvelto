// Eduvelto — server-rendered HTML evidence for PdfPageReorderTool.
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (PDF file input + build button) in bn AND en, and that the
// empty state shows no page list, no download link and no result.
// The reorder logic is covered by the pdfPageOps logic tests; the
// thumbnail rendering by the pdfToJpg logic tests. This file covers
// the UI wiring only.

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
    import('../PdfPageReorderTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { PdfPageReorderTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(PdfPageReorderTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('PdfPageReorderTool rendered HTML', () => {
  it('renders the form in Bangla with the PDF file input', async () => {
    const html = await renderTool();
    expect(html).toContain('পিডিএফ পাতা সাজানো');
    expect(html).toContain('পিডিএফ ফাইল');
    expect(html).toContain('id="pdf-reorder-file"');
    expect(html).not.toContain('সার্ভারে যায় না');
  });

  it('shows the drag-and-drop hint and organizer description (16 Dec 2026)', async () => {
    const html = await renderTool();
    expect(html).toContain('টেনে ছাড়ুন');
    expect(html).toContain('মুছুন বা কপি করুন');
    const en = await renderTool('en');
    expect(en).toContain('drag and drop');
    expect(en).toContain('delete or duplicate');
  });

  it('empty state shows no page list, no download link and no result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('organized.pdf');
    expect(html).not.toContain('reordered.pdf');
    expect(html).not.toContain('ডাউনলোড করুন');
    expect(html).not.toContain('নতুন ক্রমে পিডিএফ বানান');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('PDF Page Reorder');
    expect(html).toContain('PDF file');
    expect(html).not.toContain('পিডিএফ পাতা সাজানো');
  });
});
