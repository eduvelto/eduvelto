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
  const [toolMod, ctxMod] = await Promise.all([import('../ResizeSignatureTool'), import('../../../i18n/LanguageContext')]);
  const { ResizeSignatureTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(React.createElement(LanguageProvider, null, React.createElement(ResizeSignatureTool)));
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('ResizeSignatureTool rendered HTML', () => {
  it('renders the form in Bangla with presets', async () => {
    const html = await renderTool();
    // Display-name rule (5 Dec 2026, unified shell): the tool name
    // renders in English on both /bn and /en.
    expect(html).toContain('Resize Signature');
    expect(html).toContain('স্বাক্ষরের ছবি');
    expect(html).toContain('প্রিসেট');
    expect(html).toContain('নিজের মাপ (মিমি) দিন');
    expect(html).toContain('অনুপাত ঠিক রেখে ঠিক মাপে (প্যাডিংসহ)');
    expect(html).toContain('আকার বদলান');
    expect(html).toContain('id="sig-file"');
    expect(html).toContain('টেলিটক স্বাক্ষর (৩০০×৮০)');
  });
  it('empty state shows no download link, preview or result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('signature.png');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('<img');
  });
  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Resize Signature');
    expect(html).toContain('Signature image');
    expect(html).toContain('Preset');
    expect(html).toContain('Keep aspect, exact size (padded)');
    expect(html).not.toContain('স্বাক্ষরের আকার বদলান');
  });
});
