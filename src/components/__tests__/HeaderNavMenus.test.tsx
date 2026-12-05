// Eduvelto — header nav menus tests (verified per-page plan, 30 Nov 2026).
//
// The verified plan sets the top nav to 8 items — Home | Library |
// English | Dictionary | Jobs | Admission | Tools | Question Maker
// (Home is the logo-row link; the other seven are dropdown menus
// here, in this order). Labels follow the plan, not the 30 Nov
// mockup's longer names ("Language Academy", "Job Preparation").
// /class and /library live in the Library menu, not the SECONDARY
// list; /question-paper-generator is the Question Maker product
// page, /question-maker its landing page.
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
  it('has the seven dropdown menus in verified-plan order, no academic menu', () => {
    const ids = [...menusBlock().matchAll(/id: '([^']+)'/g)].map((m) => m[1]);
    expect(ids).toEqual(['library', 'english', 'dictionary', 'jobs', 'admissions', 'tools', 'question-maker']);
    expect(NAV_SRC).not.toContain("id: 'academic'");
    expect(NAV_SRC).not.toContain("id: 'spoken'");
  });

  it('library menu links to the library hub and the class selector', () => {
    const menus = menusBlock();
    const entry = menus.match(/id: 'library',([\s\S]*?)\n  \},\n  \{/);
    expect(entry, 'library menu not found').not.toBeNull();
    expect(entry![1]).toContain("to: '/library'");
    expect(entry![1]).toContain("to: '/class'");
    expect(entry![1]).toContain("bn: 'লাইব্রেরি'");
    expect(entry![1]).toContain("en: 'Library'");
  });

  it('english menu uses the verified-plan label and links only to live English course pages', () => {
    const menus = menusBlock();
    const entry = menus.match(/id: 'english',([\s\S]*?)\n  \},\n  \{/);
    expect(entry, 'english menu not found').not.toBeNull();
    expect(entry![1]).toContain("to: '/english-course'");
    expect(entry![1]).toContain("to: '/english-course/speak/lesson/alphabet-sounds-1'");
    expect(entry![1]).toContain("bn: 'ইংরেজি'");
    expect(entry![1]).toContain("en: 'English'");
    expect(entry![1]).not.toContain('level-2');
  });

  it('jobs menu uses the verified-plan label', () => {
    const menus = menusBlock();
    const entry = menus.match(/id: 'jobs',([\s\S]*?)\n  \},\n  \{/);
    expect(entry, 'jobs menu not found').not.toBeNull();
    expect(entry![1]).toContain("en: 'Jobs'");
    expect(entry![1]).toContain("bn: 'চাকরি'");
    expect(entry![1]).toContain("to: '/jobs'");
  });

  it('question-maker menu links to the generator and its landing page', () => {
    const menus = menusBlock();
    const entry = menus.match(/id: 'question-maker',([\s\S]*?)\n  \},\n/);
    expect(entry, 'question-maker menu not found').not.toBeNull();
    expect(entry![1]).toContain("to: '/question-paper-generator'");
    expect(entry![1]).toContain("to: '/question-maker'");
    expect(entry![1]).toContain("bn: 'প্রশ্নপত্র তৈরি'");
    expect(entry![1]).toContain("en: 'Question Maker'");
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
    expect(text).toContain("to: '/dictionary/specialized-dictionaries'");
    expect(text).toContain("bn: 'ডিকশনারি'");
    expect(text).toContain("en: 'Dictionary'");
  });

  it('menus show the gold active state on their own section', () => {
    expect(NAV_SRC).toContain('menuIsActive');
    expect(NAV_SRC).toContain('ev-hnav-drop-btn-active');
    expect(NAV_SRC).toContain('stripLangPrefix');
  });

  it('admissions menu uses the verified-plan label', () => {
    const menus = menusBlock();
    const entry = menus.match(/id: 'admissions',([\s\S]*?)\n  \},\n  \{/);
    expect(entry, 'admissions menu not found').not.toBeNull();
    expect(entry![1]).toContain("en: 'Admission'");
    expect(entry![1]).toContain("to: '/admissions/nursing/bsc'");
  });

  it('tools menu lists the hub plus the six Useful Tools', () => {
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

  it('/class and /library live in the Library menu, not the secondary list', () => {
    const menus = menusBlock();
    expect(menus).toContain("to: '/class'");
    expect(menus).toContain("to: '/library'");
    const secondary = NAV_SRC.match(/const SECONDARY: MenuItem\[\] = \[([\s\S]*?)\n\];/);
    expect(secondary, 'SECONDARY not found').not.toBeNull();
    expect(secondary![1]).not.toContain("to: '/class'");
    expect(secondary![1]).not.toContain("to: '/library'");
  });

  it('header has a real search box, bell and avatar — and the top bar has date, help, language and Register', () => {
    // Owner mockups 2 + 3 (30 Nov 2026): the header search is a real
    // box (→ /search), not an icon link; the bell links to the real
    // updates feed; the avatar is a dark-green circle. The top bar
    // carries the dynamic date, Help, the language switcher and the
    // gold Register button.
    expect(NAV_SRC).toContain('className="ev-header-search"');
    expect(NAV_SRC).toContain("placeholder={t({ bn: 'কিছু খুঁজুন...', en: 'Search...' })}");
    expect(NAV_SRC).toContain("navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search')");
    expect(NAV_SRC).toContain('className="ev-header-icon-btn ev-header-bell"');
    expect(NAV_SRC).toContain('to="/opportunities"');
    expect(NAV_SRC).toContain('className="ev-header-avatar"');
    expect(NAV_SRC).toContain('className="ev-topbar"');
    expect(NAV_SRC).toContain("new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB'");
    expect(NAV_SRC).toContain("to=\"/support\"");
    expect(NAV_SRC).toContain('className="ev-topbar-register"');
    expect(NAV_SRC).toContain("to=\"/register\"");
    expect(NAV_SRC).toContain('className="ev-header-gold-edge"');
    expect(NAV_SRC).not.toContain('to="/search" className="ev-header-icon-btn"');
    expect(NAV_SRC).not.toContain("en: 'Get Started →'");
  });

  it('header has a gold Donate button (desktop row + mobile menu) opening the existing support flow', () => {
    // 5 Dec 2026 (PrintxPDF build): the header carries a Donate
    // button — gold, "ডোনেট / Donate" with a heart — that opens the
    // EXISTING SupportModal (bKash/Nagad Send Money), not a new
    // payment route. It renders in HeaderActions, which is mounted
    // twice (desktop row + inside the hamburger menu), so both
    // copies carry it.
    expect(NAV_SRC).toContain("import SupportButton from './SupportModal'");
    expect(NAV_SRC).toContain('<SupportButton variant="donate" className="ev-header-donate" />');
    expect(NAV_SRC).toContain('className="ev-header-donate"');
  });

  it('header brand is the symbol icon + dark-green wordmark + tagline (white header)', () => {
    expect(NAV_SRC).toContain('src="/symbol.png"');
    expect(NAV_SRC).toContain('className="ev-header-wordmark"');
    expect(NAV_SRC).toContain('Learn Without Limits,');
    expect(NAV_SRC).toContain('Grow Beyond Horizons.');
    expect(NAV_SRC).not.toContain('src="/logo-white.png"');
    expect(NAV_SRC).not.toContain("src={theme === 'dark' ? '/logo-white.png' : '/logo.png'}");
  });
});
