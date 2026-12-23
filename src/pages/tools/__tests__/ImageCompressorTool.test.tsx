// Eduvelto — server-rendered HTML evidence for ImageCompressorTool
// (100-Tools Project, Phase 2, Wave 3).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (image file input + quality slider + max-dimension input +
// format select + compress button) in bn AND en, and that the empty
// state shows no download link, no preview and no bogus result. The
// async compress logic is covered by the imageCompressor logic tests;
// this file covers the UI wiring only — plus a check that the real DOM
// deps degrade honestly (reject/throw) where there is no DOM, instead
// of faking a canvas encode as proof.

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
    import('../ImageCompressorTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { ImageCompressorTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(ImageCompressorTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('ImageCompressorTool rendered HTML', () => {
  it('renders the form in Bangla with target KB + format only (P2-1 option cut)', async () => {
    // Explicit 'bn': English is the default for new visitors since
    // 17 Dec 2026, so an unstored render is English now.
    const html = await renderTool('bn');
    expect(html).toContain('ছবি ছোট করুন');
    expect(html).toContain('ছবির ফাইল');
    expect(html).toContain('id="img-compress-file"');
    expect(html).toContain('আউটপুট ধরন');
    expect(html).toContain('ছোট করুন');
    expect(html).not.toContain('আপলোড হয় না');
    // The quality slider and max-dimension input are gone (P2-1):
    // target mode starts at the best quality, no-target mode uses the
    // old defaults (0.8, 1920 px) — the lib defaults.
    expect(html).not.toContain('মান (quality)');
    expect(html).not.toContain('id="img-compress-quality"');
    expect(html).not.toContain('সবচেয়ে বড় দিক');
    expect(html).not.toContain('id="img-compress-maxdim"');
    // Target size is always visible (5 Dec 2026, pi7 model):
    // preset chips + the number/unit inputs render by default.
    expect(html).toContain('লক্ষ্য আকার');
    expect(html).toContain('id="img-compress-target"');
    expect(html).toContain('লক্ষ্য ছাড়া');
    // Exact-KB presets (16 Dec 2026) + the older larger ones:
    expect(html).toContain('২০ KB');
    expect(html).toContain('৫০ KB');
    expect(html).toContain('১০০ KB');
    expect(html).toContain('২০০ KB');
    expect(html).toContain('৫০০ KB');
    expect(html).toContain('লক্ষ্য দিলে টুলটি সবচেয়ে ভালো মান থেকে শুরু করে');
    // Drag/drop + paste hint and clear/reset (16 Dec 2026):
    expect(html).toContain('টেনে এনে ছাড়তে বা পেস্টও');
    expect(html).toContain('মুছে আবার শুরু করুন');
    // Batch (18 Dec 2026): multiple files, target per image, ZIP:
    expect(html).toContain('multiple');
    expect(html).toContain('এক বা একাধিক ছবি');
    expect(html).toContain('একই লক্ষ্য প্রতিটি ছবির জন্য আলাদাভাবে');
    // The old 20-image cap was removed (owner 22 Dec 2026, no
    // unnecessary limits) — unlimited wording instead.
    expect(html).not.toContain('সর্বোচ্চ ২০টি ছবি');
    expect(html).toContain('যত খুশি ছবি একসঙ্গে দিন');
    // The banned privacy line must never appear:
    expect(html).not.toContain('সব কাজ ব্রাউজারেই হয়, ফাইল আপলোড হয় না');
  });

  it('empty state shows no download link, preview or result', async () => {
    const html = await renderTool('bn');
    expect(html).not.toContain('compressed.jpg');
    expect(html).not.toContain('ডাউনলোড করুন');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('<img');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Compress image');
    expect(html).toContain('Image file');
    expect(html).not.toContain('Quality:');
    expect(html).not.toContain('Longest side');
    expect(html).toContain('Output format');
    expect(html).not.toContain('ছবি ছোট করুন');
    expect(html).toContain('Target size');
    expect(html).toContain('id="img-compress-target"');
    expect(html).toContain('No target');
    expect(html).toContain('20 KB');
    expect(html).toContain('50 KB');
    expect(html).toContain('100 KB');
    expect(html).toContain('200 KB');
    expect(html).toContain('drag &amp; drop');
    expect(html).toContain('Clear / reset');
    expect(html).toContain('multiple');
    expect(html).toContain('one or more images');
    expect(html).toContain('same target applies to each one separately');
    expect(html).toContain('Add as many images as you like');
  });
});

describe('realImageDeps — no-DOM behaviour', () => {
  it('exposes real DOM deps, which fail honestly without a DOM (no faked encode)', async () => {
    vi.resetModules();
    const mod = await import('../ImageCompressorTool');
    const deps = mod.realImageDeps();
    expect(typeof deps.loadImage).toBe('function');
    expect(typeof deps.createCanvas).toBe('function');
    // No Image / document in plain node: loading must reject, not resolve
    // a fake image, and canvas creation must throw, not return a stub.
    await expect(deps.loadImage!(new Blob(['x'], { type: 'image/png' }))).rejects.toThrow();
    expect(() => deps.createCanvas!(10, 10)).toThrow();
  });
});
