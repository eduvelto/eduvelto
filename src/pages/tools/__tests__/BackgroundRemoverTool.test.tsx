// Eduvelto — server-rendered HTML evidence for BackgroundRemoverTool.
//
// renderToString runs in plain node (no jsdom): it proves the form
// (image file input, background colour picker, tolerance slider,
// remove button) renders in bn AND en, and that the empty state shows
// no preview, no result and no download link. The pixel logic is
// covered by src/lib/__tests__/tools/backgroundRemover.test.ts; the
// canvas work itself needs a real browser.
import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import React from 'react';

vi.mock('../../../lib/auth', () => ({
  useAuth: () => ({ user: null, profile: null, saveProfile: vi.fn(() => Promise.resolve()) }),
}));

async function renderTool(stored?: string | null): Promise<string> {
  const store: Record<string, string> = {};
  store['eduvelto-language'] = stored ?? 'bn';
  (globalThis as unknown as { window: unknown }).window = {
    location: { hostname: 'eduvelto.web.app', pathname: '/', search: '', href: 'https://eduvelto.web.app/' },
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
    import('../BackgroundRemoverTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { BackgroundRemoverTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(BackgroundRemoverTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('BackgroundRemoverTool rendered HTML', () => {
  it('renders Smart AI by default in Bangla (16 Dec 2026 remove.bg-style)', async () => {
    const html = await renderTool('bn') // explicit: site default is English since 17 Dec 2026;
    expect(html).toContain('id="bg-file"');
    expect(html).toContain('স্মার্ট AI');
    expect(html).toContain('ছবি বাছুন, টেনে ছাড়ুন বা পেস্ট করুন');
    expect(html).toContain('স্মার্ট (সব ছবি, ৪.৪ MB)');
    expect(html).toContain('পোর্ট্রেট (চুল নিখুঁত, ২৫ MB)');
    // The old 10 MB file-size cap was removed (owner 22 Dec 2026,
    // no unnecessary limits) — no size-limit copy remains.
    expect(html).not.toContain('১০ MB');
    expect(html).not.toContain('10 MB');
    expect(html).not.toContain('<h1');
  });

  it('renders the same form in English', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Remove image background');
    expect(html).not.toContain('<h2 id="bg-remover-title" style="font-size:22px;color:#fff;margin:0 0 4px;font-family:var(--font-head)">Background Remover</h2>');
    expect(html).toContain('Smart AI (any background)');
    expect(html).toContain('Choose, drag &amp; drop or paste an image');
    expect(html).toContain('Smart (all photos, 4.4 MB)');
    expect(html).toContain('Portrait (fine hair, 25 MB)');
    expect(html).not.toContain('ব্যাকগ্রাউন্ড সরান');
  });

  it('empty state shows no preview, result or download link', async () => {
    const html = await renderTool('bn');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('<img');
    expect(html).not.toContain('background-removed.png');
    expect(html).not.toContain('Download PNG');
    // No background-changed download buttons before a result exists.
    expect(html).not.toContain('নতুন ব্যাকগ্রাউন্ডসহ');
    expect(html).not.toContain('with new background');
  });
});
