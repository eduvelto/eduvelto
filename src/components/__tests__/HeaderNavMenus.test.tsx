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
  it('has six dropdown menus (seven top entries with Home), in order', () => {
    const ids = [...menusBlock().matchAll(/id: '([^']+)'/g)].map((m) => m[1]);
    expect(ids).toEqual(['learn', 'career', 'tools', 'store', 'discover', 'more']);
  });

  it('learn menu holds library, English and dictionary (class removed 22 Dec 2026)', () => {
    const entry = menusBlock().match(/id: 'learn',([\s\S]*?)\n  \},\n  \{/);
    expect(entry).not.toBeNull();
    for (const to of ['/library', '/english-course', '/dictionary']) {
      expect(entry![1]).toContain(`to: '${to}'`);
    }
    expect(entry![1]).toContain("en: 'Learn'");
  });

  it('career menu holds jobs and admissions', () => {
    const entry = menusBlock().match(/id: 'career',([\s\S]*?)\n  \},\n  \{/);
    expect(entry).not.toBeNull();
    for (const to of ['/jobs', '/jobs/bcs', '/admissions', '/admissions/nursing/bsc']) {
      expect(entry![1]).toContain(`to: '${to}'`);
    }
  });

  it('discover holds news and games; tools holds question maker', () => {
    const menus = menusBlock();
    for (const to of ['/news', '/games', '/question-paper-generator', '/question-maker']) {
      expect(menus).toContain(`to: '${to}'`);
    }
  });

  it('each destination has one menu home (23 Dec 2026 dedupe)', () => {
    const menus = menusBlock();
    for (const to of ['/exam', '/store', '/opportunities', '/admissions', '/jobs', '/tools/pdf-tools']) {
      expect(menus.split(`to: '${to}'`).length - 1, to).toBe(1);
    }
    // The duplicate PDF Tools entry is gone; its route still exists.
    expect(menus).not.toContain("to: '/life/pdf-tools'");
  });

  it('dictionary section items are all real pages (no coming-soon items)', () => {
    const menus = menusBlock();
    const entry = menus.match(/id: 'learn',([\s\S]*?)\n  \},\n  \{/);
    expect(entry, 'dictionary menu not found').not.toBeNull();
    const text = entry![1];
    for (const label of [
      "en: 'English to Bangla'",
      "en: 'Bangla to English'",
      "en: 'Academic Dictionary'",
      "en: 'Idioms & Phrases'",
      "en: 'Synonyms & Antonyms'",
      "en: 'Word Explorer'",
      "en: 'My Vocabulary'",
      "en: 'Submit Missing Word'",
    ]) {
      expect(text).toContain(label);
    }
    // 19 Dec 2026 (AdSense P0): no "Coming soon" dictionary items in
    // primary nav — unfinished categories return only as real pages.
    const soonCount = (text.match(/soon: true/g) ?? []).length;
    expect(soonCount).toBe(0);
    expect(text).not.toContain("to: '/dictionary/specialized-dictionaries'");
    expect(text).toContain("bn: 'ওয়ার্ল্ড ডিকশনারি'");
    expect(text).toContain("en: 'World Dictionary'");
    expect(text).toContain("en: 'Language Academy (Spoken)'");
  });

  it('menus show the gold active state on their own section', () => {
    expect(NAV_SRC).toContain('menuIsActive');
    expect(NAV_SRC).toContain('ev-hnav-drop-btn-active');
    expect(NAV_SRC).toContain('stripLangPrefix');
  });


  it('tools menu lists the hub plus the popular tools', () => {
    const menus = menusBlock();
    const entry = menus.match(/id: 'tools',([\s\S]*?)\n  \},\n  \{/);
    expect(entry, 'tools menu not found').not.toBeNull();
    const text = entry![1];
    expect(text).toContain("bn: 'টুলস'");
    expect(text).toContain("en: 'Tools'");
    for (const to of [
      '/tools',
      '/tools/ssc-hsc-gpa-calculator',
      '/tools/word-counter',
      '/tools/percentage-converter',
      '/tools/pdf-tools',
      '/tools/age-calculator',
      '/tools/unit-converter',
    ]) {
      expect(text).toContain(`to: '${to}'`);
    }
  });

  it('more menu holds former secondary pages', () => {
    const menus = menusBlock();
    for (const to of ['/directory', '/routine', '/progress', '/health', '/life', '/about', '/privacy-policy']) {
      expect(menus).toContain(`to: '${to}'`);
    }
    expect(NAV_SRC).not.toContain('const SECONDARY');
  });

  it('header has a real search box, bell and avatar — and the top bar has date, help, language and Register', () => {
    // Owner mockups 2 + 3 (30 Nov 2026): the header search is a real
    // box (→ /search), not an icon link; the bell links to the real
    // updates feed; the avatar is a dark-green circle. The top bar
    // carries the dynamic date, Help, the language switcher and the
    // gold Register button.
    expect(NAV_SRC).toContain('className="ev-header-search"');
    expect(NAV_SRC).toContain("placeholder={t({ bn: 'কিছু খুঁজুন...', en: 'Search...' })}");
    expect(NAV_SRC).toContain("langUrl('/search', lang)"); // language-prefixed search target (20 Dec 2026)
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
