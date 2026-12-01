// Eduvelto — server-rendered HTML evidence for AdSlot (Hybrid Ad
// Strategy, owner brief 23 Nov 2026 21:52).
//
// renderToString runs in plain node (no jsdom): it proves what markup
// each slot produces — the exam small banner's 50px cap (retained code
// path only — no route returns it since the 23 Nov exam rule), the
// labelled preview placeholder, and that production renders NOTHING
// while the master switch is off. The window hostname is swapped per
// scenario with a fresh module import (the component reads it at render
// time). The slot follows the selected language (24 Nov 2026 language
// system), so renders are wrapped in LanguageProvider with a faked
// window (same pattern as LanguageContext.test.tsx).
import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import React from 'react';
import type { AdPlacement } from '../../lib/ads';

vi.mock('../../lib/auth', () => ({
  useAuth: () => ({ user: null, profile: null, saveProfile: vi.fn(() => Promise.resolve()) }),
}));

const PREVIEW_HOST = 'eduvelto--ads-placements-abc123.web.app';
const PRODUCTION_HOST = 'eduvelto.web.app';

async function renderSlot(
  hostname: string,
  placement: AdPlacement,
  opts: { stored?: string | null; matchMediaMatches?: boolean } = {},
): Promise<string> {
  const store: Record<string, string> = {};
  if (opts.stored) store['eduvelto-language'] = opts.stored;
  (globalThis as unknown as { window: unknown }).window = {
    location: { hostname, search: '', href: `https://${hostname}/` },
    localStorage: {
      getItem: (k: string) => store[k] ?? null,
      setItem: (k: string, v: string) => {
        store[k] = v;
      },
    },
    history: { replaceState: () => {} },
    ...(opts.matchMediaMatches === undefined
      ? {}
      : {
          matchMedia: (query: string) => ({
            matches: opts.matchMediaMatches,
            media: query,
            addEventListener: () => {},
            removeEventListener: () => {},
            addListener: () => {},
            removeListener: () => {},
          }),
        }),
  };
  (globalThis as unknown as { document: unknown }).document = {
    documentElement: { lang: '' },
  };
  vi.resetModules();
  const [slotMod, ctxMod] = await Promise.all([
    import('../AdSlot'),
    import('../../i18n/LanguageContext'),
  ]);
  const AdSlot = slotMod.default;
  const { LanguageProvider } = ctxMod;
  try {
    return renderToString(
      React.createElement(LanguageProvider, null, React.createElement(AdSlot, { placement })),
    );
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
    delete (globalThis as unknown as { document?: unknown }).document;
  }
}

describe('AdSlot rendered HTML', () => {
  it('exam small banner: labelled placeholder, capped at 50px, on a preview host', async () => {
    const html = await renderSlot(PREVIEW_HOST, 'bottom-banner-small');
    expect(html).toContain('data-ad-placement="bottom-banner-small"');
    expect(html).toContain('বিজ্ঞাপনের স্থান');
    expect(html).toContain('৫০px');
    expect(html).toContain('max-height:50px');
    expect(html).not.toContain('adsbygoogle');
  });

  it('full banner: labelled placeholder, NOT capped at 50px, on a preview host', async () => {
    const html = await renderSlot(PREVIEW_HOST, 'bottom-banner');
    expect(html).toContain('data-ad-placement="bottom-banner"');
    expect(html).toContain('বিজ্ঞাপনের স্থান');
    expect(html).not.toContain('max-height:50px');
    expect(html).not.toContain('adsbygoogle');
  });

  it('top banner: labelled placeholder with the 728×90 size, on a preview host', async () => {
    const html = await renderSlot(PREVIEW_HOST, 'top-banner');
    expect(html).toContain('data-ad-placement="top-banner"');
    expect(html).toContain('৭২৮×৯০');
    expect(html).not.toContain('adsbygoogle');
  });

  it('sidebar: placeholder inside the desktop-only wrapper, on a preview host', async () => {
    const html = await renderSlot(PREVIEW_HOST, 'sidebar');
    expect(html).toContain('ev-ad-slot-sidebar');
    expect(html).toContain('৩০০×২৫০');
    expect(html).not.toContain('adsbygoogle');
  });

  it('breakpoint gate (1 Dec 2026 sl fix): sidebar renders NOTHING when its breakpoint does not match', async () => {
    // A hidden (zero-width), never-pushed <ins> left in the DOM makes
    // the AdSense library's scan throw an uncaught TagError on ANY
    // push on the page — so outside its breakpoint the slot must not
    // render at all, not even the hidden wrapper.
    const html = await renderSlot(PREVIEW_HOST, 'sidebar', { matchMediaMatches: false });
    expect(html).toBe('');
    const mobileHtml = await renderSlot(PREVIEW_HOST, 'mobile', { matchMediaMatches: false });
    expect(mobileHtml).toBe('');
  });

  it('breakpoint gate: sidebar renders when its breakpoint matches', async () => {
    const html = await renderSlot(PREVIEW_HOST, 'sidebar', { matchMediaMatches: true });
    expect(html).toContain('ev-ad-slot-sidebar');
    expect(html).toContain('৩০০×২৫০');
  });

  it('in-content-2: labelled placeholder with the 300×250 size, on a preview host', async () => {
    const html = await renderSlot(PREVIEW_HOST, 'in-content-2');
    expect(html).toContain('data-ad-placement="in-content-2"');
    expect(html).toContain('বিজ্ঞাপনের স্থান');
    expect(html).toContain('ইন-কনটেন্ট ২');
    expect(html).toContain('৩০০×২৫০');
    expect(html).not.toContain('adsbygoogle');
  });

  it('placeholder labels follow the selected language (English)', async () => {
    const html = await renderSlot(PREVIEW_HOST, 'top-banner', { stored: 'en' });
    expect(html).toContain('Ad space');
    expect(html).toContain('Top banner');
    expect(html).toContain('728×90');
    expect(html).not.toContain('বিজ্ঞাপনের স্থান');
  });

  it('real ad renders the <ins> with NO label until AdSense fills it', async () => {
    // 28 Nov 2026 (AdSense-readiness): the label above a REAL ad unit
    // is the bilingual "বিজ্ঞাপন (Advertisement)" — but it appears ONLY
    // once AdSense reports data-ad-status="filled". Effects never run
    // under renderToString, so this SSR markup is the pre-fill state:
    // the <ins> is present (so push() works) but there is no label, no
    // box, no reserved space — the wrapper is zero-footprint
    // (height:0 + overflow:hidden). An unapproved account therefore
    // never shows an empty "বিজ্ঞাপন" box while the request is in
    // flight. State 'ad' needs real IDs — stub the build env, then
    // reset modules so ads.ts reads them fresh (same pattern as
    // renderSlot's dynamic import).
    vi.stubEnv('VITE_ADSENSE_CLIENT_ID', 'ca-pub-6571267788512484');
    vi.stubEnv('VITE_ADSENSE_SLOT_BOTTOM_BANNER', '4705646629');
    try {
      const htmlBn = await renderSlot(PRODUCTION_HOST, 'bottom-banner');
      expect(htmlBn).toContain('data-ad-placement="bottom-banner"');
      expect(htmlBn).toContain('data-ad-slot="4705646629"');
      expect(htmlBn).toContain('adsbygoogle');
      expect(htmlBn).not.toContain('বিজ্ঞাপন (Advertisement)');
      expect(htmlBn).toContain('height:0');
      expect(htmlBn).toContain('overflow:hidden');
      const htmlEn = await renderSlot(PRODUCTION_HOST, 'bottom-banner', { stored: 'en' });
      expect(htmlEn).not.toContain('বিজ্ঞাপন (Advertisement)');
      expect(htmlEn).toContain('height:0');
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it('renders NOTHING on the production host while the master switch is off', async () => {
    const html = await renderSlot(PRODUCTION_HOST, 'bottom-banner');
    expect(html).toBe('');
    const examHtml = await renderSlot(PRODUCTION_HOST, 'bottom-banner-small');
    expect(examHtml).toBe('');
    const topHtml = await renderSlot(PRODUCTION_HOST, 'top-banner');
    expect(topHtml).toBe('');
  });

  it('accepts an onUnfilled callback without changing the rendered markup', async () => {
    // Effects never run under renderToString, so the callback is never
    // invoked here — this proves the prop is accepted and the markup
    // is unchanged. The live collapse → callback → nav-drop behaviour
    // is verified by the Playwright probe (local preview: real AdSense
    // answers unfilled; live after deploy).
    (globalThis as unknown as { window: unknown }).window = {
      location: { hostname: PREVIEW_HOST },
    };
    vi.resetModules();
    const mod = await import('../AdSlot');
    const AdSlot = mod.default;
    try {
      const html = renderToString(
        React.createElement(AdSlot, {
          placement: 'bottom-banner' as AdPlacement,
          onUnfilled: () => {},
        }),
      );
      expect(html).toContain('data-ad-placement="bottom-banner"');
      expect(html).toContain('বিজ্ঞাপনের স্থান');
    } finally {
      delete (globalThis as unknown as { window?: unknown }).window;
    }
  });
});

describe('adSlotHasWidth — the push gate (23:00 check, 25 Nov 2026)', () => {
  // Effects never run under renderToString, so the width gate itself
  // is pinned here as a pure rule and the component wires it in (push
  // only when true, ResizeObserver while false). The live path — a
  // real push on the production host — is verified by the 23:00
  // check's re-run after deploy, not by the local preview (preview
  // hosts render the placeholder, never push).
  it('is false for a zero-width (display:none) slot, true once it has width', async () => {
    const { adSlotHasWidth } = await import('../../lib/ads');
    expect(adSlotHasWidth(null)).toBe(false);
    expect(adSlotHasWidth(undefined)).toBe(false);
    expect(adSlotHasWidth({ getBoundingClientRect: () => ({ width: 0 }) })).toBe(false);
    expect(adSlotHasWidth({ getBoundingClientRect: () => ({ width: 300 }) })).toBe(true);
  });
});
