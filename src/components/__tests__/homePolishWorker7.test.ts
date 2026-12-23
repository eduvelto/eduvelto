// Eduvelto — Worker7 design/UX/perf polish guards (23 Dec 2026).
// Source assertions (same pattern as homePopularMobile.test.ts):
// touch targets, iOS-zoom-proof inputs, focus-ring contrast
// scoping, overflow-proof grids, reduced motion, no orange, and
// the homepage section order untouched (owner approval rule).
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const HOME_CSS = readFileSync(resolve(__dirname, '../home-redesign.css'), 'utf8');
const PAGE_SRC = readFileSync(resolve(__dirname, '../../pages/HomePage.tsx'), 'utf8');
const FOOTER_SRC = readFileSync(resolve(__dirname, '../Footer.tsx'), 'utf8');
const HEADER_SRC = readFileSync(resolve(__dirname, '../HeaderNav.tsx'), 'utf8');

describe('worker7 homepage/header/footer polish (23 Dec 2026)', () => {
  it('44px touch targets: hero pills, socials, mobile search, suggestions', () => {
    expect(HOME_CSS).toContain('.ev-hero3-pill, .ev-hero3-popular-label { min-height: 44px; }');
    expect(HOME_CSS).toContain('.ev-footer-socials a { width: 44px; height: 44px; }');
    expect(HOME_CSS).toContain('.ev-header-nav .ev-header-search button { width: 44px; height: 44px; }');
    expect(HOME_CSS).toContain('.ev-header-mobile-actions .ev-header-avatar { width: 44px; height: 44px; }');
    expect(HOME_CSS).toMatch(/\.ev-hero3-suggestions a \{[^}]*min-height: 44px/);
    expect(HOME_CSS).toContain('.ev-sheet-link { min-height: 48px; }');
  });

  it('16px phone inputs stop iOS focus zoom; search hints present', () => {
    expect(HOME_CSS).toContain('.ev-hero3-search input { font-size: 16px; }');
    expect(HOME_CSS).toContain('.ev-header-nav .ev-header-search input { font-size: 16px; }');
    expect(HOME_CSS).toContain('.ev-news-form input { font-size: 16px; }');
    expect(PAGE_SRC).toContain('enterKeyHint="search"');
    expect(HEADER_SRC).toContain('enterKeyHint="search"');
    expect(FOOTER_SRC).toContain('inputMode="email"');
  });

  it('focus rings: teal on white header, gold on dark bar/footer/nav', () => {
    expect(HOME_CSS).toContain('.ev-header-wrap .ev-header :focus-visible { outline-color: var(--teal-text); }');
    expect(HOME_CSS).toMatch(/\.ev-footer :focus-visible,\s*\.ev-bottom-nav :focus-visible \{ outline-color: #d9a441; \}/);
  });

  it('overflow-proof grids use minmax(0,1fr); dropdown fits viewport', () => {
    for (const cls of ['ev-rd-hubs', 'ev-home-why-grid', 'ev-home-courses', 'ev-rd-edu-grid']) {
      expect(HOME_CSS, cls).toContain(`.${cls} { grid-template-columns: repeat(2, minmax(0, 1fr)); }`);
    }
    expect(HOME_CSS).toContain('max-width: min(320px, calc(100vw - 24px))');
    expect(HOME_CSS).toContain('minmax(min(170px, 100%), 1fr)');
  });

  it('reduced motion + no hero backdrop blur; footer badge deprioritised', () => {
    expect(HOME_CSS).toMatch(/@media \(prefers-reduced-motion: reduce\) \{[^}]*\.ev-home-tab/);
    expect(HOME_CSS).toContain('.ev-hero3-float { backdrop-filter: none; }');
    expect(FOOTER_SRC).toContain('fetchPriority="low"');
  });

  it('brand only, no orange; homepage order unchanged', () => {
    expect(HOME_CSS).not.toMatch(/#f97316|#ea580c|#fb923c|orange\s*:/i);
    const order = ['<HomeTabs', '<CurrentAffairsSection', '<DailyQuizWidget', 'ev-home-popular-tools', 'ev-home-store', 'ev-home-games', 'ev-home-why-grid'];
    const idx = order.map((m) => PAGE_SRC.indexOf(m));
    expect(idx.every((i) => i >= 0)).toBe(true);
    expect([...idx].sort((a, b) => a - b)).toEqual(idx);
    // Suggestions/CTA use classes, not inline styles.
    expect(PAGE_SRC).toContain('className="ev-hero3-suggestions"');
    expect(PAGE_SRC).toContain('className="ev-hero3-ctas"');
  });
});
