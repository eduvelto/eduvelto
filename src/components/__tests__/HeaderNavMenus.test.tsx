// Eduvelto — header nav menus tests (owner 30 Nov 2026 + master plan
// Main Navigation: Spoken & Language Academy and World Dictionary
// are top-level nav items, and the AI Life Assistant + Everyday Life
// Services hub cards merged into one "AI ও সেবা" card).
//
// Source assertions (same pattern as HomeHubs.test.tsx): the header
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
  it('has spoken + dictionary menus first, before jobs (master plan order)', () => {
    const ids = [...menusBlock().matchAll(/id: '([^']+)'/g)].map((m) => m[1]);
    expect(ids).toEqual(['spoken', 'dictionary', 'jobs', 'admissions', 'academic']);
  });

  it('spoken menu links only to live English course pages', () => {
    const menus = menusBlock();
    const entry = menus.match(/id: 'spoken',([\s\S]*?)\n  \},\n  \{/);
    expect(entry, 'spoken menu not found').not.toBeNull();
    expect(entry![1]).toContain("to: '/english-course'");
    expect(entry![1]).toContain("to: '/english-course/level-1'");
    expect(entry![1]).toContain("bn: 'স্পোকেন ও ভাষা একাডেমি'");
    expect(entry![1]).toContain("en: 'Spoken & Language Academy'");
    expect(entry![1]).not.toContain('level-2');
  });

  it('dictionary menu links to the live dictionary pages', () => {
    const menus = menusBlock();
    const entry = menus.match(/id: 'dictionary',([\s\S]*?)\n  \},\n  \{/);
    expect(entry, 'dictionary menu not found').not.toBeNull();
    const text = entry![1];
    for (const to of [
      '/dictionary',
      '/dictionary/translator',
      '/dictionary/pronunciation',
      '/dictionary/explorer',
      '/dictionary/vocabulary',
      '/dictionary/word-of-the-day',
      '/dictionary/synonyms',
      '/dictionary/idioms',
      '/dictionary/academic',
      '/dictionary/specialized',
      '/dictionary/voice-search',
      '/dictionary/submit',
    ]) {
      expect(text).toContain(`to: '${to}'`);
    }
    expect(text).toContain("bn: 'ওয়ার্ল্ড ডিকশনারি'");
    expect(text).toContain("en: 'World Dictionary'");
  });
});
