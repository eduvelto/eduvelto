// Eduvelto — server-rendered HTML evidence for PdfToTextConverterTool
// (depth batch 3, 17 Dec 2026): the optional page-range input renders
// in bn and en, and the empty state shows no result or download.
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
    import('../PdfToTextConverterTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { PdfToTextConverterTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(PdfToTextConverterTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('PdfToTextConverterTool rendered HTML', () => {
  it('renders the file + optional page-range inputs in Bangla', async () => {
    const html = await renderTool();
    expect(html).toContain('পিডিএফ ফাইলের লেখা লাইন ঠিক রেখে');
    expect(html).toContain('id="pdf-to-text-file"');
    expect(html).toContain('id="pdf-to-text-range"');
    expect(html).toContain('পাতার পরিসর');
    expect(html).toContain('১,৩-৫');
    expect(html).toContain('লেখা বের করুন');
    expect(html).not.toContain('আপলোড হয় না');
  });

  it('empty state shows no result, stats or download', async () => {
    const html = await renderTool();
    expect(html).not.toContain('বের করা লেখা</p>');
    expect(html).not.toContain('.txt হিসেবে ডাউনলোড');
    expect(html).not.toContain('role="alert"');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('PDF to Text Converter');
    expect(html).toContain('Page range (optional, e.g. 1,3-5)');
    expect(html).toContain('Leave it empty to extract every page.');
    expect(html).not.toContain('পাতার পরিসর');
  });
});
