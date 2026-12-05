// ImageDpiTool — server-rendered HTML evidence (renderToString, no jsdom).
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
    import('../ImageDpiTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { ImageDpiTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(ImageDpiTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('ImageDpiTool rendered HTML', () => {
  it('renders the form in Bangla with DPI presets', async () => {
    const html = await renderTool();
    // Display-name rule (5 Dec 2026, unified shell): the tool name
    // renders in English on both /bn and /en.
    expect(html).toContain('Check &amp; change image DPI');
    expect(html).toContain('ছবির ফাইল (JPG/PNG)');
    expect(html).toContain('নতুন DPI');
    expect(html).toContain('300<!-- --> DPI');
    expect(html).toContain('600<!-- --> DPI');
    expect(html).toContain('DPI বদলান');
    expect(html).toContain('id="image-dpi-file"');
    expect(html).toContain('id="image-dpi-new"');
    expect(html).toContain('value="300"');
  });

  it('empty state shows no download link, preview or result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('<img');
    expect(html).not.toContain('লেখা নেই');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Check &amp; change image DPI');
    expect(html).toContain('Image file (JPG/PNG)');
    expect(html).toContain('New DPI');
    expect(html).toContain('Change DPI');
    expect(html).not.toContain('ছবির DPI দেখুন ও বদলান');
  });
});
