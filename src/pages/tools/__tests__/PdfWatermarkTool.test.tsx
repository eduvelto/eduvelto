// Eduvelto — server-rendered HTML evidence for PdfWatermarkTool.
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (PDF file input, watermark text, position, rotation,
// colour, page list) in bn AND en, and that the empty state shows no
// download link and no result. The stamping logic is covered by the
// pdfPageOps logic tests; this file covers the UI wiring only.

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
    import('../PdfWatermarkTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { PdfWatermarkTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(PdfWatermarkTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('PdfWatermarkTool rendered HTML', () => {
  it('renders the form in Bangla with the watermark options', async () => {
    const html = await renderTool();
    expect(html).toContain('পিডিএফ ওয়াটারমার্ক');
    expect(html).toContain('পিডিএফ ফাইল');
    expect(html).toContain('id="pdf-wm-file"');
    expect(html).toContain('ওয়াটারমার্কের লেখা');
    expect(html).toContain('id="pdf-wm-text"');
    expect(html).toContain('অবস্থান');
    expect(html).toContain('id="pdf-wm-position"');
    expect(html).toContain('টাইলড');
    expect(html).toContain('ওয়াটারমার্ক বসান');
    expect(html).toContain('সার্ভারে যায় না');
  });

  it('shows the rotation, colour and page-list controls (Alignment 1A)', async () => {
    const html = await renderTool();
    expect(html).toContain('ঘোরানো');
    expect(html).toContain('id="pdf-wm-rotation"');
    expect(html).toContain('রং');
    expect(html).toContain('id="pdf-wm-color"');
    expect(html).toContain('ধূসর');
    expect(html).toContain('লাল');
    expect(html).toContain('নীল');
    expect(html).toContain('কালো');
    expect(html).toContain('কোন পাতায়');
    expect(html).toContain('id="pdf-wm-pages"');
  });

  it('empty state shows no download link and no result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('watermarked.pdf');
    expect(html).not.toContain('ডাউনলোড করুন');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('PDF Watermark');
    expect(html).toContain('PDF file');
    expect(html).toContain('Watermark text');
    expect(html).toContain('Position');
    expect(html).toContain('Tiled');
    expect(html).toContain('Rotation');
    expect(html).toContain('Colour');
    expect(html).toContain('Pages');
    expect(html).toContain('Add watermark');
    expect(html).not.toContain('পিডিএফ ওয়াটারমার্ক');
  });
});
