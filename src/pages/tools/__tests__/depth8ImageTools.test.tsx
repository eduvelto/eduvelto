// Depth-8 image slice: favicon + meme had no component tests.
// Server-rendered HTML evidence (renderToString, no jsdom).
import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import React from 'react';

vi.mock('../../../lib/auth', () => ({
  useAuth: () => ({ user: null, profile: null, saveProfile: vi.fn(() => Promise.resolve()) }),
}));

async function renderTool(name: string, storedLang: string): Promise<string> {
  const store: Record<string, string> = { 'eduvelto-language': storedLang };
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
  (globalThis as unknown as { document: unknown }).document = { documentElement: { lang: '' } };
  vi.resetModules();
  const loaders: Record<string, () => Promise<Record<string, React.ComponentType>>> = {
    FaviconGeneratorTool: () => import('../FaviconGeneratorTool'),
    MemeGeneratorTool: () => import('../MemeGeneratorTool'),
  };
  const [toolMod, ctxMod] = await Promise.all([loaders[name](), import('../../../i18n/LanguageContext')]);
  const Tool = toolMod[name];
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(React.createElement(LanguageProvider, null, React.createElement(Tool)));
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('FaviconGeneratorTool rendered HTML (depth-8)', () => {
  it('bn: paste hint and the honest 512 PNG-only note, no result yet', async () => {
    const html = await renderTool('FaviconGeneratorTool', 'bn');
    expect(html).toContain('পেস্টও (Ctrl+V)');
    expect(html).toContain('৫১২ শুধু PNG');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('favicon.ico');
  });
  it('en: same note in English', async () => {
    const html = await renderTool('FaviconGeneratorTool', 'en');
    expect(html).toContain('512 downloads as PNG only');
    expect(html).toContain('paste one (Ctrl+V)');
  });
});

describe('MemeGeneratorTool rendered HTML (depth-8)', () => {
  it('bn: paste hint, no result in the empty state', async () => {
    const html = await renderTool('MemeGeneratorTool', 'bn');
    expect(html).toContain('পেস্টও (Ctrl+V)');
    expect(html).not.toContain('meme.png');
    expect(html).not.toContain('role="alert"');
  });
  it('en: renders the text fields', async () => {
    const html = await renderTool('MemeGeneratorTool', 'en');
    expect(html).toContain('Top text');
    expect(html).toContain('Bottom text');
  });
});
