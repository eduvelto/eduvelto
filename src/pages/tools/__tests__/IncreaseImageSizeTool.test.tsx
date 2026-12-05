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
    localStorage: { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v; } },
    history: { replaceState: () => {} },
  };
  (globalThis as unknown as { document: unknown }).document = { documentElement: { lang: '' } };
  vi.resetModules();
  const [toolMod, ctxMod] = await Promise.all([import('../IncreaseImageSizeTool'), import('../../../i18n/LanguageContext')]);
  const { IncreaseImageSizeTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(React.createElement(LanguageProvider, null, React.createElement(IncreaseImageSizeTool)));
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('IncreaseImageSizeTool rendered HTML', () => {
  it('renders the form in Bangla with target chips', async () => {
    const html = await renderTool();
    // Display-name rule (5 Dec 2026, unified shell): the tool name
    // renders in English on both /bn and /en.
    expect(html).toContain('Increase Image Size (KB)');
    expect(html).toContain('ছবির ফাইল');
    expect(html).toContain('লক্ষ্য সাইজ (KB)');
    expect(html).toContain('সাইজ বাড়ান');
    expect(html).toContain('id="inc-file"');
    expect(html).toContain('100<!-- --> KB');
    expect(html).toContain('500<!-- --> KB');
    expect(html).toContain('পিক্সেল বাড়ে');
  });
  it('empty state shows no download link, preview or result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('enlarged.jpg');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('<img');
  });
  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Increase Image Size (KB)');
    expect(html).toContain('Image file');
    expect(html).toContain('Target size (KB)');
    expect(html).toContain('Increase size');
    expect(html).not.toContain('ছবির সাইজ (KB) বাড়ান');
  });
});
