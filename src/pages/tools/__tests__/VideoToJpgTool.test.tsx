// Eduvelto — server-rendered HTML evidence for VideoToJpgTool
// (pi7 image-tools build, 5 Dec 2026).
//
// renderToString runs in plain node (no jsdom): it proves the form
// renders (video file input + frame mode + count/times inputs +
// extract button) in bn AND en, and that the empty state shows no
// download link or bogus result. Frame-timestamp math is covered by
// the videoToJpg logic tests; this file covers the UI wiring only.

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
    import('../VideoToJpgTool'),
    import('../../../i18n/LanguageContext'),
  ]);
  const { VideoToJpgTool } = toolMod;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(VideoToJpgTool)),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('VideoToJpgTool rendered HTML', () => {
  it('renders the form in Bangla with video input, mode and frame count', async () => {
    const html = await renderTool();
    // Display-name rule (5 Dec 2026, unified shell): the tool name
    // renders in English on both /bn and /en.
    expect(html).toContain('Video to JPG');
    expect(html).toContain('ভিডিও ফাইল (MP4, WebM)');
    expect(html).toContain('id="vid-jpg-file"');
    expect(html).toContain('ফ্রেম বাছাই');
    expect(html).toContain('সমান বিরতিতে');
    expect(html).toContain('ফ্রেমের সংখ্যা (১–১০)');
    expect(html).toContain('id="vid-jpg-count"');
    expect(html).toContain('value="3"');
    expect(html).toContain('ফ্রেম বের করুন');
    expect(html).not.toContain('আপলোড হয় না');
  });

  it('empty state shows no video element, download link or result', async () => {
    const html = await renderTool();
    expect(html).not.toContain('<video');
    expect(html).not.toContain('role="status"');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('ডাউনলোড করুন');
  });

  it('follows the selected language (English)', async () => {
    const html = await renderTool('en');
    expect(html).toContain('Video to JPG');
    expect(html).toContain('Video file (MP4, WebM)');
    expect(html).toContain('Frame selection');
    expect(html).toContain('Evenly spaced');
    expect(html).toContain('Number of frames (1–10)');
    expect(html).toContain('Extract frames');
    expect(html).not.toContain('ভিডিও থেকে JPG');
  });
});
