// BlurBackgroundTool — server-rendered HTML evidence (renderToString, no jsdom).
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
    import('../BlurBackgroundTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { BlurBackgroundTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(BlurBackgroundTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('BlurBackgroundTool rendered HTML', () => {
  it('renders the form in Bangla with the honest NOT-AI copy', async () => {
    const html = await renderTool('bn');
    expect(html).toContain('পেছন ঝাপসা করুন');
    expect(html).toContain('ছবির ফাইল');
    expect(html).toContain('বিষয়ের বাম দিক');
    expect(html).toContain('বিষয়ের প্রস্থ');
    expect(html).toContain('ঝাপসার মাত্রা');
    expect(html).toContain('মাঝখানে');
    expect(html).toContain('উপরের দুই-তৃতীয়াংশ');
    expect(html).toContain('এটি AI নয়');
    expect(html).toContain('AI মডেলের ফাইল এই সাইটে দেওয়া নেই');
    expect(html).toContain('id="blur-bg-file"');
    expect(html).toContain('id="blur-bg-strength"');
  });

  it('empty state shows no download link, preview or result', async () => {
    const html = await renderTool('bn');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('<img');
    expect(html).not.toContain('blurred-bg.jpg');
  });

  it('follows the selected language (English) with the honest NOT-AI copy', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Blur background');
    expect(html).toContain('Photo file');
    expect(html).toContain('Subject left');
    expect(html).toContain('Blur strength');
    expect(html).toContain('This is NOT AI');
    expect(html).toContain('no AI option exists');
    expect(html).not.toContain('পেছন ঝাপসা করুন');
  });
});
