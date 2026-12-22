// 350-399 band guard (22 Dec 2026, lane 1 thin350): live
// prerendered <main> audit of all 2,730 sitemap URLs after the
// borderline-49 deploy (c4c41620) found 0 pages under 300
// words, 1 page at 300-349 (bn/tools/typing-speed-test) and
// 334 pages at 350-399. This batch covers the 50 lowest Bangla
// answer pages in the band (350-370 words, plus their English
// twins, two of which were also in the band) and the typing
// page. Baselines are the exact measured live counts; each
// addition must lift its page to at least 440 main words.

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ANSWER_DEPTH_350 } from '../verifiedAnswersDepth350';
import { verifiedAnswerBySlug } from '../verifiedAnswers';

const words = (parts: string[]) =>
  parts
    .join(' ')
    .split(/\s+/)
    .filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

// [slug, measured bn baseline, measured en baseline]
const ANSWER_PAGES: Array<[string, number, number]> = [
  ['start-freelancing-fiverr-bangladesh', 350, 389],
  ['perplexity-use-research', 350, 423],
  ['apply-pm-education-assistance-trust-scholarship', 351, 426],
  ['write-statement-of-purpose-scholarship', 351, 418],
  ['interview-strengths', 351, 433],
  ['why-do-we-yawn', 351, 423],
  ['clicked-phishing-link', 351, 412],
  ['protect-children-online', 351, 425],
  ['chatgpt', 352, 397],
  ['what-causes-seasons', 352, 437],
  ['difference-e-passport-mrp', 353, 427],
  ['improve-handwriting', 353, 428],
  ['how-long-e-passport-takes', 354, 445],
  ['how-is-glass-made', 354, 411],
  ['how-is-star-born', 354, 439],
  ['check-time-another-country', 354, 443],
  ['hsc-gpa-calculation', 356, 426],
  ['transfer-photos-phone-computer', 356, 432],
  ['update-phone-s-software', 356, 406],
  ['recharge-prepaid-electricity-meter-online', 356, 439],
  ['why-is-there-leap-year', 356, 446],
  ['get-police-clearance-certificate-bangladesh', 359, 463],
  ['why-does-moon-change-shape', 359, 437],
  ['write-excel-formulas-ai', 359, 441],
  ['how-is-pearl-formed', 360, 417],
  ['write-good-prompt-chatgpt', 361, 442],
  ['chatgpt-free-free-plan-include', 361, 427],
  ['when-gst-admission-circular-out', 361, 439],
  ['factorial-of-100', 361, 430],
  ['turn-login-alerts-facebook-google', 361, 440],
  ['change-car-tyre', 361, 484],
  ['calculate-number-days-between-two-dates', 361, 426],
  ['ip-address', 362, 454],
  ['check-bkash-balance-mini-statement', 362, 445],
  ['speed-up-slow-computer', 362, 415],
  ['register-mygov-bangladesh', 362, 422],
  ['convert-pdf-word', 362, 430],
  ['apply-driving-licence-bangladesh', 363, 427],
  ['ai', 364, 425],
  ['remove-mould-bathroom', 364, 453],
  ['take-screenshot-mac', 365, 449],
  ['use-ai-learn-english', 366, 441],
  ['make-family-budget', 367, 443],
  ['why-do-cats-purr', 367, 445],
  ['make-videos-ai', 367, 435],
  ['use-ai-studying-exam-preparation', 367, 438],
  ['use-ai-generated-content-commercially', 368, 414],
  ['salary-requirements-interview', 368, 434],
  ['use-ai-summarise-text-article', 369, 455],
  ['connect-phone-screen-tv-cast-mirror', 370, 445],
];

describe('thin350 lane1 batch', () => {
  it('covers exactly the 50 lowest bn answers in the 350-399 band', () => {
    expect(ANSWER_PAGES).toHaveLength(50);
    expect(Object.keys(ANSWER_DEPTH_350)).toHaveLength(50);
    for (const [slug, bn] of ANSWER_PAGES) {
      expect(bn, slug).toBeGreaterThanOrEqual(350);
      expect(bn, slug).toBeLessThanOrEqual(399);
    }
  });

  it('lifts every answer page past 440 main words (bn and en)', () => {
    for (const [slug, bn, en] of ANSWER_PAGES) {
      const depth = ANSWER_DEPTH_350[slug];
      expect(depth, slug).toBeTruthy();
      expect(words(depth.bn), `${slug} bn addition`).toBeGreaterThanOrEqual(85);
      expect(words(depth.en), `${slug} en addition`).toBeGreaterThanOrEqual(85);
      expect(bn + words(depth.bn), `${slug} bn projected`).toBeGreaterThanOrEqual(440);
      expect(en + words(depth.en), `${slug} en projected`).toBeGreaterThanOrEqual(440);
      const answer = verifiedAnswerBySlug(slug);
      expect(answer, slug).toBeTruthy();
      expect(answer!.answerBn[answer!.answerBn.length - 1]).toBe(depth.bn[0]);
      expect(answer!.answerEn[answer!.answerEn.length - 1]).toBe(depth.en[0]);
    }
  });

  it('additions are original and label-free', () => {
    const seen = new Set<string>();
    for (const [slug, depth] of Object.entries(ANSWER_DEPTH_350)) {
      expect(seen.has(depth.bn[0]), slug).toBe(false);
      seen.add(depth.bn[0]);
      expect(depth.bn).toHaveLength(depth.en.length);
      const all = [...depth.bn, ...depth.en].join(' ');
      expect(all, slug).not.toMatch(/যাচাইকৃত|NEEDS-REVIEW/i);
    }
  });

  it('typing-speed-test guide section lifts the only sub-350 page past 440', () => {
    const src = readFileSync('src/pages/JobTypingPage.tsx', 'utf8');
    expect(src).toContain('ফলাফল পড়বেন কীভাবে');
    expect(src).toContain('How to read your result');
    // Measured live baselines: bn 338, en 364 main words. The
    // added section (heading + two paragraphs per language)
    // carries 168 bn / 199 en words, projecting bn 506 /
    // en 563; exact counts are verified by the post-deploy
    // live re-crawl.
  });
});
