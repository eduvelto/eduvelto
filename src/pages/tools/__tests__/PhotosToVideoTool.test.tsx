// Eduvelto — server-rendered HTML evidence for PhotosToVideoTool
// (pi7 image-tools build, 5 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (multi-photo input + seconds per photo + resolution +
// record button) in bn AND en, and that the empty state shows no
// download link or bogus result. Duration/MIME math is covered by the
// photosToVideo logic tests; this file covers the UI wiring only.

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
    import('../PhotosToVideoTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { PhotosToVideoTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(PhotosToVideoTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('PhotosToVideoTool rendered HTML', () => {
  it('renders the form in Bangla with photo input, seconds and resolution', async () => {
    const html = await renderTool('bn') // explicit: site default is English since 17 Dec 2026;
    // Display-name rule (5 Dec 2026, unified shell): the tool name
    // renders in English on both /bn and /en.
    expect(html).toContain('Photos to Video');
    expect(html).toContain('ছবির ফাইল (২–১০টি)');
    expect(html).toContain('id="photos-video-files"');
    expect(html).toContain('multiple');
    expect(html).toContain('প্রতি ছবিতে সেকেন্ড (১–৫)');
    expect(html).toContain('id="photos-video-seconds"');
    expect(html).toContain('রেজোলিউশন');
    expect(html).toContain('720p (1280×720)');
    expect(html).toContain('1080p (1920×1080)');
    expect(html).toContain('ভিডিও বানান');
    expect(html).toContain('আসল সময় লাগে');
    expect(html).not.toContain('আপলোড হয় না');
  });

  it('empty state shows no download link or result', async () => {
    const html = await renderTool('bn');
    expect(html).not.toContain('photos-video.webm');
    expect(html).not.toContain('photos-video.mp4');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ডাউনলোড করুন');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Photos to Video');
    expect(html).toContain('Photo files (2–10)');
    expect(html).toContain('Seconds per photo (1–5)');
    expect(html).toContain('Resolution');
    expect(html).toContain('Make video');
    expect(html).toContain('takes real time');
    expect(html).not.toContain('ছবি থেকে ভিডিও');
  });
});
