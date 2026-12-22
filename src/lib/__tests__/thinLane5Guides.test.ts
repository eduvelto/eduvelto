// Thin-page lane 5 regression (22 Dec 2026): dictionary-utility +
// hub/singleton guides are page-specific, bilingual and substantial;
// no banned public claims; every guide is wired into its page.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  ALL_THIN_LANE5_GUIDES,
  DICTIONARY_UTILITY_GUIDES,
  HUB_GUIDES,
  SPEAK_GUIDES,
  TRUST_GUIDES,
} from '../thinLane5Guides';
import { thinGuideWordCount } from '../thinLane4Guides';

const WIRED: Array<[string, string]> = [
  ['src/pages/dictionary/DictionarySpecializedPage.tsx', "DICTIONARY_UTILITY_GUIDES['specialized']"],
  ['src/pages/dictionary/DictionaryWordOfDayPage.tsx', "DICTIONARY_UTILITY_GUIDES['word-of-the-day']"],
  ['src/pages/dictionary/DictionarySynonymsPage.tsx', "DICTIONARY_UTILITY_GUIDES['synonyms']"],
  ['src/pages/dictionary/DictionaryPronunciationPage.tsx', "DICTIONARY_UTILITY_GUIDES['pronunciation']"],
  ['src/pages/dictionary/DictionaryVoiceSearchPage.tsx', "DICTIONARY_UTILITY_GUIDES['voice-search']"],
  ['src/pages/dictionary/DictionarySubmitPage.tsx', "DICTIONARY_UTILITY_GUIDES['submit-word']"],
  ['src/pages/dictionary/DictionaryTranslatorPage.tsx', "DICTIONARY_UTILITY_GUIDES['translator']"],
  ['src/pages/dictionary/DictionaryAcademicPage.tsx', "DICTIONARY_UTILITY_GUIDES['academic']"],
  ['src/pages/SportsHubPage.tsx', "HUB_GUIDES['sports']"],
  ['src/pages/OmrEvaluatorPage.tsx', "HUB_GUIDES['omr']"],
  ['src/pages/CreatorHubPage.tsx', "HUB_GUIDES['creator']"],
  ['src/pages/InstallPage.tsx', "HUB_GUIDES['install']"],
  ['src/pages/FreeQuizPage.tsx', "HUB_GUIDES['free-quiz']"],
  ['src/pages/AiAssistantPage.tsx', "HUB_GUIDES['ai-assistant']"],
  ['src/pages/CustomPaperPage.tsx', "HUB_GUIDES['custom-paper']"],
  ['src/pages/speak/SpeakGamesPage.tsx', "SPEAK_GUIDES['games']"],
  ['src/pages/speak/SpeakCertificatePage.tsx', "SPEAK_GUIDES['certificate']"],
  ['src/pages/WhyEduveltoPage.tsx', "TRUST_GUIDES['why-eduvelto']"],
  ['src/pages/SuggestionsPage.tsx', "TRUST_GUIDES['suggestions']"],
  ['src/pages/SupportPage.tsx', "TRUST_GUIDES['support']"],
  ['src/pages/DisclaimerPage.tsx', "TRUST_GUIDES['disclaimer']"],
  ['src/pages/AccessibilityPage.tsx', "TRUST_GUIDES['accessibility']"],
  ['src/pages/CertificatePolicyPage.tsx', "TRUST_GUIDES['certificate-policy']"],
  ['src/pages/ContactPage.tsx', "TRUST_GUIDES['contact']"],
  ['src/pages/ContentAccuracyPage.tsx', "TRUST_GUIDES['content-accuracy']"],
];

describe('thin lane5 guides', () => {
  it('covers dictionary utility + hub shells', () => {
    expect(Object.keys(DICTIONARY_UTILITY_GUIDES).sort()).toEqual([
      'academic', 'pronunciation', 'specialized', 'submit-word',
      'synonyms', 'translator', 'voice-search', 'word-of-the-day',
    ]);
    expect(Object.keys(HUB_GUIDES).sort()).toEqual([
      'ai-assistant', 'creator', 'custom-paper', 'free-quiz',
      'install', 'omr', 'sports',
    ]);
    expect(Object.keys(SPEAK_GUIDES).sort()).toEqual(['certificate', 'games']);
    expect(Object.keys(TRUST_GUIDES).sort()).toEqual([
      'accessibility', 'certificate-policy', 'contact', 'content-accuracy',
      'disclaimer', 'suggestions', 'support', 'why-eduvelto',
    ]);
    expect(ALL_THIN_LANE5_GUIDES).toHaveLength(25);
  });

  it('each guide adds substantial bn+en text', () => {
    for (const [name, g] of ALL_THIN_LANE5_GUIDES) {
      const bn = thinGuideWordCount([g.headingBn, ...g.paragraphsBn, ...g.bulletsBn].join(' '));
      const en = thinGuideWordCount([g.headingEn, ...g.paragraphsEn, ...g.bulletsEn].join(' '));
      expect(bn, `${name} bn`).toBeGreaterThanOrEqual(110);
      expect(en, `${name} en`).toBeGreaterThanOrEqual(130);
      expect(g.paragraphsBn.length, name).toBe(g.paragraphsEn.length);
      expect(g.bulletsBn.length, name).toBe(g.bulletsEn.length);
    }
  });

  it('guides are unique, not templated copies', () => {
    const bnFirst = ALL_THIN_LANE5_GUIDES.map(([, g]) => g.paragraphsBn[0]);
    const enFirst = ALL_THIN_LANE5_GUIDES.map(([, g]) => g.paragraphsEn[0]);
    expect(new Set(bnFirst).size).toBe(bnFirst.length);
    expect(new Set(enFirst).size).toBe(enFirst.length);
  });

  it('no banned public claims in guide text', () => {
    const all = ALL_THIN_LANE5_GUIDES.flatMap(([, g]) => [
      g.headingBn, g.headingEn, ...g.paragraphsBn, ...g.paragraphsEn,
      ...g.bulletsBn, ...g.bulletsEn,
    ]).join(' ');
    expect(all).not.toMatch(
      /যাচাইকৃত|NEEDS-REVIEW|no upload|browser-processing|আপলোড হয় না|সংরক্ষণ হয় না|কোনো তথ্য সংরক্ষণ/i,
    );
  });

  it('every guide is wired into its page', () => {
    for (const [file, needle] of WIRED) {
      expect(readFileSync(file, 'utf8'), file).toContain(needle);
    }
  });
});
