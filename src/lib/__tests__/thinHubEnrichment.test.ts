// Worker 5 thin-hub enrichment guard (22 Dec 2026): the guide
// sections added to the thinnest indexable hub/trust/English-course
// pages must stay present in both languages, and the stale public
// book-count claim must not return to the Why page.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (rel: string) => readFileSync(join(process.cwd(), rel), 'utf8');

const SECTIONS: [string, string, string][] = [
  ['src/pages/CreatorHubPage.tsx', 'কনটেন্ট প্রকাশের আগে', 'before you publish'],
  ['src/pages/speak/SpeakGamesPage.tsx', 'কোন খেলা কখন খেলবেন', 'Which game to play'],
  ['src/pages/SuggestionsPage.tsx', 'সাজেশন যেভাবে কাজে লাগাবেন', 'make a suggestion work'],
  ['src/pages/speak/SpeakCertificatePage.tsx', 'সার্টিফিকেট নেওয়ার আগে', 'Before you claim your certificate'],
  ['src/pages/ClassIndexPage.tsx', 'পরীক্ষার আগের সপ্তাহে', 'week before an exam'],
  ['src/pages/DisclaimerPage.tsx', 'অফিসিয়াল তথ্য যাচাইয়ের ধাপ', 'Steps for checking official information'],
  ['src/pages/AccessibilityPage.tsx', 'নিজে যা চেষ্টা করতে পারেন', 'Things you can try yourself'],
  ['src/pages/StudyHubPage.tsx', 'লক্ষ্য অনুযায়ী কোথা থেকে শুরু', 'Where to start, by your goal'],
  ['src/pages/WhyEduveltoPage.tsx', 'ভুল তথ্য পেলে কী করব', 'What if I find wrong information'],
];

describe('thin hub/trust enrichment sections', () => {
  it.each(SECTIONS)('%s carries its guide section in bn and en', (rel, bn, en) => {
    const src = read(rel);
    expect(src).toContain(bn);
    expect(src).toContain(en);
  });

  it('why page carries no public book-count claim', () => {
    const src = read('src/pages/WhyEduveltoPage.tsx');
    expect(src).not.toContain('600+');
    expect(src).not.toContain('৬০০-র বেশি');
  });

  it('no browser-processing claim is added', () => {
    for (const [rel] of SECTIONS) {
      const src = read(rel).toLowerCase();
      expect(src).not.toContain('no upload');
      expect(src).not.toContain('browser-processing');
    }
  });
});
