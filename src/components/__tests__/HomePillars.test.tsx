// Eduvelto — homepage section-cards tests.
//
// HISTORY: this file pinned the 30 Nov 2026 pillar-cards mockup
// (eight pillars, trio, featured courses, green strip), then the
// 17 Dec global pillars and the 22 Dec four core categories. All
// three were superseded by the owner-approved homepage of
// 22 Dec 2026 evening (UX fix 23 Dec 2026): hero -> ticker -> the
// eleven direct-link section cards (HomeTabs, Tools first, card
// click goes straight to its page, no tab panel) -> Current
// Affairs -> Daily Quiz -> Popular Tools -> Digital Store -> Free
// Lessons & Guides -> Games -> Why Eduvelto -> Founder. The stale
// pillar/global/core expectations were rewritten to that current
// structure on 23 Dec 2026 with equal strength (exact card order,
// destinations and bilingual copy; exact section order; retired
// blocks asserted absent). The still-passing CSS pins for the
// legacy pillar/strip classes are kept unchanged below.
//
// HomePage pulls in router + Firestore imports, so — exactly like
// AnnouncementTicker.test.tsx and HomeTabs.test.tsx — this asserts
// on the component + CSS source instead of rendering the whole
// page. HomeTabs.test.tsx covers the rendered cards themselves.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const PAGE_SRC = readFileSync(resolve(__dirname, '../../pages/HomePage.tsx'), 'utf8');
const TABS_SRC = readFileSync(resolve(__dirname, '../HomeTabs.tsx'), 'utf8');
const CSS_SRC = readFileSync(resolve(__dirname, '../home-redesign.css'), 'utf8');

function tabsBlock(): string {
  const m = TABS_SRC.match(/export const HOME_TABS: HomeTabDef\[\] = \[([\s\S]*?)\n\];/);
  expect(m, 'HOME_TABS array not found in HomeTabs.tsx').not.toBeNull();
  return m![1];
}

describe('homepage section cards (owner order, 22 Dec 2026)', () => {
  it('has the eleven section cards in owner order, Tools first', () => {
    const ids = [...tabsBlock().matchAll(/id: '([^']+)'/g)].map((m) => m[1]);
    expect(ids).toEqual([
      'tools',
      'store',
      'jobs',
      'admissions',
      'dictionary',
      'academy',
      'question-maker',
      'education',
      'news',
      'opportunities',
      'services',
    ]);
    // The retired pillar arrays are gone from the homepage.
    expect(PAGE_SRC).not.toContain('const PILLARS = [');
    expect(PAGE_SRC).not.toContain('const GLOBAL_PILLARS = [');
    expect(PAGE_SRC).not.toContain('const CORE_CATEGORIES = [');
  });

  it('every card links to its live destination with bilingual copy', () => {
    const tabs = tabsBlock();
    const expected: [string, string, string, string][] = [
      ['tools', '/tools', 'Tools', 'টুলস'],
      ['store', '/store', 'Store', 'স্টোর'],
      ['jobs', '/jobs', 'Job Preparation', 'চাকরি প্রস্তুতি'],
      ['admissions', '/admissions', 'Admission Preparation', 'ভর্তি প্রস্তুতি'],
      ['dictionary', '/dictionary', 'World Dictionary', 'World Dictionary'],
      ['academy', '/english-course', 'Language Academy', 'Language Academy'],
      ['question-maker', '/question-maker', 'Question Maker', 'প্রশ্নপত্র তৈরি'],
      ['education', '/library', 'Library', 'লাইব্রেরি'],
      ['news', '/news', 'News', 'খবর'],
      ['opportunities', '/opportunities', 'Opportunity Hub', 'সুযোগ কেন্দ্র'],
      ['services', '/services', 'AI & Services', 'AI ও সেবা'],
    ];
    for (const [id, href, en, bn] of expected) {
      const entry = tabs.match(new RegExp(`id: '${id}',([^\\n]*)`));
      expect(entry, `${id} card entry not found`).not.toBeNull();
      expect(entry![1]).toContain(`href: '${href}'`);
      expect(entry![1]).toContain(`en: '${en}'`);
      expect(entry![1]).toContain(`bn: '${bn}'`);
      expect(entry![1]).toContain("descBn: '");
      expect(entry![1]).toContain("descEn: '");
    }
    // Each card is one direct link — no tab panel anywhere.
    expect(TABS_SRC).toContain('to={tab.href}');
    expect(TABS_SRC).not.toContain('role="tabpanel"');
    expect(TABS_SRC).not.toContain('role="tab"');
  });

  it('the old hub cards are gone', () => {
    expect(PAGE_SRC).not.toContain('const HUBS = [');
    expect(PAGE_SRC).not.toContain("id: 'ai-services'");
    // NOTE: a pillar card with id 'question-maker' is legitimate now
    // (the QPG pillar, 30 Nov 2026 plan) — only the old HUBS id
    // would be a regression, and that is covered above.
  });

  it('hero has the current headline, photo, search, CTAs and popular pills', () => {
    // Current headline (22-23 Dec 2026): Bangla admission/job line
    // on /bn, tools line on /en — the old two-line mockup headline
    // is retired from the rendered copy.
    expect(PAGE_SRC).toContain("bn: 'ফ্রি বিসিএস, ব্যাংক ও বিশ্ববিদ্যালয় ভর্তি প্রস্তুতি'");
    expect(PAGE_SRC).toContain("en: 'Free Online Tools & Learning'");
    expect(PAGE_SRC).not.toContain("en: 'Learn Without Limits,'");
    expect(PAGE_SRC).not.toContain("en: 'Grow Beyond Horizons.'");
    expect(PAGE_SRC).not.toContain("en: 'Learn More.'");
    expect(PAGE_SRC).not.toContain("en: 'Achieve More.'");
    // Full-bleed campus photo, search, popular pills.
    expect(PAGE_SRC).toContain('src="/hero-campus.jpg"');
    expect(PAGE_SRC).toContain('className="ev-hero3"');
    expect(PAGE_SRC).toContain('className="ev-hero3-search"');
    expect(PAGE_SRC).toContain('className="ev-hero3-popular"');
    expect(PAGE_SRC).not.toContain('src="/hero-learners.jpg"');
    // Free-practice + tools CTAs under the search.
    expect(PAGE_SRC).toContain("en:'Start free practice'");
    expect(PAGE_SRC).toContain("en:'Explore tools'");
    expect(PAGE_SRC).toContain('to="/jobs" className="ev-btn ev-btn-gold"');
    expect(PAGE_SRC).toContain('to="/tools" className="ev-btn ev-btn-primary"');
    // Popular pills — five, each to a real destination.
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

  it('sections follow the cards once, in owner order; trio/courses/QPG retired', () => {
    const order = [
      PAGE_SRC.indexOf('<HomeTabs tabs={HOME_TABS} />'),
      PAGE_SRC.indexOf('<CurrentAffairsSection />'),
      PAGE_SRC.indexOf('<DailyQuizWidget />'),
      PAGE_SRC.indexOf("en: 'Popular Tools' })"),
      PAGE_SRC.indexOf("en: 'Digital Store' })"),
      PAGE_SRC.indexOf("en: 'Free Lessons and Guides' })"),
      PAGE_SRC.indexOf("en: 'Eduvelto Games' })"),
      PAGE_SRC.indexOf("en: 'Why Eduvelto' })"),
      PAGE_SRC.indexOf('en: "Founder\'s message" })'),
    ];
    expect(order.every((i) => i > -1)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    // Retired blocks never render again.
    for (const gone of ['ev-home-trio', 'ev-home-courses', 'ev-home-qpg', 'TRIO_TOOLS', 'COURSE_LEVELS', 'ev-rd-hubs']) {
      expect(PAGE_SRC).not.toContain(gone);
    }
    expect(PAGE_SRC).not.toContain('শীঘ্রই আসছে');
  });

  it('popular tools and store sit above lessons and games; news is in the cards + Current Affairs', () => {
    const order = [
      PAGE_SRC.indexOf('<CurrentAffairsSection />'),
      PAGE_SRC.indexOf("en: 'Popular Tools' })"),
      PAGE_SRC.indexOf("en: 'Digital Store' })"),
      PAGE_SRC.indexOf("en: 'Free Lessons and Guides' })"),
      PAGE_SRC.indexOf("en: 'Eduvelto Games' })"),
    ];
    expect(order.every((i) => i > -1)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    // News destination is a top card, not a buried section.
    expect(tabsBlock()).toContain("id: 'news'");
    expect(tabsBlock()).toContain("href: '/news'");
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

  it('green strip retired — Why Eduvelto reasons and Founder close the page', () => {
    expect(PAGE_SRC).not.toContain('ev-home-strip');
    expect(PAGE_SRC).not.toContain("en: 'Learn at your pace'");
    const why = PAGE_SRC.match(/const WHY_EDUVELTO[^=]*= \[([\s\S]*?)\n\];/);
    expect(why, 'WHY_EDUVELTO not found').not.toBeNull();
    for (const title of ['Real Data', 'Source-checked writing', 'Free Learning', 'Structured Learning', 'Exam-Focused Practice', 'Mobile Friendly']) {
      expect(why![1]).toContain(`en: '${title}'`);
    }
    expect(PAGE_SRC).toContain('className="ev-home-why-grid"');
    expect(PAGE_SRC).toContain('src="/founder-photo.jpg"');
    expect(PAGE_SRC).toContain('to="/founder"');
  });

  it('no competitor name anywhere in the cards or homepage', () => {
    for (const banned of ['Eproshnobank', 'Proshnobanai', 'proshnobanai']) {
      expect(tabsBlock()).not.toContain(banned);
      expect(PAGE_SRC).not.toContain(banned);
    }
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

  it('card titles are bilingual — Bangla on /bn, English on /en', () => {
    expect(TABS_SRC).toContain('{t({ bn: tab.bn, en: tab.en })}');
    expect(TABS_SRC).toContain('{t({ bn: tab.descBn, en: tab.descEn })}');
    const tabs = tabsBlock();
    for (const bn of ['টুলস', 'স্টোর', 'চাকরি প্রস্তুতি', 'ভর্তি প্রস্তুতি', 'প্রশ্নপত্র তৈরি', 'লাইব্রেরি', 'খবর', 'সুযোগ কেন্দ্র', 'AI ও সেবা']) {
      expect(tabs).toContain(`bn: '${bn}'`);
    }
    // World Dictionary + Language Academy keep their English names
    // on both languages (owner tabs, 22 Dec 2026).
    expect(tabs).toContain("bn: 'World Dictionary', en: 'World Dictionary'");
    expect(tabs).toContain("bn: 'Language Academy', en: 'Language Academy'");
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

describe('homepage hero + section order (22-23 Dec 2026)', () => {
  it('niche line is the hero subheading, headline/search/pills kept', () => {
    expect(PAGE_SRC).toContain('className="ev-hero3-niche"');
    expect(PAGE_SRC).not.toContain('className="ev-hero3-tagline"');
    expect(PAGE_SRC).toContain("en: 'Free Online Tools & Learning'");
    expect(PAGE_SRC).toContain('className="ev-hero3-search"');
    expect(PAGE_SRC).toContain('className="ev-hero3-popular"');
    // Niche sits inside the hero, below the headline, above search.
    const niche = PAGE_SRC.indexOf('ev-hero3-niche');
    expect(niche).toBeGreaterThan(PAGE_SRC.indexOf('className="ev-hero3-title"'));
    expect(niche).toBeLessThan(PAGE_SRC.indexOf('className="ev-hero3-search"'));
  });

  it('global destinations stay reachable — tools, academy, dictionary cards and games section', () => {
    const tabs = tabsBlock();
    for (const [id, href] of [['tools', '/tools'], ['academy', '/english-course'], ['dictionary', '/dictionary']] as const) {
      const entry = tabs.match(new RegExp(`id: '${id}',([^\\n]*)`));
      expect(entry, `${id} card entry not found`).not.toBeNull();
      expect(entry![1]).toContain(`href: '${href}'`);
    }
    // Brain games live in their own homepage section.
    expect(PAGE_SRC).toContain("en: 'Eduvelto Games' })");
    expect(PAGE_SRC).toContain('{HOME_GAMES.map((g) => (');
    expect(PAGE_SRC).not.toContain('ev-global-pillars');
  });

  it('cards render below the ticker, above Current Affairs and the Digital Store', () => {
    const order = [
      PAGE_SRC.indexOf('className="ev-hero3"'),
      PAGE_SRC.indexOf('<AnnouncementTicker />'),
      PAGE_SRC.indexOf('<HomeTabs tabs={HOME_TABS} />'),
      PAGE_SRC.indexOf('<CurrentAffairsSection />'),
      PAGE_SRC.indexOf("en: 'Digital Store' })"),
    ];
    expect(order.every((i) => i > -1)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  it('no displayed counts and no browser/no-upload claim in the cards or homepage', () => {
    const tabs = tabsBlock();
    // Owner no-numbers rule (1 Dec 2026): no digits in card copy.
    expect(tabs).not.toMatch(/[0-9০-৯]/);
    // Owner ban (16 Dec 2026): no browser-processing/no-upload claim.
    for (const src of [tabs, PAGE_SRC]) {
      expect(src).not.toContain('ব্রাউজারেই হয়');
      expect(src.toLowerCase()).not.toContain('no upload');
      expect(src.toLowerCase()).not.toContain('never uploaded');
    }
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

describe('homepage niche + core destinations (22 Dec 2026)', () => {
  it('hero opens with the niche statement in Bangla and English', () => {
    expect(PAGE_SRC).toContain('className="ev-hero3-niche"');
    expect(PAGE_SRC).toContain('অনুশীলন ও টুলস ফ্রি · ঐচ্ছিক PDF নোট ৳৪৯–৩৯৯। প্রশ্ন ব্যাংক, খবর, স্টোর, টুলস, World Dictionary ও Language Academy এক জায়গায়।');
    expect(PAGE_SRC).toContain('Practice & tools free · Optional PDF notes ৳49–399. Admission, jobs, question bank, news, store, dictionary and spoken English in one place.');
    const niche = PAGE_SRC.indexOf('ev-hero3-niche');
    expect(niche).toBeGreaterThan(PAGE_SRC.indexOf('className="ev-hero3-title"'));
    expect(niche).toBeLessThan(PAGE_SRC.indexOf('className="ev-hero3-search"'));
  });

  it('four core destinations are top cards to their real existing pages', () => {
    const tabs = tabsBlock();
    const expected: [string, string, string][] = [
      ['jobs', '/jobs', 'Job Preparation'],
      ['admissions', '/admissions', 'Admission Preparation'],
      ['education', '/library', 'Library'],
      ['news', '/news', 'News'],
    ];
    for (const [id, href, en] of expected) {
      const entry = tabs.match(new RegExp(`id: '${id}',([^\\n]*)`));
      expect(entry, `${id} card entry not found`).not.toBeNull();
      expect(entry![1]).toContain(`href: '${href}'`);
      expect(entry![1]).toContain(`en: '${en}'`);
    }
    // Question bank is named in the Store card copy.
    expect(tabs).toContain("descEn: 'Notes & question bank PDFs'");
    expect(PAGE_SRC).not.toContain('ev-core-cats');
  });

  it('sub-links are real routes only — popular preparation tiles and hero pills', () => {
    const prep = PAGE_SRC.match(/const POPULAR_PREPARATION = \[([\s\S]*?)\n\];/);
    expect(prep, 'POPULAR_PREPARATION not found').not.toBeNull();
    for (const to of ['/jobs', '/admissions']) {
      expect(prep![1]).toContain(`to: '${to}'`);
    }
    for (const label of ['BCS', 'DU ভর্তি', 'মেডিকেল ভর্তি', 'ব্যাংক চাকরি', 'NTRCA']) {
      expect(prep![1]).toContain(label);
    }
    // No invented guideline/suggestion destinations.
    expect(PAGE_SRC).not.toContain('/suggestions');
    expect(tabsBlock()).not.toContain('guideline');
  });

  it('cards render first below the hero; popular tools and store stay below', () => {
    const order = [
      PAGE_SRC.indexOf('<HomeTabs tabs={HOME_TABS} />'),
      PAGE_SRC.indexOf("en: 'Popular Tools' })"),
      PAGE_SRC.indexOf("en: 'Digital Store' })"),
    ];
    expect(order.every((i) => i > -1)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    // Tools + dictionary are top cards on the homepage.
    expect(tabsBlock()).toContain("href: '/tools'");
    expect(tabsBlock()).toContain("href: '/dictionary'");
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
