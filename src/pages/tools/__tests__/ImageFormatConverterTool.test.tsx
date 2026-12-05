// ImageFormatConverterTool — server-rendered HTML evidence (renderToString, no jsdom).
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
    import('../ImageFormatConverterTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { ImageFormatConverterTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(ImageFormatConverterTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('ImageFormatConverterTool rendered HTML', () => {
  it('renders the form in Bangla (PNG default, so no quality slider yet)', async () => {
    const html = await renderTool();
    // Display-name rule (5 Dec 2026, unified shell): the tool name
    // renders in English on both /bn and /en.
    expect(html).toContain('Convert image format');
    expect(html).toContain('ছবির ফাইল');
    expect(html).toContain('নতুন ধরন');
    expect(html).toContain('ICO (আইকন)');
    expect(html).toContain('রূপান্তর করুন');
    expect(html).toContain('id="format-converter-file"');
    expect(html).toContain('id="format-converter-output"');
    expect(html).not.toContain('id="format-converter-quality"');
  });

  it('empty state shows no download link, preview or result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('<img');
    expect(html).not.toContain('image.png');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Convert image format');
    expect(html).toContain('Image file');
    expect(html).toContain('New format');
    expect(html).toContain('ICO (icon)');
    expect(html).toContain('Convert');
    expect(html).not.toContain('ছবির ধরন বদলান');
  });
});
