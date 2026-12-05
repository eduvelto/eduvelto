// MergePhotoSignatureTool — server-rendered HTML evidence (renderToString, no jsdom).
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
    import('../MergePhotoSignatureTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { MergePhotoSignatureTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(MergePhotoSignatureTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('MergePhotoSignatureTool rendered HTML', () => {
  it('renders the form in Bangla', async () => {
    const html = await renderTool();
    // Display-name rule (5 Dec 2026, unified shell): the tool name
    // renders in English on both /bn and /en.
    expect(html).toContain('Merge photo and signature');
    expect(html).toContain('ছবির ফাইল');
    expect(html).toContain('স্বাক্ষরের ফাইল');
    expect(html).toContain('স্বাক্ষরের জায়গা');
    expect(html).toContain('স্বাক্ষরের প্রস্থ (ছবির প্রস্থের শতাংশ)');
    expect(html).toContain('ছবির নিচে স্বাক্ষর');
    expect(html).toContain('এক করুন');
    expect(html).toContain('id="merge-photo-file"');
    expect(html).toContain('id="merge-sig-file"');
    expect(html).toContain('id="merge-sig-width"');
  });

  it('empty state shows no download link, preview or result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('<img');
    expect(html).not.toContain('with-signature.jpg');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Merge photo and signature');
    expect(html).toContain('Photo file');
    expect(html).toContain('Signature file');
    expect(html).toContain('Signature placement');
    expect(html).toContain('Signature below the photo');
    expect(html).toContain('Merge');
    expect(html).not.toContain('ছবি ও স্বাক্ষর এক করুন');
  });
});
