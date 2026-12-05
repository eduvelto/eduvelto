// NameDobPhotoTool — server-rendered HTML evidence (renderToString, no jsdom).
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
    import('../NameDobPhotoTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { NameDobPhotoTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(NameDobPhotoTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('NameDobPhotoTool rendered HTML', () => {
  it('renders the form in Bangla', async () => {
    const html = await renderTool();
    // Display-name rule (5 Dec 2026, unified shell): the tool name
    // renders in English on both /bn and /en.
    expect(html).toContain('Add name &amp; date of birth on photo');
    expect(html).toContain('ছবির ফাইল');
    expect(html).toContain('নাম');
    expect(html).toContain('জন্মতারিখ');
    expect(html).toContain('লেখার জায়গা');
    expect(html).toContain('অক্ষরের আকার (পিক্সেল)');
    expect(html).toContain('লেখার রং');
    expect(html).toContain('লেখার পেছনে গাঢ় পট্টি দিন');
    expect(html).toContain('নিচে বামে');
    expect(html).toContain('ছবিতে বসান');
    expect(html).toContain('id="name-dob-file"');
    expect(html).toContain('id="name-dob-name"');
    expect(html).toContain('id="name-dob-dob"');
    expect(html).toContain('value="36"');
  });

  it('empty state shows no download link, preview or result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('<img');
    expect(html).not.toContain('name-dob.jpg');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Add name &amp; date of birth on photo');
    expect(html).toContain('Photo file');
    expect(html).toContain('Date of birth');
    expect(html).toContain('Text position');
    expect(html).toContain('Font size (pixels)');
    expect(html).toContain('Add to photo');
    expect(html).not.toContain('ছবিতে নাম ও জন্মতারিখ বসান');
  });
});
