// Eduvelto — homepage Popular section + mobile overflow guards
// (23 Dec 2026 UX fix, worker6 audit P1/P2/P4).
//
// Source assertions (same pattern as HomePillars.test.tsx): the
// homepage pulls in router + lazy chunks, so this asserts on the
// page/CSS source; the rendered mobile sweep is the visual proof.
// Guards: (1) homepage Popular Tools = the tools hub's first eight
// popular slugs, same order; (2) the preparation tiles are labelled
// separately and their grid is NOT display:none on mobile (the bug
// that hid them on phones); (3) no dead tab-panel code remains and
// each visible section renders once; (4) the language name stays
// visible in the mobile top bar; (5) the Daily Quiz date is English
// on /en.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { POPULAR_TOOL_SLUGS } from '../../pages/ToolsHubPage';

const PAGE_SRC = readFileSync(resolve(__dirname, '../../pages/HomePage.tsx'), 'utf8');
const INDEX_CSS = readFileSync(resolve(__dirname, '../../index.css'), 'utf8');
const HOME_CSS = readFileSync(resolve(__dirname, '../home-redesign.css'), 'utf8');
const QUIZ_SRC = readFileSync(resolve(__dirname, '../DailyQuizWidget.tsx'), 'utf8');

describe('homepage popular section (23 Dec 2026)', () => {
  it('shows the same first eight popular tools as the tools hub, in order', () => {
    const tools = PAGE_SRC.match(/const USEFUL_TOOLS[^=]*= \[([\s\S]*?)\n\];/);
    expect(tools, 'USEFUL_TOOLS not found').not.toBeNull();
    const slugs = [...tools![1].matchAll(/slug: '([^']+)'/g)].map((m) => m[1]);
    expect(slugs).toEqual([...POPULAR_TOOL_SLUGS.slice(0, 8)]);
  });

  it('labels the job/admission tiles as preparation, not tools', () => {
    expect(PAGE_SRC).toContain("bn: 'জনপ্রিয় প্রস্তুতি', en: 'Popular Preparation'");
    expect(PAGE_SRC).toContain('ev-home-popular-prep-head');
    expect(PAGE_SRC).toContain('POPULAR_PREPARATION.map');
  });

  it('preparation grid renders on mobile (no display:none, no dead row class)', () => {
    expect(INDEX_CSS).not.toContain('.ev-home-popular-row');
    const gridRules = INDEX_CSS.match(/\.ev-home-popular-grid \{[^}]*\}/g) ?? [];
    expect(gridRules.length).toBeGreaterThan(0);
    for (const rule of gridRules) {
      expect(rule).not.toContain('display: none');
      expect(rule).toContain('minmax(0, 1fr)');
    }
    // Tiles are real tap targets.
    expect(INDEX_CSS).toMatch(/\.ev-home-popular-tile \{[^}]*min-height: 44px/);
  });

  it('popular tool cards use their own grid, not the games classes', () => {
    expect(PAGE_SRC).toContain('className="ev-home-popular-tools"');
    expect(HOME_CSS).toContain('.ev-home-popular-tools { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr))');
    expect(HOME_CSS).toContain('grid-template-columns: repeat(4, minmax(0, 1fr))');
  });

  it('no dead tab-panel code; each visible section renders once', () => {
    expect(PAGE_SRC).not.toContain('homePanels');
    expect(PAGE_SRC).not.toContain('activeTab');
    for (const marker of [
      '<HomeTabs tabs={HOME_TABS} />',
      '<CurrentAffairsSection />',
      '<DailyQuizWidget />',
      'className="ev-home-popular-tools"',
      'className="ev-home-store"',
      'className="ev-home-games"',
      'className="ev-home-why-grid"',
    ]) {
      expect(PAGE_SRC.split(marker).length - 1, marker).toBe(1);
    }
  });

  it('mobile overflow guards: wrapping section heads, 40px hero pills', () => {
    expect(HOME_CSS).toContain('.ev-rd-head { flex-wrap: wrap; }');
    expect(HOME_CSS).toContain('.ev-hero3-pill, .ev-hero3-popular-label { min-height: 40px; }');
    expect(PAGE_SRC).toContain("minWidth: 'min(260px, 100%)'");
  });

  it('language name stays visible in the mobile top bar', () => {
    expect(INDEX_CSS).not.toContain('.ev-topbar .ev-header-lang-btn > span');
    expect(INDEX_CSS).toContain('.ev-topbar .ev-header-lang-btn > svg:last-child');
  });

  it('/en hero carries one Bangla-version line; quiz date is English on /en', () => {
    expect(PAGE_SRC).toContain('বাংলাদেশের শিক্ষার্থীদের জন্য: বাংলা সংস্করণ →');
    expect(QUIZ_SRC).toContain("Today's date: ${dateEn}");
    expect(QUIZ_SRC).not.toContain("Today's date: ${dateBn}");
  });
});
