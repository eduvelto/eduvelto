// Eduvelto — homepage pillar-cards tests (owner mockup 30 Nov 2026).
//
// The mockup replaces the old hub cards (Education Hub / Question
// Maker / Jobs / Opportunity / AI & Services) with "Explore Eduvelto"
// — the seven pillars of the verified per-page plan (30 Nov 2026) —
// plus a new hero (headline + photo + search), a Useful Tools row of
// six, and a green strip.
//
// HomePage pulls in router + Firestore imports, so — exactly like
// AnnouncementTicker.test.tsx and HomeTabs.test.tsx — this asserts on
// the component + CSS source instead of rendering the whole page.
// The rendered Playwright probe is the proof the cards actually
// render and link. Asserts: seven pillar cards in plan order with
// the plan copy, every destination live, the hero image + headline
// + chips, the six Useful Tools, the green strip, the 4-column
// desktop grid, and no competitor name anywhere.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const PAGE_SRC = readFileSync(resolve(__dirname, '../../pages/HomePage.tsx'), 'utf8');
const CSS_SRC = readFileSync(resolve(__dirname, '../home-redesign.css'), 'utf8');

function pillarsBlock(): string {
  const m = PAGE_SRC.match(/const PILLARS = \[([\s\S]*?)\n\];/);
  expect(m, 'PILLARS array not found in HomePage.tsx').not.toBeNull();
  return m![1];
}

describe('homepage pillar cards', () => {
  it('has the seven pillars in plan order', () => {
    const ids = [...pillarsBlock().matchAll(/id: '([^']+)'/g)].map((m) => m[1]);
    expect(ids).toEqual([
      'language-academy',
      'world-dictionary',
      'job-preparation',
      'admission-preparation',
      'useful-tools',
      'library',
      'question-maker',
    ]);
  });

  it('every pillar links to its live destination with the plan copy', () => {
    const pillars = pillarsBlock();
    const expected: [string, string, string][] = [
      ['language-academy', '/english-course', 'Learn English step by step — from basics to confidence.'],
      ['world-dictionary', '/dictionary', 'Find accurate meanings, examples and more.'],
      ['job-preparation', '/jobs', 'Prepare for your dream job with expert resources.'],
      ['admission-preparation', '/admissions', 'Get ready for university and higher studies.'],
      ['useful-tools', '/tools', 'Boost productivity with powerful online tools.'],
      ['library', '/library', 'NCTB books, lessons and exams — for every class.'],
      ['question-maker', '/question-paper-generator', 'Build chapter-wise question papers — in simple steps.'],
    ];
    for (const [id, to, descEn] of expected) {
      const entry = pillars.match(new RegExp(`id: '${id}',([\\s\\S]*?)\\n  \\},`));
      expect(entry, `${id} pillar entry not found`).not.toBeNull();
      expect(entry![1]).toContain(`to: '${to}'`);
      expect(entry![1]).toContain(descEn);
    }
    for (const field of ["to: '", "descBn: '", "descEn: '"]) {
      expect(pillars.match(new RegExp(field.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'))!.length).toBe(7);
    }
    // The tools pillar titles are live templates with the real tool
    // count, not quoted strings — so quoted titleBn/titleEn appear
    // 6 times each.
    expect(pillars.match(/titleBn: '/g)!.length).toBe(6);
    expect(pillars).toContain('titleBn: `${bnNum(TOOLS_COUNT)}টি দরকারি টুল`');
    expect(pillars.match(/titleEn: '/g)!.length).toBe(6);
    expect(pillars).toContain('titleEn: `${TOOLS_COUNT} Useful Tools`');
  });

  it('the old hub cards are gone', () => {
    expect(PAGE_SRC).not.toContain('const HUBS = [');
    expect(PAGE_SRC).not.toContain("id: 'ai-services'");
    // NOTE: a pillar card with id 'question-maker' is legitimate now
    // (the QPG pillar, 30 Nov 2026 plan) — only the old HUBS id
    // would be a regression, and that is covered above.
  });

  it('hero has the mockup headline, photo and chips', () => {
    expect(PAGE_SRC).toContain("en: 'Learn More.'");
    expect(PAGE_SRC).toContain("en: 'Achieve More.'");
    expect(PAGE_SRC).toContain("en: 'Explore More.'");
    expect(PAGE_SRC).toContain('src="/hero-learners.jpg"');
    expect(PAGE_SRC).toContain('ev-hero2-chip');
    for (const to of ['/english-course', '/dictionary', '/jobs', '/admissions', '/tools']) {
      expect(PAGE_SRC).toContain(`to="${to}" className="ev-hero2-chip"`);
    }
    expect(PAGE_SRC).toContain("en: 'Start Learning →'");
    expect(PAGE_SRC).toContain("en: 'Explore Tools'");
  });

  it('Useful Tools are the mockup six with live destinations', () => {
    const tools = PAGE_SRC.match(/const USEFUL_TOOLS[^=]*= \[([\s\S]*?)\n\];/);
    expect(tools, 'USEFUL_TOOLS not found').not.toBeNull();
    for (const slug of [
      'ssc-hsc-gpa-calculator',
      'word-counter',
      'percentage-converter',
      'age-calculator',
      'unit-converter',
    ]) {
      expect(tools![1]).toContain(`slug: '${slug}'`);
    }
    expect(tools![1]).toContain("to: '/life/pdf-tools'");
    expect(tools![1]).toContain("en: 'GPA Calculator'");
    expect(tools![1]).toContain("en: 'PDF Tools'");
  });

  it('green strip carries the mockup lines', () => {
    expect(PAGE_SRC).toContain("en: 'Learn at your pace'");
    expect(PAGE_SRC).toContain("en: 'Useful tools'");
    expect(PAGE_SRC).toContain("en: 'Built for everyone'");
    expect(PAGE_SRC).toContain('className="ev-home-strip"');
  });

  it('no competitor name anywhere in the pillars', () => {
    const pillars = pillarsBlock();
    for (const banned of ['Eproshnobank', 'Proshnobanai', 'proshnobanai']) {
      expect(pillars).not.toContain(banned);
    }
    expect(PAGE_SRC).not.toMatch(/Eproshnobank|Proshnobanai/);
  });

  it('desktop grid fits seven cards in four columns', () => {
    const desktop = CSS_SRC.match(/@media \(min-width: 769px\) \{([\s\S]*?)\n\}/g);
    expect(desktop, 'desktop media block not found').not.toBeNull();
    const hubsDesktop = desktop!.find((b) => b.includes('.ev-rd-hubs'));
    expect(hubsDesktop).toContain('grid-template-columns: repeat(4, 1fr)');
    expect(hubsDesktop).not.toContain('repeat(5, 1fr)');
  });

  it('cards are compact and can shrink — the row cannot overflow', () => {
    const hub = CSS_SRC.match(/\.ev-rd-hub \{([^}]*)\}/);
    expect(hub, '.ev-rd-hub rule not found').not.toBeNull();
    expect(hub![1]).toContain('min-width: 0');
    expect(hub![1]).toContain('padding: 12px');
  });

  it('hero, pillar icon circles and strip styles exist', () => {
    expect(CSS_SRC).toContain('.ev-hero2 {');
    expect(CSS_SRC).toContain('.ev-hero2-chip');
    // Brand colours (30 Nov 2026, owner = official direction): all pillar
    // icons share one deep-green circle — no per-pillar colours.
    expect(CSS_SRC).toContain('.ev-rd-hub-green .ev-rd-hub-icon,');
    expect(CSS_SRC).toContain('.ev-rd-hub-library .ev-rd-hub-icon,');
    expect(CSS_SRC).toContain('.ev-rd-hub-qpg .ev-rd-hub-icon { background: #0a3d2c; }');
    expect(CSS_SRC).toContain('background: #0a3d2c;');
    expect(CSS_SRC).not.toContain('#2e7d32');
    expect(CSS_SRC).not.toContain('#1565c0');
    expect(CSS_SRC).not.toContain('#7b1fa2');
    expect(CSS_SRC).toContain('.ev-home-strip {');
    expect(CSS_SRC).toContain('.ev-rd-center-head {');
  });

  it('no pastel card tints — hub cards are white on warm cream', () => {
    // Brand colours (30 Nov 2026, owner): Deep Green + Elegant Gold +
    // Warm Cream only. No pink/purple/blue/orange pastel card backgrounds.
    for (const pastel of ['#e8f5e9', '#e3f2fd', '#f3e5f5', '#fff3e0', '#e0f2f1', '#fce4ec']) {
      expect(CSS_SRC).not.toContain(pastel);
    }
    expect(CSS_SRC).toContain('.ev-rd-hub-green, .ev-rd-hub-blue, .ev-rd-hub-purple, .ev-rd-hub-amber, .ev-rd-hub-teal, .ev-rd-hub-rose, .ev-rd-hub-library, .ev-rd-hub-qpg { background: var(--card); border-color: var(--line); }');
  });

  it('dark-green strip links are readable — white text, gold icons', () => {
    // 30 Nov 2026, owner screenshot: the strip background is dark green
    // but its links kept index.css's dark heading colour — invisible.
    expect(CSS_SRC).toContain('.ev-home-strip .ev-home-strip-link { color: #fff; }');
    expect(CSS_SRC).toContain('.ev-home-strip .ev-home-strip-link svg { color: #d9a441; }');
  });

  it('section cards (Job / Admission / Academic) are white, not pastel', () => {
    // Same screenshot, same brand rule as the pillars: the three big
    // section cards were light green / blue / purple with coloured
    // buttons. White cards, deep-green icons and buttons.
    expect(CSS_SRC).toContain('.ev-home-sections .ev-home-card-job,');
    expect(CSS_SRC).toContain('.ev-home-sections .ev-home-card-academic,');
    expect(CSS_SRC).toContain('{ background: var(--card); border-color: var(--line); }');
    expect(CSS_SRC).toContain('.ev-home-sections .ev-home-card-job .ev-home-card-cta,');
    expect(CSS_SRC).toContain('background: #0a3d2c; border-color: #0a3d2c;');
  });
});
