// Eduvelto — server-rendered HTML evidence for ImageToPdfTool.
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (image input, page size, fit, margin, build button) in bn
// AND en, and that the empty state shows no download link and no
// result. The PDF building logic is covered by the textPdf logic
// tests; this file covers the UI wiring only.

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
    import('../ImageToPdfTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { ImageToPdfTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(ImageToPdfTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('ImageToPdfTool rendered HTML', () => {
  it('renders the form in Bangla with the image input', async () => {
    const html = await renderTool();
    expect(html).toContain('ছবি থেকে পিডিএফ');
    expect(html).toContain('ছবি');
    expect(html).toContain('id="img-pdf-files"');
    expect(html).toContain('পিডিএফ বানান');
    expect(html).not.toContain('সার্ভারে যায় না');
  });

  it('shows the page-size, fit and margin controls (Alignment 1A)', async () => {
    const html = await renderTool();
    expect(html).toContain('পাতার আকার');
    expect(html).toContain('id="img-pdf-size"');
    expect(html).toContain('ছবির আকারের মতো');
    expect(html).toContain('ছবি বসানো');
    expect(html).toContain('id="img-pdf-fit"');
    expect(html).toContain('ভেতরে ফিট করুন');
    expect(html).toContain('পাতা ভরে দিন');
    expect(html).toContain('আসল আকারে');
    expect(html).toContain('মার্জিন');
    expect(html).toContain('id="img-pdf-margin"');
  });

  it('empty state shows no download link and no result', async () => {
    const html = await renderTool();
    expect(html).toContain('নাম হবে images.pdf'); // default-name hint, not a download
    expect(html).not.toContain('ডাউনলোড করুন');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Image to PDF');
    expect(html).toContain('Images');
    expect(html).toContain('Page size');
    expect(html).toContain('Same as image');
    expect(html).toContain('Fit');
    expect(html).toContain('Fit inside margins');
    expect(html).toContain('Fill the page');
    expect(html).toContain('Original size');
    expect(html).toContain('Margin');
    expect(html).toContain('Make PDF');
    expect(html).not.toContain('ছবি থেকে পিডিএফ');
  });
});
