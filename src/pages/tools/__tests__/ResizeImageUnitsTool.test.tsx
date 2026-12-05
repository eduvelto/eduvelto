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
  const [toolMod, ctxMod] = await Promise.all([import('../ResizeImageUnitsTool'), import('../../../i18n/LanguageContext')]);
  const { ResizeImageUnitsTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(React.createElement(LanguageProvider, null, React.createElement(ResizeImageUnitsTool)));
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('ResizeImageUnitsTool rendered HTML', () => {
  it('renders the form in Bangla with presets', async () => {
    const html = await renderTool();
    // Display-name rule (5 Dec 2026, unified shell): the tool name
    // renders in English on both /bn and /en.
    expect(html).toContain('Resize Image by Units');
    expect(html).toContain('ছবির ফাইল');
    expect(html).toContain('প্রস্থ');
    expect(html).toContain('উচ্চতা');
    expect(html).toContain('একক');
    expect(html).toContain('আকার বদলান');
    expect(html).toContain('id="units-file"');
    expect(html).toContain('ছবি ৩.৫×৪.৫ সেমি');
    expect(html).toContain('A4 (২১×২৯.৭ সেমি)');
  });
  it('empty state shows no download link, preview or result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('resized.jpg');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('<img');
  });
  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Resize Image by Units');
    expect(html).toContain('Image file');
    expect(html).toContain('Width');
    expect(html).toContain('Height');
    expect(html).toContain('Unit');
    expect(html).toContain('Resize image');
    expect(html).not.toContain('এককে ছবির আকার বদলান');
  });
});
