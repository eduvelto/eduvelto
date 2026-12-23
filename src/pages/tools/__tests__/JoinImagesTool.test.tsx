// JoinImagesTool — server-rendered HTML evidence (renderToString, no jsdom).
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
    import('../JoinImagesTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { JoinImagesTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(JoinImagesTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('JoinImagesTool rendered HTML', () => {
  it('renders the form in Bangla', async () => {
    const html = await renderTool('bn');
    // Display-name rule (5 Dec 2026, unified shell): the tool name
    // renders in English on both /bn and /en.
    expect(html).toContain('Join multiple images');
    // Upper cap removed (owner 22 Dec 2026, no unnecessary
    // limits): 2 or more, no maximum.
    expect(html).toContain('ছবির ফাইল (২টি বা বেশি)');
    expect(html).not.toContain('২–৬টি');
    expect(html).toContain('জোড়ার দিক');
    expect(html).toContain('ছবির মাঝে ফাঁক (পিক্সেল)');
    expect(html).toContain('পটভূমির রং');
    expect(html).toContain('ডাউনলোডের ধরন');
    expect(html).toContain('পাশাপাশি (আড়াআড়ি)');
    expect(html).toContain('জোড়া দিন');
    expect(html).toContain('id="join-images-files"');
    expect(html).toContain('id="join-images-direction"');
    expect(html).toContain('id="join-images-gap"');
  });

  it('empty state shows no download link, preview or result', async () => {
    const html = await renderTool('bn');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('<img');
    expect(html).not.toContain('joined-images.jpg');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Join multiple images');
    expect(html).toContain('Image files (2 or more)');
    expect(html).not.toContain('(2–6)');
    expect(html).toContain('Join direction');
    expect(html).toContain('Gap between images (pixels)');
    expect(html).toContain('Background colour');
    expect(html).toContain('Join images');
    expect(html).not.toContain('একাধিক ছবি জোড়া দিন');
  });
});
