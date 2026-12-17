// Depth-4 image tools (cropper, rotate/flip, watermark) —
// server-rendered HTML evidence (renderToString, no jsdom), same
// pattern as JoinImagesTool.test.tsx. Proves the empty state renders
// bn+en with the drag/drop + paste hint and no bogus result.
import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import React from 'react';

vi.mock('../../../lib/auth', () => ({
  useAuth: () => ({ user: null, profile: null, saveProfile: vi.fn(() => Promise.resolve()) }),
}));

async function renderTool(name: string, storedLang?: string): Promise<string> {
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
  const loaders: Record<string, () => Promise<Record<string, React.ComponentType>>> = {
    ImageCropperTool: () => import('../ImageCropperTool'),
    ImageRotateFlipTool: () => import('../ImageRotateFlipTool'),
    ImageWatermarkMakerTool: () => import('../ImageWatermarkMakerTool'),
  };
  const [toolMod, ctxMod] = await Promise.all([
    loaders[name](),
    import('../../../i18n/LanguageContext'),
  ]);
  const Tool = toolMod[name];
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(Tool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('ImageCropperTool rendered HTML (depth-4)', () => {
  it('renders bn with paste hint, no result in the empty state', async () => {
    const html = await renderTool('ImageCropperTool', 'bn');
    expect(html).toContain('ছবির ফাইল');
    expect(html).toContain('পেস্টও (Ctrl+V)');
    expect(html).toContain('ক্রপ করুন');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ক্রপ করা ছবি');
  });

  it('renders en', async () => {
    const html = await renderTool('ImageCropperTool', 'en');
    expect(html).toContain('Image file');
    expect(html).toContain('paste one (Ctrl+V)');
    expect(html).toContain('Crop image');
  });
});

describe('ImageRotateFlipTool rendered HTML (depth-4)', () => {
  it('renders bn with paste hint, no result in the empty state', async () => {
    const html = await renderTool('ImageRotateFlipTool', 'bn');
    expect(html).toContain('ছবির ফাইল');
    expect(html).toContain('পেস্টও (Ctrl+V)');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('নতুন ছবি');
  });

  it('renders en', async () => {
    const html = await renderTool('ImageRotateFlipTool', 'en');
    expect(html).toContain('Apply &amp; prepare download');
  });
});

describe('ImageWatermarkMakerTool rendered HTML (depth-4)', () => {
  it('renders bn: text-only promise, size slider, paste hint', async () => {
    const html = await renderTool('ImageWatermarkMakerTool', 'bn');
    expect(html).toContain('ওয়াটারমার্কের লেখা');
    expect(html).toContain('অক্ষরের আকার');
    expect(html).toContain('পেস্টও (Ctrl+V)');
    // No logo-upload promise: the tool stamps text only.
    expect(html).not.toContain('লোগো ওয়াটারমার্ক');
    expect(html).not.toContain('role="alert"');
  });

  it('renders en', async () => {
    const html = await renderTool('ImageWatermarkMakerTool', 'en');
    expect(html).toContain('Watermark text');
    expect(html).toContain('Text size');
    expect(html).toContain('Make watermarked image');
  });
});
