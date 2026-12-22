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
    localStorage: { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v; } },
    history: { replaceState: () => {} },
  };
  (globalThis as unknown as { document: unknown }).document = { documentElement: { lang: '' } };
  vi.resetModules();
  const [toolMod, ctxMod] = await Promise.all([import('../PhotoCollageTool'), import('../../../i18n/LanguageContext')]);
  const { PhotoCollageTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(React.createElement(LanguageProvider, null, React.createElement(PhotoCollageTool)));
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('PhotoCollageTool rendered HTML', () => {
  it('renders the form in Bangla', async () => {
    const html = await renderTool('bn');
    // Display-name rule (5 Dec 2026, unified shell): the tool name
    // renders in English on both /bn and /en.
    expect(html).toContain('Photo Collage Maker');
    expect(html).toContain('ছবিগুলো (অন্তত ২টি, যত খুশি)');
    expect(html).not.toContain('১০ MB');
    expect(html).toContain('লেআউট');
    expect(html).toContain('ফাঁক (পিক্সেল)');
    expect(html).toContain('পেছনের রং');
    expect(html).toContain('কোলাজ বানান');
    expect(html).toContain('id="collage-files"');
    expect(html).toContain('গ্রিড ২×২');
  });
  it('empty state shows no download link, preview or result', async () => {
    const html = await renderTool('bn');
    expect(html).not.toContain('collage.jpg');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('<img');
  });
  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Photo Collage Maker');
    expect(html).toContain('Photos (at least 2, as many as you like)');
    expect(html).toContain('Layout');
    expect(html).toContain('Make collage');
    expect(html).not.toContain('ছবির কোলাজ বানান');
  });
});
