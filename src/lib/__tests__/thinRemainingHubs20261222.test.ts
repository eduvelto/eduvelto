// Remaining-thin enrichment guard (22 Dec 2026): guide sections on
// the thinnest indexable dictionary-utility, trust and hub pages
// must stay present in both languages; store shared-card cap stays.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (rel: string) => readFileSync(join(process.cwd(), rel), 'utf8');

const SECTIONS: [string, string, string][] = [
  ['src/pages/dictionary/DictionarySpecializedPage.tsx', 'কোন অভিধান কখন', 'Which dictionary to use'],
  ['src/pages/dictionary/DictionarySynonymsPage.tsx', 'সমার্থক শব্দ বেছে', 'choose the right synonym'],
  ['src/pages/dictionary/DictionaryWordOfDayPage.tsx', 'প্রতিদিনের অনুশীলন', 'daily routine'],
  ['src/pages/dictionary/DictionaryVoiceSearchPage.tsx', 'ভয়েসে খুঁজলে', 'voice search'],
  ['src/pages/dictionary/DictionaryPronunciationPage.tsx', 'উচ্চারণ শেখার', 'learn pronunciation'],
  ['src/pages/dictionary/DictionarySubmitPage.tsx', 'শব্দ জমা দেওয়ার আগে', 'Before you submit'],
  ['src/pages/dictionary/DictionaryAcademicPage.tsx', 'একাডেমিক শব্দ শেখার', 'study academic words'],
  ['src/pages/CertificatePolicyPage.tsx', 'সার্টিফিকেট যাচাই করবেন কীভাবে', 'How to verify a certificate'],
  ['src/pages/ContentAccuracyPage.tsx', 'ভুল জানালে কী কী লিখবেন', 'reporting a mistake'],
  ['src/pages/CopyrightPolicyPage.tsx', 'অনুমতি চাইলে বা অভিযোগ জানালে', 'asking permission'],
  ['src/pages/SportsHubPage.tsx', 'পুরোনো স্কোরকে লাইভ', 'mistaken for a live'],
  ['src/pages/InstallPage.tsx', 'ইনস্টল করলে কী সুবিধা', 'What installing gives'],
];

describe('remaining-thin hub/trust/dictionary enrichment', () => {
  it.each(SECTIONS)('%s carries its guide section in bn and en', (rel, bn, en) => {
    const src = read(rel);
    expect(src).toContain(bn);
    expect(src).toContain(en);
  });

  it('omr guide present (bn-only route)', () => {
    expect(read('src/pages/OmrEvaluatorPage.tsx')).toContain('কীভাবে মূল্যায়ন করবেন');
  });

  it('faq gains dictionary + circular questions', () => {
    const src = read('src/lib/faqContent.ts');
    expect(src).toContain('অভিধানে কোনো শব্দ না পেলে');
    expect(src).toContain('How do I check a news or circular date?');
  });

  it('store other-products cap stays at 3 shared cards', () => {
    expect(read('src/pages/StoreProductPage.tsx')).toContain(').slice(0, 3);');
  });

  it('no browser-processing claim is added', () => {
    for (const [rel] of SECTIONS) {
      const src = read(rel).toLowerCase();
      expect(src).not.toContain('no upload');
      expect(src).not.toContain('browser-processing');
    }
  });
});
