// Eduvelto — homepage pillar-cards tests (owner mockup 30 Nov 2026).
//
// The mockup replaces the old hub cards (Education Hub / Question
// Maker / Jobs / Opportunity / AI & Services) with "Explore Eduvelto"
// — the five pillars from master plan §2 — plus a new hero (headline
// + photo + search), a Popular Tools row of six, and a green strip.
//
// HomePage pulls in router + Firestore imports, so — exactly like
// AnnouncementTicker.test.tsx and HomeTabs.test.tsx — this asserts on
// the component + CSS source instead of rendering the whole page.
// The rendered Playwright probe is the proof the cards actually
// render and link. Asserts: five pillar cards in mockup order with
// the mockup copy, every destination live, the hero image + headline
// + chips, the six Popular Tools, the green strip, the 5-column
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
  it('has the five pillars in mockup order', () => {
    const ids = [...pillarsBlock().matchAll(/id: '([^']+)'/g)].map((m) => m[1]);
    expect(ids).toEqual([
      'language-academy',
      'world-dictionary',
      'job-preparation',
      'admission-preparation',
      'useful-tools',
    ]);
  });

  it('every pillar links to its live destination with the mockup copy', () => {
    const pillars = pillarsBlock();
    const expected: [string, string, string][] = [
      ['language-academy', '/english-course', 'Learn any language from beginner to expert.'],
      ['world-dictionary', '/dictionary', 'Find accurate meanings, examples and more.'],
      ['job-preparation', '/jobs', 'Prepare for your dream job with expert resources.'],
      ['admission-preparation', '/admissions', 'Get ready for university and higher studies.'],
      ['useful-tools', '/tools', 'Boost productivity with powerful online tools.'],
    ];
    for (const [id, to, descEn] of expected) {
      const entry = pillars.match(new RegExp(`id: '${id}',([\\s\\S]*?)\\n  \\},`));
      expect(entry, `${id} pillar entry not found`).not.toBeNull();
      expect(entry![1]).toContain(`to: '${to}'`);
      expect(entry![1]).toContain(descEn);
    }
    for (const field of ["to: '", "titleBn: '", "titleEn: '", "descBn: '", "descEn: '"]) {
      expect(pillars.match(new RegExp(field.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'))!.length).toBe(5);
    }
  });

  it('the old hub cards are gone', () => {
    expect(PAGE_SRC).not.toContain('const HUBS = [');
    expect(PAGE_SRC).not.toContain("id: 'ai-services'");
    expect(PAGE_SRC).not.toContain("id: 'question-maker'");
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

  it('Popular Tools are the mockup six with live destinations', () => {
    const tools = PAGE_SRC.match(/const POPULAR_TOOLS[^=]*= \[([\s\S]*?)\n\];/);
    expect(tools, 'POPULAR_TOOLS not found').not.toBeNull();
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

  it('desktop grid fits five cards in one row', () => {
    const desktop = CSS_SRC.match(/@media \(min-width: 769px\) \{([\s\S]*?)\n\}/g);
    expect(desktop, 'desktop media block not found').not.toBeNull();
    const hubsDesktop = desktop!.find((b) => b.includes('.ev-rd-hubs'));
    expect(hubsDesktop).toContain('grid-template-columns: repeat(5, 1fr)');
    expect(hubsDesktop).not.toContain('repeat(6, 1fr)');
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
    expect(CSS_SRC).toContain('.ev-rd-hub-green, .ev-rd-hub-blue, .ev-rd-hub-purple, .ev-rd-hub-amber, .ev-rd-hub-teal, .ev-rd-hub-rose { background: var(--card); border-color: var(--line); }');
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
