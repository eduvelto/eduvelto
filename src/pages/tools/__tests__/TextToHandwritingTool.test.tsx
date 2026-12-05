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
  const [toolMod, ctxMod] = await Promise.all([import('../TextToHandwritingTool'), import('../../../i18n/LanguageContext')]);
  const { TextToHandwritingTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(React.createElement(LanguageProvider, null, React.createElement(TextToHandwritingTool)));
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('TextToHandwritingTool rendered HTML', () => {
  it('renders the form in Bangla', async () => {
    const html = await renderTool();
    // Display-name rule (5 Dec 2026, unified shell): the tool name
    // renders in English on both /bn and /en.
    expect(html).toContain('Text to Handwriting');
    expect(html).toContain('লেখা');
    expect(html).toContain('কালির রং');
    expect(html).toContain('কাগজ');
    expect(html).toContain('অক্ষরের আকার (পিক্সেল)');
    expect(html).toContain('ছবি বানান');
    expect(html).toContain('id="hw-text"');
    expect(html).toContain('হাতের লেখার ফন্ট');
  });
  it('empty state shows no download link, preview or result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('handwriting.png');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('<img');
  });
  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Text to Handwriting');
    expect(html).toContain('Ink colour');
    expect(html).toContain('Paper');
    expect(html).toContain('Make image');
    expect(html).not.toContain('লেখাকে হাতের লেখায় বদলান');
  });
});
