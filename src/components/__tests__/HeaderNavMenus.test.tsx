// Eduvelto — header nav menus tests (owner mockup 30 Nov 2026).
//
// The mockup sets the top nav to the five pillars with its own
// labels (Language Academy, Dictionary, Job Preparation, Admission,
// Tools) — the plan's longer names ("Spoken & Language Academy",
// "World Dictionary") are NOT the visible labels. The Academic
// Learning menu is NOT in the top nav; /class stays reachable from
// the SECONDARY list, the homepage sections and the footer.
//
// Source assertions (same pattern as HomePillars.test.tsx): the header
// pulls in router + auth, so this asserts on HeaderNav.tsx source.
// The rendered Playwright probe is the proof the menus actually open.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const NAV_SRC = readFileSync(resolve(__dirname, '../HeaderNav.tsx'), 'utf8');

function menusBlock(): string {
  const m = NAV_SRC.match(/const MENUS: Menu\[\] = \[([\s\S]*?)\n\];/);
  expect(m, 'MENUS array not found in HeaderNav.tsx').not.toBeNull();
  return m![1];
}

describe('header nav menus', () => {
  it('has the five pillar menus in mockup order, no academic menu', () => {
    const ids = [...menusBlock().matchAll(/id: '([^']+)'/g)].map((m) => m[1]);
    expect(ids).toEqual(['spoken', 'dictionary', 'jobs', 'admissions', 'tools']);
    expect(NAV_SRC).not.toContain("id: 'academic'");
  });

  it('spoken menu uses the mockup label and links only to live English course pages', () => {
    const menus = menusBlock();
    const entry = menus.match(/id: 'spoken',([\s\S]*?)\n  \},\n  \{/);
    expect(entry, 'spoken menu not found').not.toBeNull();
    expect(entry![1]).toContain("to: '/english-course'");
    expect(entry![1]).toContain("to: '/english-course/level-1'");
    expect(entry![1]).toContain("bn: 'ভাষা একাডেমি'");
    expect(entry![1]).toContain("en: 'Language Academy'");
    expect(entry![1]).not.toContain('level-2');
  });

  it('dictionary menu lists the brief §2 sixteen items, coming ones flagged soon', () => {
    const menus = menusBlock();
    const entry = menus.match(/id: 'dictionary',([\s\S]*?)\n  \},\n  \{/);
    expect(entry, 'dictionary menu not found').not.toBeNull();
    const text = entry![1];
    for (const label of [
      "en: 'Dictionary Home'",
      "en: 'English to Bangla'",
      "en: 'Bangla to English'",
      "en: 'English to English'",
      "en: 'Multilingual Dictionary'",
      "en: 'Academic Dictionary'",
      "en: 'Business Dictionary'",
      "en: 'Medical Dictionary'",
      "en: 'Science Dictionary'",
      "en: 'Technology Dictionary'",
      "en: 'Idioms & Phrases'",
      "en: 'Phrasal Verbs'",
      "en: 'Synonyms & Antonyms'",
      "en: 'Word Explorer'",
      "en: 'My Vocabulary'",
      "en: 'Submit Missing Word'",
    ]) {
      expect(text).toContain(label);
    }
    // The six categories with no real content yet point at the honest
    // status page, flagged soon — never at an empty or fake list.
    const soonCount = (text.match(/soon: true/g) ?? []).length;
    expect(soonCount).toBe(6);
    expect(text).toContain("to: '/dictionary/specialized'");
    expect(text).toContain("bn: 'ডিকশনারি'");
    expect(text).toContain("en: 'Dictionary'");
  });

  it('menus show the gold active state on their own section', () => {
    expect(NAV_SRC).toContain('menuIsActive');
    expect(NAV_SRC).toContain('ev-hnav-drop-btn-active');
    expect(NAV_SRC).toContain('stripLangPrefix');
  });

  it('admissions menu uses the mockup label', () => {
    const menus = menusBlock();
    const entry = menus.match(/id: 'admissions',([\s\S]*?)\n  \},\n  \{/);
    expect(entry, 'admissions menu not found').not.toBeNull();
    expect(entry![1]).toContain("en: 'Admission'");
    expect(entry![1]).toContain("to: '/admissions/nursing/bsc'");
  });

  it('tools menu lists the hub plus the six Popular Tools', () => {
    const menus = menusBlock();
    const entry = menus.match(/id: 'tools',([\s\S]*?)\n  \},\n/);
    expect(entry, 'tools menu not found').not.toBeNull();
    const text = entry![1];
    expect(text).toContain("bn: 'টুলস'");
    expect(text).toContain("en: 'Tools'");
    for (const to of [
      '/tools',
      '/tools/ssc-hsc-gpa-calculator',
      '/tools/word-counter',
      '/tools/percentage-converter',
      '/life/pdf-tools',
      '/tools/age-calculator',
      '/tools/unit-converter',
    ]) {
      expect(text).toContain(`to: '${to}'`);
    }
  });

  it('/class stays reachable from the secondary list', () => {
    const secondary = NAV_SRC.match(/const SECONDARY: MenuItem\[\] = \[([\s\S]*?)\n\];/);
    expect(secondary, 'SECONDARY not found').not.toBeNull();
    expect(secondary![1]).toContain("to: '/class'");
  });

  it('header shows a search icon link and Get Started, not a search box or Support button', () => {
    expect(NAV_SRC).toContain('to="/search" className="ev-header-icon-btn"');
    expect(NAV_SRC).toContain("en: 'Get Started →'");
    expect(NAV_SRC).not.toContain('className="ev-header-search"');
    expect(NAV_SRC).not.toContain('<SupportButton />');
    expect(NAV_SRC).not.toContain("import SupportButton");
  });

  it('header logo is always the white version (deep-green header)', () => {
    expect(NAV_SRC).toContain('src="/logo-white.png"');
    expect(NAV_SRC).not.toContain("src={theme === 'dark' ? '/logo-white.png' : '/logo.png'}");
  });
});
