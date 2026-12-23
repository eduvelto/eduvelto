// Eduvelto — homepage pillar-cards tests (owner mockups 2 + 3, 30 Nov 2026).
//
// The mockups replace the old hub cards (Education Hub / Question
// Maker / Jobs / Opportunity / AI & Services) with "Explore Eduvelto"
// — the seven pillars of the verified per-page plan (30 Nov 2026)
// plus the Verified Answers pillar (Day 4, 1 Dec 2026) —
// plus a new photo hero (headline + search + popular pills), a
// 3-card row (Popular Tools / Latest Updates / promo), a Featured
// Courses row (English Level 1 real; L2–L5 coming soon), a Useful
// Tools row of six, and a green strip. Mockup 3's own pastel tints
// (pale green / pale blue / pale yellow) are the approved design
// for the pillar row and course cards only — the no-pastel brand
// rule still governs the section cards and everything else.
//
// HomePage pulls in router + Firestore imports, so — exactly like
// AnnouncementTicker.test.tsx and HomeTabs.test.tsx — this asserts on
// the component + CSS source instead of rendering the whole page.
// The rendered Playwright probe is the proof the cards actually
// render and link. Asserts: eight pillar cards in plan order with
// the plan copy, every destination live, the hero image + headline
// + pills, the trio + courses rows, the six Useful Tools, the green
// strip, the 8-column desktop grid, and no competitor name anywhere.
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
  it('has the eight pillars in plan order', () => {
    const ids = [...pillarsBlock().matchAll(/id: '([^']+)'/g)].map((m) => m[1]);
    expect(ids).toEqual([
      'language-academy',
      'world-dictionary',
      'job-preparation',
      'admission-preparation',
      'useful-tools',
      'library',
      'question-maker',
      'answers',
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
      ['library', '/library', 'Question banks, lessons and exams — Class 8, 9–10, HSC, Madrasa and Technical.'],
      ['question-maker', '/question-paper-generator', 'Build chapter-wise question papers — in simple steps.'],
      ['answers', '/answers', 'Answers to hard questions — with source links.'],
    ];
    for (const [id, to, descEn] of expected) {
      const entry = pillars.match(new RegExp(`id: '${id}',([\\s\\S]*?)\\n  \\},`));
      expect(entry, `${id} pillar entry not found`).not.toBeNull();
      expect(entry![1]).toContain(`to: '${to}'`);
      expect(entry![1]).toContain(descEn);
    }
    for (const field of ["to: '", "descBn: '", "descEn: '"]) {
      expect(pillars.match(new RegExp(field.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'))!.length).toBe(8);
    }
    // The tools pillar title is a plain backtick string with no
    // live tool-count template (owner no-numbers rule, 1 Dec 2026)
    // — so quoted titleBn/titleEn still appear 7 times each.
    expect(pillars.match(/titleBn: '/g)!.length).toBe(7);
    expect(pillars).toContain("titleBn: `দরকারি টুল`");
    expect(pillars.match(/titleEn: '/g)!.length).toBe(7);
    expect(pillars).toContain('titleEn: `Useful Tools`');
  });

  it('the old hub cards are gone', () => {
    expect(PAGE_SRC).not.toContain('const HUBS = [');
    expect(PAGE_SRC).not.toContain("id: 'ai-services'");
    // NOTE: a pillar card with id 'question-maker' is legitimate now
    // (the QPG pillar, 30 Nov 2026 plan) — only the old HUBS id
    // would be a regression, and that is covered above.
  });

  it('hero has the mockup headline, photo, search and popular pills', () => {
    // Owner headline (30 Nov 2026): "Learn Without Limits, Grow
    // Beyond Horizons." — same line on bn and en.
    expect(PAGE_SRC).toContain("en: 'Learn Without Limits,'");
    expect(PAGE_SRC).toContain("en: 'Grow Beyond Horizons.'");
    expect(PAGE_SRC).not.toContain("en: 'Learn More.'");
    expect(PAGE_SRC).not.toContain("en: 'Achieve More.'");
    expect(PAGE_SRC).not.toContain("en: 'Explore More.'");
    // Mockup 2/3 hero (21:36): full-bleed campus photo, two-colour
    // headline, subtitle, real search, popular pills, floating
    // glass icons. Mockup 1's hero (hero-learners.jpg, 5 chips,
    // Start Learning / Explore Tools CTAs) is retired.
    expect(PAGE_SRC).toContain('src="/hero-campus.jpg"');
    expect(PAGE_SRC).toContain('className="ev-hero3"');
    expect(PAGE_SRC).toContain('className="ev-hero3-search"');
    expect(PAGE_SRC).toContain('className="ev-hero3-popular"');
    expect(PAGE_SRC).toContain('className="ev-hero3-floats"');
    expect(PAGE_SRC).toContain('BuildingIcon');
    expect(PAGE_SRC).toContain('ChipIcon');
    expect(PAGE_SRC).not.toContain('src="/hero-learners.jpg"');
    expect(PAGE_SRC).not.toContain('ev-hero2-chip');
    expect(PAGE_SRC).not.toContain("en: 'Start Learning →'");
    expect(PAGE_SRC).not.toContain("en: 'Explore Tools'");
    // Popular pills — five, each to a real destination (updated
    // 13 Dec 2026, SEO Phase 4: pills are now গণিত/ইংরেজি/
    // ডিকশনারি/চাকরি/ভর্তি; the বিজ্ঞান + health pills are gone).
    const hero = PAGE_SRC.match(/const POPULAR_HERO[^=]*= \[([\s\S]*?)\n\];/);
    expect(hero, 'POPULAR_HERO not found').not.toBeNull();
    for (const to of ['/search?q=গণিত', '/english-course', '/dictionary', '/jobs', '/admissions']) {
      expect(hero![1]).toContain(`to: '${to}'`);
    }
  });

  it('scroll banner sits below the hero, stats section stays deleted', () => {
    // Owner 21:43: ticker directly below the hero (it used to sit
    // directly below the nav). Owner 21:08: the "সংখ্যায় Eduvelto"
    // Real Statistics section is deleted.
    expect(PAGE_SRC.indexOf('className="ev-hero3"')).toBeGreaterThan(-1);
    expect(PAGE_SRC.indexOf('className="ev-hero3"')).toBeLessThan(PAGE_SRC.indexOf('<AnnouncementTicker />'));
    // The Bangla name survives only in the file-header comment that
    // records the deletion — no rendered section carries it.
    expect(PAGE_SRC).not.toContain('ev-home-real-stats');
    expect(PAGE_SRC).not.toContain('ev-real-stats');
  });

  it('3-card row + featured courses follow the pillar row, QPG after courses', () => {
    // Owner mockup 3 (30 Nov 2026): Hero → pillars → trio →
    // courses → Question Maker Featured. The trio's tools are the
    // mockup's five real tools; the course card is a single card
    // for Eduvelto Speak — THE English course (Batch 6, 3 Dec 2026:
    // 25 units, 75 lessons — the Academy level cards are gone, no
    // coming-soon chip anywhere on the homepage).
    const trio = PAGE_SRC.match(/const TRIO_TOOLS[^=]*= \[([\s\S]*?)\n\];/);
    expect(trio, 'TRIO_TOOLS not found').not.toBeNull();
    for (const slug of [
      'scientific-calculator',
      'translate',
      'unit-converter',
      'time-duration-calculator',
      'bangla-date-converter',
    ]) {
      expect(trio![1]).toContain(`slug: '${slug}'`);
    }
    expect(PAGE_SRC).toContain('className="ev-home-trio"');
    expect(PAGE_SRC).toContain('className="ev-home-courses"');
    expect(PAGE_SRC).not.toContain('COURSE_LEVELS');
    expect(PAGE_SRC).toContain("to=\"/english-course\" className=\"ev-home-course ev-home-course-green\"");
    expect(PAGE_SRC).toContain("bn: 'ইংরেজি কোর্স — Eduvelto Speak'");
    expect(PAGE_SRC).toContain("bn: `২৫টি ইউনিট · ৭৫টি ছোট পাঠ · পরীক্ষা সহ`");
    expect(PAGE_SRC).not.toContain('শীঘ্রই আসছে');
    const order = [
      PAGE_SRC.indexOf('className="ev-rd-hubs"'),
      PAGE_SRC.indexOf('className="ev-home-trio"'),
      PAGE_SRC.indexOf('className="ev-home-courses"'),
      PAGE_SRC.indexOf('className="ev-home-qpg"'),
    ];
    expect(order.every((i) => i > -1)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(CSS_SRC).toContain('.ev-home-trio {');
    expect(CSS_SRC).toContain('.ev-home-trio-tools {');
    expect(CSS_SRC).toContain('.ev-home-courses {');
  });

  it('store and popular tools sit above news (SEO Phase 4, 13 Dec 2026)', () => {
    // Owner brief: tools and store above news. Order below the
    // pillar row: Digital Store → trio (Popular Tools) → Education
    // News → Dictionary & News card → Games → Featured Courses.
    const order = [
      PAGE_SRC.indexOf("en: 'Digital Store' })"),
      PAGE_SRC.indexOf('className="ev-home-trio"'),
      PAGE_SRC.indexOf("en: 'Education News' })"),
      PAGE_SRC.indexOf("en: 'Dictionary and News' })"),
      PAGE_SRC.indexOf("en: 'Eduvelto Games' })"),
      PAGE_SRC.indexOf('className="ev-home-courses"'),
    ];
    expect(order.every((i) => i > -1)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  it('Popular Tools match the tools hub popular-first eight (23 Dec 2026)', () => {
    const tools = PAGE_SRC.match(/const USEFUL_TOOLS[^=]*= \[([\s\S]*?)\n\];/);
    expect(tools, 'USEFUL_TOOLS not found').not.toBeNull();
    const slugs = [...tools![1].matchAll(/slug: '([^']+)'/g)].map((m) => m[1]);
    expect(slugs).toEqual([
      'pdf-merger',
      'pdf-compressor',
      'pdf-splitter',
      'image-compressor',
      'certificate-maker',
      'age-calculator',
      'bmi-calculator',
      'word-counter',
    ]);
    // English display names on both languages (display-name rule).
    expect(tools![1]).toContain("name: 'PDF Compressor'");
    expect(tools![1]).toContain("name: 'Image Compressor'");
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

  it('desktop grid fits eight cards in one row', () => {
    // 5 Dec 2026 redesign (owner-verified Gemini audit): the 8-column
    // row only fits real desktops (≥1200px) — at 769–1199px the cards
    // squeezed to ~87px and the page overflowed (verified live at
    // 800px). Tablets / small laptops get 4 columns; phones get 2.
    const wide = CSS_SRC.match(/@media \(min-width: 1200px\) \{([\s\S]*?)\n\}/g);
    expect(wide, 'wide media block not found').not.toBeNull();
    const hubsWide = wide!.find((b) => b.includes('.ev-rd-hubs'));
    expect(hubsWide).toContain('grid-template-columns: repeat(8, 1fr)');
  });

  it('mid-width gets four columns, mobile two — equal heights', () => {
    const desktop = CSS_SRC.match(/@media \(min-width: 769px\) \{([\s\S]*?)\n\}/g);
    expect(desktop, 'desktop media block not found').not.toBeNull();
    const hubsDesktop = desktop!.find((b) => b.includes('.ev-rd-hubs'));
    expect(hubsDesktop).toContain('grid-template-columns: repeat(4, 1fr)');
    expect(hubsDesktop).not.toContain('repeat(8, 1fr)');
    // Base (mobile) rule: 2 columns, stretch so every card in a
    // row is as tall as the tallest.
    expect(CSS_SRC).toContain('.ev-rd-hubs { display: grid; grid-template-columns: 1fr 1fr;');
    expect(CSS_SRC).toContain('align-items: stretch;');
  });

  it('pillar titles are bilingual — Bangla on /bn, English on /en', () => {
    // 5 Dec 2026 redesign (owner-verified Gemini audit): the titles
    // were hardcoded English (<h3>{p.titleEn}</h3>) so /bn showed
    // "Language Academy" etc. Now the locale helper picks titleBn.
    expect(PAGE_SRC).toContain('<h2>{t({ bn: p.titleBn, en: p.titleEn })}</h2>');
    expect(PAGE_SRC).not.toContain('<h3>{p.titleEn}</h3>');
    const pillars = pillarsBlock();
    for (const titleBn of ['ভাষা একাডেমি', 'ওয়ার্ল্ড ডিকশনারি', 'প্রশ্নপত্র তৈরি', 'প্রশ্নোত্তর']) {
      expect(pillars).toContain(titleBn);
    }
  });

  it('homepage shows only the 4 brain games, full list stays on /games', () => {
    // 5 Dec 2026 redesign (owner-verified Gemini audit): all 17
    // games on the homepage buried the study focus. The section
    // now filters by the allow-list; /games keeps everything.
    // 16 Dec 2026 PageSpeed: the 4 games come from generated
    // HOME_GAMES (homeSlim drift test pins the allow-list).
    expect(PAGE_SRC).toContain('{HOME_GAMES.map((g) => (');
    expect(PAGE_SRC).toContain("bn: 'সব গেম →'");
  });

  it('cards are compact and can shrink — the row cannot overflow', () => {
    const hub = CSS_SRC.match(/\.ev-rd-hub \{([^}]*)\}/);
    expect(hub, '.ev-rd-hub rule not found').not.toBeNull();
    expect(hub![1]).toContain('min-width: 0');
    expect(hub![1]).toContain('padding: 12px');
  });

  it('hero, pillar icons and strip styles exist', () => {
    expect(CSS_SRC).toContain('.ev-hero3 {');
    expect(CSS_SRC).toContain('.ev-hero3-title-green {');
    expect(CSS_SRC).toContain('.ev-hero3-title-blue {');
    expect(CSS_SRC).toContain('.ev-hero3-float {');
    // Mockup 3 (30 Nov 2026): plain dark-green icons on the pastel
    // cards — no icon circles, no per-pillar circle colours.
    expect(CSS_SRC).toContain('.ev-rd-hub-icon {');
    expect(CSS_SRC).not.toContain('.ev-rd-hub-green .ev-rd-hub-icon,');
    expect(CSS_SRC).not.toContain('.ev-rd-hub-library .ev-rd-hub-icon,');
    expect(CSS_SRC).not.toContain('.ev-rd-hub-qpg .ev-rd-hub-icon { background: #0a3d2c; }');
    expect(CSS_SRC).toContain('background: #0a3d2c;');
    expect(CSS_SRC).not.toContain('#2e7d32');
    expect(CSS_SRC).not.toContain('#1565c0');
    expect(CSS_SRC).not.toContain('#7b1fa2');
    expect(CSS_SRC).toContain('.ev-home-strip {');
    expect(CSS_SRC).toContain('.ev-rd-center-head {');
  });

  it('mockup-3 pastel tints are the pillar row + course cards only', () => {
    // Owner mockup 3 (30 Nov 2026): the pillar row and the course
    // cards carry the mockup's own pastel tints (pale green / pale
    // blue / pale yellow, rotating). The no-pastel brand rule still
    // governs the section cards — see the test below.
    expect(CSS_SRC).toContain('.ev-rd-hub-green { background: #e6f4ea;');
    expect(CSS_SRC).toContain('.ev-rd-hub-blue { background: #e8eefc;');
    expect(CSS_SRC).toContain('.ev-rd-hub-amber { background: #fdf3d7;');
    expect(CSS_SRC).toContain('.ev-home-course-green { background: #e6f4ea;');
    expect(CSS_SRC).toContain('.ev-home-course-blue { background: #e8eefc;');
    expect(CSS_SRC).toContain('.ev-home-course-amber { background: #fdf3d7;');
    expect(CSS_SRC).not.toContain('#f3e5f5');
    expect(CSS_SRC).not.toContain('#fce4ec');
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

describe('global homepage pillars + tagline (owner brief, 17 Dec 2026)', () => {
  function globalPillarsBlock(): string {
    const m = PAGE_SRC.match(/const GLOBAL_PILLARS = \[([\s\S]*?)\n\];/);
    expect(m, 'GLOBAL_PILLARS array not found in HomePage.tsx').not.toBeNull();
    return m![1];
  }

  it('brand tagline is the hero subheading, headline/search/pills kept', () => {
    expect(PAGE_SRC).toContain("en: 'Learn Without Limits, Grow Beyond Horizons'");
    expect(PAGE_SRC).toContain("bn: 'সীমা ছাড়িয়ে শিখুন, দিগন্ত পেরিয়ে এগিয়ে যান'");
    expect(PAGE_SRC).toContain('className="ev-hero3-tagline"');
    // Owner headline, search and popular pills are untouched.
    expect(PAGE_SRC).toContain("en: 'Learn Without Limits,'");
    expect(PAGE_SRC).toContain("en: 'Grow Beyond Horizons.'");
    expect(PAGE_SRC).toContain('className="ev-hero3-search"');
    expect(PAGE_SRC).toContain('className="ev-hero3-popular"');
    // Tagline sits inside the hero, above the search form.
    const tagline = PAGE_SRC.indexOf('ev-hero3-tagline');
    expect(tagline).toBeGreaterThan(PAGE_SRC.indexOf('className="ev-hero3-title"'));
    expect(tagline).toBeLessThan(PAGE_SRC.indexOf('className="ev-hero3-search"'));
  });

  it('three pillars in brief order, each to its live destination', () => {
    const block = globalPillarsBlock();
    const ids = [...block.matchAll(/id: '([^']+)'/g)].map((m) => m[1]);
    expect(ids).toEqual(['utility-tools', 'study-focus-hub', 'brain-games']);
    const expected: [string, string, string, string][] = [
      ['utility-tools', '/tools', 'Utility Tools', 'ইউটিলিটি টুলস'],
      ['study-focus-hub', '/tools/focus-workspace', 'Study & Focus Hub', 'স্টাডি ও ফোকাস হাব'],
      ['brain-games', '/games', 'Brain Games', 'ব্রেইন গেমস'],
    ];
    for (const [id, to, titleEn, titleBn] of expected) {
      const entry = block.match(new RegExp(`id: '${id}',([\\s\\S]*?)\\n  \\},`));
      expect(entry, `${id} global pillar entry not found`).not.toBeNull();
      expect(entry![1]).toContain(`to: '${to}'`);
      expect(entry![1]).toContain(`titleEn: '${titleEn}'`);
      expect(entry![1]).toContain(`titleBn: '${titleBn}'`);
      expect(entry![1]).toContain("descBn: '");
      expect(entry![1]).toContain("descEn: '");
      expect(entry![1]).toContain("ctaBn: '");
      expect(entry![1]).toContain("ctaEn: '");
    }
  });

  it('trio renders below the Explore row, above the Digital Store', () => {
    expect(PAGE_SRC).toContain('className="ev-global-pillars"');
    expect(PAGE_SRC).toContain('{GLOBAL_PILLARS.map((p) => (');
    const order = [
      PAGE_SRC.indexOf('className="ev-rd-hubs"'),
      PAGE_SRC.indexOf('className="ev-global-pillars"'),
      PAGE_SRC.indexOf("en: 'Digital Store' })"),
    ];
    expect(order.every((i) => i > -1)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  it('no displayed counts and no browser/no-upload claim in the trio', () => {
    const block = globalPillarsBlock();
    // Owner no-numbers rule (1 Dec 2026): no digits in the copy.
    expect(block).not.toMatch(/[0-9০-৯]/);
    // Owner ban (16 Dec 2026): no browser-processing/no-upload claim.
    expect(block).not.toContain('ব্রাউজারেই হয়');
    expect(block.toLowerCase()).not.toContain('no upload');
    expect(block.toLowerCase()).not.toContain('never uploaded');
  });

  it('trio styles use Eduvelto colours only and cannot overflow mobile', () => {
    const start = CSS_SRC.indexOf('.ev-hero3-tagline');
    const end = CSS_SRC.indexOf('/* ---------- education grid ---------- */');
    expect(start).toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(start);
    const block = CSS_SRC.slice(start, end);
    expect(block).toContain('#0a3d2c');
    expect(block).toContain('#d9a441');
    expect(block).toContain('#f4f1e9');
    expect(block).toContain('background: #fff');
    // No orange, no pastel tints in the new block.
    expect(block).not.toContain('#e6f4ea');
    expect(block).not.toContain('#e8eefc');
    expect(block).not.toContain('#fdf3d7');
    expect(block.toLowerCase()).not.toMatch(/#f[0-9a-f]6[0-9a-f]{3}/);
    // 390px: single shrinkable column; three columns on desktop.
    expect(block).toContain('grid-template-columns: minmax(0, 1fr)');
    expect(block).toContain('grid-template-columns: repeat(3, minmax(0, 1fr))');
    expect(block).toContain('min-width: 0');
  });
});

describe('homepage niche + four core categories (owner brief, 22 Dec 2026)', () => {
  function coreBlock(): string {
    const m = PAGE_SRC.match(/const CORE_CATEGORIES = \[([\s\S]*?)\n\];/);
    expect(m, 'CORE_CATEGORIES array not found in HomePage.tsx').not.toBeNull();
    return m![1];
  }

  it('hero opens with the niche statement in Bangla and English', () => {
    expect(PAGE_SRC).toContain('className="ev-hero3-niche"');
    expect(PAGE_SRC).toContain('বাংলাদেশে বিশ্ববিদ্যালয় ভর্তি ও সরকারি-বেসরকারি চাকরির প্রস্তুতির ফ্রি প্ল্যাটফর্ম');
    expect(PAGE_SRC).toContain('a free platform in Bangladesh for university admission and government & private job preparation');
    // Niche sits inside the hero, above the search form.
    const niche = PAGE_SRC.indexOf('ev-hero3-niche');
    expect(niche).toBeGreaterThan(PAGE_SRC.indexOf('className="ev-hero3-title"'));
    expect(niche).toBeLessThan(PAGE_SRC.indexOf('className="ev-hero3-search"'));
  });

  it('four categories in brief order, each to its real existing page', () => {
    const block = coreBlock();
    const ids = [...block.matchAll(/id: '([^']+)'/g)].map((m) => m[1]);
    expect(ids).toEqual(['job-circular-notice', 'admission-corner', 'question-bank', 'education-exam-news']);
    const expected: [string, string, string, string][] = [
      ['job-circular-notice', '/jobs/circulars', 'Job Circular & Notice', 'চাকরি সার্কুলার ও নোটিশ'],
      ['admission-corner', '/admissions', 'Admission Corner', 'ভর্তি কর্নার'],
      ['question-bank', '/library', 'Question Bank', 'প্রশ্ন ব্যাংক'],
      ['education-exam-news', '/news', 'Education & Exam News', 'শিক্ষা ও পরীক্ষার খবর'],
    ];
    for (const [id, to, titleEn, titleBn] of expected) {
      const entry = block.match(new RegExp(`id: '${id}',([\\s\\S]*?)\\n  \\},`));
      expect(entry, `${id} category entry not found`).not.toBeNull();
      expect(entry![1]).toContain(`to: '${to}'`);
      expect(entry![1]).toContain(`titleEn: '${titleEn}'`);
      expect(entry![1]).toContain(`titleBn: '${titleBn}'`);
      expect(entry![1]).toContain("descBn: '");
      expect(entry![1]).toContain("descEn: '");
    }
  });

  it('sub-links are real routes only — admission units, practice banks, circulars, news', () => {
    const block = coreBlock();
    for (const to of [
      '/jobs/circulars',
      '/jobs',
      '/jobs/calendar',
      '/admissions/du/ka',
      '/admissions/medical/mbbs',
      '/admissions/engineering/buet',
      '/admissions/gst/a',
      '/answers/du-ka-unit-pattern',
      '/answers/medical-admission-pattern',
      '/jobs/practice-drafts',
      '/admissions/practice-drafts',
      '/library',
      '/news',
    ]) {
      expect(block).toContain(`to: '${to}'`);
    }
    // No invented guideline/suggestion destinations.
    expect(block).not.toContain('guideline');
    expect(block).not.toContain('/suggestions');
  });

  it('categories render first below the hero; store, tools and dictionary stay below', () => {
    expect(PAGE_SRC).toContain('className="ev-core-cats"');
    expect(PAGE_SRC).toContain('{CORE_CATEGORIES.map((c) => (');
    const order = [
      PAGE_SRC.indexOf('className="ev-core-cats"'),
      PAGE_SRC.indexOf('className="ev-rd-hubs"'),
      PAGE_SRC.indexOf("en: 'Digital Store' })"),
      PAGE_SRC.indexOf('className="ev-home-trio"'),
    ];
    expect(order.every((i) => i > -1)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    // Tools + dictionary pillars are still on the homepage.
    const pillars = pillarsBlock();
    expect(pillars).toContain("to: '/tools'");
    expect(pillars).toContain("to: '/dictionary'");
  });

  it('category styles use Eduvelto colours and cannot overflow mobile', () => {
    const start = CSS_SRC.indexOf('.ev-hero3-niche');
    const end = CSS_SRC.indexOf('/* ---------- education grid ---------- */');
    expect(start).toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(start);
    const block = CSS_SRC.slice(start, end);
    expect(block).toContain('#0a3d2c');
    expect(block).toContain('#d9a441');
    expect(block).toContain('#f4f1e9');
    expect(block).toContain('background: #fff');
    expect(block).toContain('grid-template-columns: minmax(0, 1fr)');
    expect(block).toContain('grid-template-columns: repeat(4, minmax(0, 1fr))');
    expect(block).toContain('min-width: 0');
  });
});
