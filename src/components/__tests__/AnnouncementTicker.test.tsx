// Eduvelto — AnnouncementTicker tests (owner 25 Nov 2026 10:03:
// the ticker REPLACES the ayah bar on the homepage, directly below
// the hero (moved 30 Nov 2026 21:43 — it used to sit below the nav,
// above the hero); owner 25 Nov 18:01: ALL real features in the
// banner, and the ayat in Arabic ONLY; mockup 4 (30 Nov 21:46):
// dark-green Spotlight strip with badges + Explore button).
//
// renderToString runs in plain node (no jsdom — the repo has none),
// so window/document are faked per scenario, exactly like
// LanguageContext.test.tsx. Asserts: the exact Arabic-only ayat,
// ALL our real features + our offers, the links, the 4-copy seamless
// track, and the respectful-display CSS (slow marquee, reduced
// motion stops it).
import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  ANNOUNCEMENT_TICKER_ITEMS,
  TICKER_AYAT_AR,
  TICKER_TRACK_COPIES,
  type AnnouncementTickerItem,
} from '../AnnouncementTicker';

vi.mock('../../lib/auth', () => ({
  useAuth: () => ({ user: null, profile: null, saveProfile: vi.fn(() => Promise.resolve()) }),
}));

const CSS_SRC = readFileSync(resolve(__dirname, '../../index.css'), 'utf8');

// Removed 25 Nov 18:01 (Arabic-only ayat rule) — these strings must
// appear NOWHERE in the rendered ticker, in either language.
const REMOVED_AYAT_BN = 'পড়ো তোমার রবের নামে, যিনি সৃষ্টি করেছেন।';
const REMOVED_AYAT_EN = 'Read in the name of your Lord who created.';
const REMOVED_ATTR_BN = 'সূরা আলাক, আয়াত ১।';
const REMOVED_ATTR_EN = 'Surah Al-Alaq, Ayah 1.';
const REMOVED_AYAT_STRINGS = [REMOVED_AYAT_BN, REMOVED_AYAT_EN, REMOVED_ATTR_BN, REMOVED_ATTR_EN];

function setupWindow(stored: string | null) {
  const store: Record<string, string> = {};
  store['eduvelto-language'] = stored ?? 'bn';
  (globalThis as unknown as { window: unknown }).window = {
    location: { search: '', href: 'https://eduvelto.com/' },
    localStorage: {
      getItem: (k: string) => store[k] ?? null,
      setItem: (k: string, v: string) => {
        store[k] = v;
      },
    },
    history: { replaceState: () => undefined },
  };
  (globalThis as unknown as { document: unknown }).document = {
    documentElement: { lang: '' },
  };
}

async function renderTicker(stored: string | null): Promise<string> {
  setupWindow(stored);
  vi.resetModules();
  const { LanguageProvider } = await import('../../i18n/LanguageContext');
  const { default: AnnouncementTicker } = await import('../AnnouncementTicker');
  return renderToString(
    React.createElement(LanguageProvider, null, React.createElement(AnnouncementTicker)),
  );
}

function featureItems(): Extract<AnnouncementTickerItem, { kind: 'feature' }>[] {
  return ANNOUNCEMENT_TICKER_ITEMS.filter(
    (i): i is Extract<AnnouncementTickerItem, { kind: 'feature' }> => i.kind === 'feature',
  );
}

/** renderToString escapes & as &amp; — several tool titles contain
 *  & ("Mortgage & Home Loan Calculator", "Calorie & TDEE ..."),
 *  so compare against the escaped form. */
function esc(s: string): string {
  return s.replace(/&/g, '&amp;');
}

describe('AnnouncementTicker content (owner 25 Nov 10:03 + 18:01)', () => {
  it('shows the Al-Alaq ayah 1 in Arabic ONLY — no translation, no attribution', async () => {
    const html = await renderTicker('bn');
    expect(html).toContain(TICKER_AYAT_AR);
    // The Arabic runs in its own rtl span — never reshaped by the LTR flow.
    expect(html).toContain('lang="ar"');
    expect(html).toContain('dir="rtl"');
    // One ayat item per track copy, and its ONLY span is the Arabic one.
    expect(html.match(/ev-ticker-item-ayat/g)?.length).toBe(TICKER_TRACK_COPIES);
    expect(html).not.toContain('ev-ticker-ayat-text');
    expect(html).not.toContain('ev-ticker-ayat-attr');
    // No Bangla/English translation or attribution anywhere in the ticker.
    for (const removed of REMOVED_AYAT_STRINGS) {
      expect(html).not.toContain(removed);
    }
  });

  it('is Arabic-only in English mode too', async () => {
    const html = await renderTicker('en');
    expect(html).toContain(TICKER_AYAT_AR);
    for (const removed of REMOVED_AYAT_STRINGS) {
      expect(html).not.toContain(removed);
    }
  });

  it('rotates OUR offers only, linked to our pages', async () => {
    const html = await renderTicker('bn');
    expect(html).toContain('প্রশ্নপত্রের মূল্য — প্রতি পেপার ৳৪৯ থেকে');
    expect(html).not.toContain('৭০% ছাড়');
    expect(html).toContain('মাসে ৩টা ফ্রি প্রশ্নপত্র');
    expect(html).toContain('OMR চেক সম্পূর্ণ ফ্রি');
    // Rendered hrefs carry the language prefix (20 Dec 2026
    // language-less-link fix); the item data stays bare.
    expect(html).toContain('href="/bn/pricing"');
    expect(html).toContain('href="/bn/question-maker"');
    expect(html).toContain('href="/bn/omr-evaluator"');
    // English mode: the same offer, still with no competitor named.
    const htmlEn = await renderTicker('en');
    expect(htmlEn).toContain('Question paper pricing — from BDT 49 per paper');
    expect(htmlEn).not.toContain('70% off');
  });

  it('rotates ALL our real features, each linked to its page', async () => {
    const features = featureItems();
    // 12 core features + 312 live tools (owner 27 Nov 2026: every
    // feature in the banner, one by one; Lab Test Checker joined at
    // the 27 Nov deploy — owner lifted the MBBS-review gate 12:13;
    // 30 A-tools landed 27 Nov 2026; PDF to Word joined 27 Nov 2026;
    // Math 25 + Text 24 + Converters 21 + Finance/Health 15 + Main 10 batches landed 27 Nov 2026; 28 Nov 2026: the 2 owner-approved
    // duplicate tools (pdf-page-extractor, jpg-to-pdf) were removed, 267 -> 265; 28 Nov 2026 global batch: 6 browser + 4 AI tools, 265 -> 275; extra-tools batch: 7 tools, 275 -> 282; six-tools batch: 6 tools, 282 -> 288, 2 Dec 2026; tools batch 24: 24 tools, 288 -> 312, 2 Dec 2026)
    // = 12 core features + every live tool in TOOLS_META, minus
    // the 13 risky tools delinked 20 Dec 2026 (owner decision,
    // AdSense Step 1 section M — src/lib/riskyTools.ts).
    const { TOOLS_META: tickerToolsMeta } = await import('../../lib/toolsMeta');
    const { RISKY_TOOL_SLUGS } = await import('../../lib/riskyTools');
    expect(features.length).toBe(12 + tickerToolsMeta.length - RISKY_TOOL_SLUGS.length);
    // The 12 core features (first 12, in rotation order).
    const core = features.slice(0, 12);
    expect(core.map((f) => f.id)).toEqual([
      'library',
      'generator',
      'jobs',
      'admissions',
      'daily-quiz',
      'book-search',
      'exams',
      'ai-chat',
      'custom-paper',
      'opportunities',
      'life-services',
      'progress',
    ]);
    const html = await renderTicker('bn');
    for (const f of features) {
      expect(html).toContain(esc(f.bn));
      expect(html).toContain(`href="${f.href === '/#daily-quiz' ? '/bn#daily-quiz' : `/bn${f.href}`}"`);
    }
    // English mode: the same features in English.
    const htmlEn = await renderTicker('en');
    for (const f of features) {
      expect(htmlEn).toContain(esc(f.en));
    }
    // The library item names the free library with no counts
    // (owner no-numbers rule, 1 Dec 2026).
    expect(html).toContain('ফ্রি লাইব্রেরি — বিনামূল্যে পড়ুন');
    expect(htmlEn).toContain('Free library — read free');
    expect(html).not.toContain('১৭০টি বই');
    expect(htmlEn).not.toContain('170 books');
  });

  it('rotates all live tools, one item each — except the 13 risky tools delinked 20 Dec 2026', async () => {
    const { TICKER_TOOL_ITEMS } = await import('../AnnouncementTicker');
    // Every tool item links to its real /tools/<slug> page.
    const { TOOLS_META } = await import('../../lib/toolsMeta');
    const { RISKY_TOOL_SLUGS } = await import('../../lib/riskyTools');
    const liveSlugs = TOOLS_META.map((t) => t.slug).filter(
      (s) => !RISKY_TOOL_SLUGS.includes(s),
    );
    expect(TICKER_TOOL_ITEMS.length).toBe(liveSlugs.length);
    expect(TICKER_TOOL_ITEMS.map((t) => t.href)).toEqual(
      liveSlugs.map((s) => `/tools/${s}`),
    );
    expect(TICKER_TOOL_ITEMS.map((t) => t.id)).toEqual(
      liveSlugs.map((s) => `tool-${s}`),
    );
    // The Lab Test Checker joined the banner at the 27 Nov deploy,
    // but the owner decision of 20 Dec 2026 unpublishes it (with
    // medicine-dosage + blood-alcohol) and delinks all 13 risky
    // tools from the home ticker — none may appear.
    const html = await renderTicker('bn');
    for (const slug of RISKY_TOOL_SLUGS) {
      expect(html, slug).not.toContain(`/tools/${slug}`);
    }
    expect(html).not.toContain('ল্যাব টেস্ট রেজাল্ট চেকার');
    // Spot-check tool items render in both languages.
    expect(html).toContain('পিডিএফ মার্জার');
    expect(html).toContain('href="/bn/tools/pdf-merger"');
    expect(html).toContain('যাকাত ক্যালকুলেটর');
    expect(html).toContain('href="/bn/tools/zakat-calculator"');
    const htmlEn = await renderTicker('en');
    expect(htmlEn).toContain('PDF Merger');
    expect(htmlEn).toContain('Zakat Calculator');
  });

  it('never shows their stats, their brand, or any WhatsApp number', async () => {
    const html = await renderTicker('bn');
    for (const banned of [
      '১২,০০০',
      '12,000',
      '৫ লক্ষ',
      '500,000',
      'Proshnobanai',
      'proshnobanai',
      'Eproshnobank',
      'eproshnobank',
      '8801538264070',
      '8801754267001',
      '8801518926854',
      'wa.me',
    ]) {
      expect(html).not.toContain(banned);
    }
    // The data module itself carries no banned content either.
    expect(JSON.stringify(ANNOUNCEMENT_TICKER_ITEMS)).not.toMatch(
      /১২,০০০|12,000|৫ লক্ষ|Proshnobanai|Eproshnobank|wa\.me|8801/,
    );
  });

  it('renders 4 identical track copies for a seamless loop (only the first is exposed)', async () => {
    expect(TICKER_TRACK_COPIES).toBe(4);
    const html = await renderTicker('bn');
    expect(html.match(/ev-ticker-copy/g)?.length).toBe(4);
    expect(html.match(/aria-hidden="true"/g)?.length).toBeGreaterThanOrEqual(3);
  });
});

describe('AnnouncementTicker mockup-4 design (owner 30 Nov 21:46)', () => {
  it('renders the fixed gold Spotlight label and the Explore button to /tools', async () => {
    const html = await renderTicker('bn');
    expect(html).toContain('Eduvelto Spotlight');
    expect(html).toContain('ev-ticker-label');
    expect(html).toContain('Explore Eduvelto →');
    expect(html).toContain('href="/bn/tools"');
    expect(html).toContain('ev-ticker-explore');
    expect(html).toContain('ev-ticker-viewport');
  });

  it('badges offers NEW, tools TOOLS, Jobs green — and the ayat carries no badge', async () => {
    const html = await renderTicker('bn');
    // Offers (pricing, free papers, OMR) carry the gold NEW pill.
    expect(html).toContain('ev-ticker-badge-new');
    expect(html).toContain('>NEW<');
    // The 312 tools carry the blue TOOLS pill.
    expect(html).toContain('ev-ticker-badge-tools');
    expect(html).toContain('>TOOLS<');
    // The Jobs feature carries the green Jobs pill.
    expect(html).toContain('ev-ticker-badge-jobs');
    expect(html).toContain('Jobs');
    // The ayat item has NO badge — Arabic only, per the standing rule.
    const ayatSpans = html.match(/ev-ticker-item-ayat[^]*?ev-ticker-ayat-ar/g) ?? [];
    expect(ayatSpans.length).toBe(TICKER_TRACK_COPIES);
    for (const span of ayatSpans) {
      expect(span).not.toContain('ev-ticker-badge');
    }
    // Every item is followed by a chevron and a vertical divider.
    expect(html).toContain('ev-ticker-chevron');
    expect(html).toContain('›');
    expect(html).toContain('ev-ticker-sep');
    expect(html).not.toContain('•');
  });

  it('is dark green and a bit smaller than the old ticker (owner 21:43 + mockup 4)', () => {
    expect(CSS_SRC).toContain('--ev-ticker-bg: #0a3d2c');
    expect(CSS_SRC).not.toContain('--ev-ticker-bg: #0a1f44');
    // Smaller band: padding 5px/6px (was 8px/9px), item font
    // 12px/13px (was 15px/16px), ayat 15px/17px (was 19px/21px).
    expect(CSS_SRC).toContain('.ev-announcement-ticker { padding: 6px 12px; }');
    expect(CSS_SRC).toContain('.ev-ticker-item { font-size: 13px; }');
    expect(CSS_SRC).toContain('.ev-ticker-ayat-ar { font-size: 17px; }');
    expect(CSS_SRC).not.toContain('.ev-ticker-item { font-size: 16px; }');
    expect(CSS_SRC).not.toContain('.ev-ticker-ayat-ar { font-size: 21px; }');
  });
});

describe('AnnouncementTicker respectful display (CSS)', () => {
  it('scrolls SLOW (840s loop — owner slowed it 480s -> 840s on 11 Dec 2026, ~42px/s calm pace), pauses on hover, and stops under reduced motion', () => {
    expect(CSS_SRC).toContain('ev-ticker-scroll 840s linear infinite');
    expect(CSS_SRC).toContain('.ev-announcement-ticker:hover .ev-ticker-track');
    expect(CSS_SRC).toContain('animation-play-state: paused');
    expect(CSS_SRC).toContain('translateX(-25%)');
    // Reduced motion: no animation, single static copy.
    const reduced = CSS_SRC.split('prefers-reduced-motion: reduce').slice(1).join('');
    expect(reduced).toContain('.ev-ticker-track');
    expect(reduced).toContain('animation: none');
  });

  it('never distorts the Arabic: no skew/scale/rotate on ticker text', () => {
    // Slice ONLY the ticker block (the file continues with the landing
    // page CSS, whose paper mockup legitimately rotates its Latin
    // watermark — no Arabic lives there).
    const tickerCss = CSS_SRC.slice(
      CSS_SRC.indexOf('.ev-announcement-ticker'),
      CSS_SRC.indexOf('/* Question Maker landing page'),
    );
    expect(tickerCss).not.toMatch(/skew|scale\(|rotate\(/);
  });
});
