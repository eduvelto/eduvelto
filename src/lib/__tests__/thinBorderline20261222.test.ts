// Borderline thin-page guard (22 Dec 2026, lane C thin-enrich):
// live prerendered <main> audit of all 2,730 sitemap URLs found
// 0 pages under 300 words and 49 pages at 300-349 words.
// Baselines below are the exact measured Bangla counts (plus
// the one English page, jobs/ntrca/subjects); each addition
// must lift its page to at least 400 main words. The 24 answer
// pages are covered through ANSWER_DEPTH_400, the other 25
// through the borderline guides and the time-converter FAQ.

import { describe, expect, it } from 'vitest';
import {
  ADMISSION_BORDERLINE_GUIDES,
  ALL_BORDERLINE_20261222_GUIDES,
  DICTIONARY_BORDERLINE_GUIDES,
  EDITORIAL_POLICY_BORDERLINE_GUIDE,
  JOB_SUBJECT_BORDERLINE_GUIDES,
  OPPORTUNITY_BORDERLINE_GUIDES,
  PRICING_BORDERLINE_GUIDE,
  SPEAK_GUIDEBOOK_BORDERLINE_GUIDES,
  WORD_SCRAMBLE_BORDERLINE_GUIDE,
} from '../thinBorderline20261222';
import { ANSWER_DEPTH_400 } from '../verifiedAnswersDepth400';
import { verifiedAnswerBySlug } from '../verifiedAnswers';
import { TOOL_GUIDE_SECTIONS } from '../toolsGuides';
import type { ThinGuide } from '../thinLane4Guides';

const words = (parts: string[]) =>
  parts
    .join(' ')
    .split(/\s+/)
    .filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const guideWords = (g: ThinGuide, lang: 'bn' | 'en') =>
  lang === 'bn'
    ? words([g.headingBn, ...g.paragraphsBn, ...g.bulletsBn])
    : words([g.headingEn, ...g.paragraphsEn, ...g.bulletsEn]);

// [page, guide, measured bn baseline]
const GUIDE_PAGES: Array<[string, ThinGuide, number]> = [
  ['bn/jobs/ntrca/subjects', JOB_SUBJECT_BORDERLINE_GUIDES['ntrca'], 308],
  ['bn/jobs/primary-teacher/subjects', JOB_SUBJECT_BORDERLINE_GUIDES['primary-teacher'], 315],
  ['bn/jobs/bank/subjects', JOB_SUBJECT_BORDERLINE_GUIDES['bank'], 317],
  ['bn/jobs/bcs/subjects', JOB_SUBJECT_BORDERLINE_GUIDES['bcs'], 343],
  ['bn/english-course/speak/guidebook/prepositions', SPEAK_GUIDEBOOK_BORDERLINE_GUIDES['prepositions'], 333],
  ['bn/english-course/speak/guidebook/making-comparisons', SPEAK_GUIDEBOOK_BORDERLINE_GUIDES['making-comparisons'], 335],
  ['bn/english-course/speak/guidebook/present-continuous', SPEAK_GUIDEBOOK_BORDERLINE_GUIDES['present-continuous'], 343],
  ['bn/english-course/speak/guidebook/simple-past', SPEAK_GUIDEBOOK_BORDERLINE_GUIDES['simple-past'], 345],
  ['bn/english-course/speak/guidebook/plans-and-future', SPEAK_GUIDEBOOK_BORDERLINE_GUIDES['plans-and-future'], 347],
  ['bn/dictionary/specialized-dictionaries', DICTIONARY_BORDERLINE_GUIDES['specialized'], 334],
  ['bn/dictionary/pronunciation', DICTIONARY_BORDERLINE_GUIDES['pronunciation'], 345],
  ['bn/dictionary/synonyms', DICTIONARY_BORDERLINE_GUIDES['synonyms'], 347],
  ['bn/dictionary/word-of-the-day', DICTIONARY_BORDERLINE_GUIDES['word-of-the-day'], 348],
  ['bn/admissions/gst/a', ADMISSION_BORDERLINE_GUIDES['gst/a'], 336],
  ['bn/admissions/medical/bds', ADMISSION_BORDERLINE_GUIDES['medical/bds'], 344],
  ['bn/admissions/engineering/ckruet', ADMISSION_BORDERLINE_GUIDES['engineering/ckruet'], 347],
  ['bn/admissions/engineering/kuet', ADMISSION_BORDERLINE_GUIDES['engineering/kuet'], 349],
  ['bn/opportunities/upwork', OPPORTUNITY_BORDERLINE_GUIDES['upwork'], 332],
  ['bn/opportunities/google-skillshop', OPPORTUNITY_BORDERLINE_GUIDES['google-skillshop'], 336],
  ['bn/opportunities/kaggle-learn', OPPORTUNITY_BORDERLINE_GUIDES['kaggle-learn'], 342],
  ['bn/editorial-policy', EDITORIAL_POLICY_BORDERLINE_GUIDE, 311],
  ['bn/pricing', PRICING_BORDERLINE_GUIDE, 333],
  ['bn/games/word-scramble', WORD_SCRAMBLE_BORDERLINE_GUIDE, 335],
];

// [slug, measured bn baseline]
const ANSWER_PAGES: Array<[string, number]> = [
  ['what-is-two-factor-authentication', 328],
  ['pay-government-fees-bkash', 332],
  ['apply-uk-student-visa-bangladesh', 336],
  ['spot-phishing-email', 336],
  ['why-is-ocean-blue', 337],
  ['why-is-sky-blue', 339],
  ['delete-personal-data-website-app', 340],
  ['how-are-rainbows-formed', 340],
  ['translate-ai', 340],
  ['how-many-weeks-in-year', 342],
  ['take-screenshot-windows', 343],
  ['use-chatgpt-write-cv-cover-letter', 343],
  ['protect-personal-data-using-ai', 344],
  ['what-is-tin-certificate', 344],
  ['interview-weaknesses', 345],
  ['open-bkash-account', 345],
  ['write-leave-application-school-office', 345],
  ['how-is-honey-made', 346],
  ['write-genuine-student-requirement-australia', 347],
  ['apostille-document-bangladesh', 348],
  ['use-google-gemini-google-docs-sheets', 348],
  ['get-e-tin-certificate-online', 349],
  ['govt-job-age-limit', 349],
  ['why-does-ice-float-water', 349],
];

describe('thinBorderline20261222', () => {
  it('covers exactly the 49 borderline pages', () => {
    // 23 guide pages + en/jobs/ntrca/subjects (same guide) +
    // 24 answers + bn/tools/time-converter = 49.
    expect(GUIDE_PAGES).toHaveLength(23);
    expect(ANSWER_PAGES).toHaveLength(24);
    expect(Object.keys(ANSWER_DEPTH_400)).toHaveLength(24);
    expect(ALL_BORDERLINE_20261222_GUIDES).toHaveLength(23);
  });

  it('lifts every guide page past 400 main words (bn, and en ntrca)', () => {
    for (const [page, guide, bn] of GUIDE_PAGES) {
      expect(guide, page).toBeTruthy();
      expect(bn + guideWords(guide, 'bn'), `${page} bn`).toBeGreaterThanOrEqual(400);
      expect(guideWords(guide, 'en'), `${page} en guide`).toBeGreaterThanOrEqual(100);
    }
    // The one English borderline page measured 341 words.
    expect(341 + guideWords(JOB_SUBJECT_BORDERLINE_GUIDES['ntrca'], 'en')).toBeGreaterThanOrEqual(400);
  });

  it('lifts every answer page past 400 main words (bn)', () => {
    for (const [slug, bn] of ANSWER_PAGES) {
      const depth = ANSWER_DEPTH_400[slug];
      expect(depth, slug).toBeTruthy();
      expect(bn + words(depth.bn), `${slug} bn`).toBeGreaterThanOrEqual(400);
      expect(words(depth.en), `${slug} en addition`).toBeGreaterThanOrEqual(90);
      const answer = verifiedAnswerBySlug(slug);
      expect(answer, slug).toBeTruthy();
      expect(answer!.answerBn[answer!.answerBn.length - 1]).toBe(depth.bn[0]);
      expect(answer!.answerEn[answer!.answerEn.length - 1]).toBe(depth.en[0]);
    }
  });

  it('time-converter guide carries the new FAQ within the FAQ cap', () => {
    const sections = TOOL_GUIDE_SECTIONS['time-converter'];
    expect(sections.bn.faq.length).toBeLessThanOrEqual(6);
    expect(sections.en.faq.length).toBeLessThanOrEqual(6);
    const addedBn = sections.bn.faq[sections.bn.faq.length - 1];
    // Measured baseline 342 bn main words.
    expect(342 + words([addedBn.q, addedBn.a])).toBeGreaterThanOrEqual(400);
  });

  it('guides are original, digit-free and label-free', () => {
    const seen = new Set<string>();
    for (const guide of ALL_BORDERLINE_20261222_GUIDES) {
      const all = [
        guide.headingBn, guide.headingEn,
        ...guide.paragraphsBn, ...guide.paragraphsEn,
        ...guide.bulletsBn, ...guide.bulletsEn,
      ].join(' ');
      expect(all).not.toMatch(/[0-9০-৯]/);
      expect(all).not.toMatch(/যাচাইকৃত|NEEDS-REVIEW/i);
      expect(seen.has(guide.paragraphsBn[0])).toBe(false);
      seen.add(guide.paragraphsBn[0]);
      expect(guide.paragraphsBn).toHaveLength(guide.paragraphsEn.length);
      expect(guide.bulletsBn).toHaveLength(guide.bulletsEn.length);
    }
    const answerSeen = new Set<string>();
    for (const depth of Object.values(ANSWER_DEPTH_400)) {
      expect(answerSeen.has(depth.bn[0])).toBe(false);
      answerSeen.add(depth.bn[0]);
      expect(depth.bn).toHaveLength(depth.en.length);
    }
  });
});
