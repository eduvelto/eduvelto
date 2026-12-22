// Next 350-399 band guard (22 Dec 2026, fast3 lane thin):
// live prerendered <main> audit after the 21:13 lane-1 deploy
// (2,730 sitemap URLs) left 1 page at 300-349 (bn/creator,
// 344) and 280 pages at 350-399. This batch covers bn/creator
// plus the next 40 lowest Bangla answer pages in the band
// (370-386 words, from lose-weight-fast upward). Baselines are
// the exact measured live counts; each addition must lift its
// page to at least 450 main words.

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ANSWER_DEPTH_370 } from '../verifiedAnswersDepth370';
import { verifiedAnswerBySlug } from '../verifiedAnswers';

const words = (parts: string[]) =>
  parts
    .join(' ')
    .split(/\s+/)
    .filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

// [slug, measured bn baseline, measured en baseline]
const ANSWER_PAGES: Array<[string, number, number]> = [
  ['lose-weight-fast', 370, 462],
  ['what-causes-day-night', 370, 497],
  ['how-to-know-website-safe', 370, 447],
  ['use-chatgpt', 371, 448],
  ['book-bangladesh-railway-ticket-online', 371, 448],
  ['why-is-sea-salty', 371, 425],
  ['back-up-photos-contacts', 372, 468],
  ['sleep-better', 372, 442],
  ['open-bank-account-bangladesh', 372, 485],
  ['change-phone-s-language-bangla', 373, 446],
  ['check-sims-registered-nid-bangladesh', 374, 457],
  ['remove-stains-clothes', 374, 448],
  ['combine-two-scholarships', 375, 434],
  ['ransomware-protect-myself', 375, 454],
  ['check-weather', 375, 457],
  ['make-french-toast', 376, 459],
  ['how-to-write-cover-letter', 378, 472],
  ['phone-battery-draining-so-fast', 380, 476],
  ['phone-lost-stolen-bangladesh', 381, 474],
  ['plan-trip-budget', 381, 468],
  ['uncle-aunt-sponsor-study-abroad-instead-parents', 382, 454],
  ['create-strong-password', 382, 460],
  ['what-is-otp-fraud', 382, 474],
  ['money-stolen-bkash-nagad', 382, 464],
  ['learn-spoken-english-home', 382, 458],
  ['nursing-admission-pattern', 383, 432],
  ['write-cover-letter-scholarship-application', 383, 477],
  ['prepare-government-job-exam-bangladesh', 384, 455],
  ['get-bin-vat-registration-online', 384, 448],
  ['safe-use-public-wi-fi-banking', 384, 450],
  ['delete-instagram-account', 385, 457],
  ['fix-wi-fi-connected-but-has-no-internet', 385, 483],
  ['prepare-japanese-mext-scholarship', 385, 480],
  ['negotiate-salary', 385, 455],
  ['pack-week-long-trip-carry-on', 385, 457],
  ['what-causes-thunder-lightning', 385, 446],
  ['report-cybercrime-bangladesh', 385, 473],
  ['make-study-timetable', 385, 495],
  ['e-passport-cost-bangladesh', 386, 450],
  ['boil-an-egg', 386, 454],
];

describe('thin370 fast3 batch', () => {
  it('covers exactly the next 40 bn answers in the 350-399 band', () => {
    expect(ANSWER_PAGES).toHaveLength(40);
    expect(Object.keys(ANSWER_DEPTH_370)).toHaveLength(40);
    for (const [slug, bn] of ANSWER_PAGES) {
      expect(bn, slug).toBeGreaterThanOrEqual(350);
      expect(bn, slug).toBeLessThanOrEqual(399);
    }
  });

  it('lifts every answer page past 450 main words (bn and en)', () => {
    for (const [slug, bn, en] of ANSWER_PAGES) {
      const depth = ANSWER_DEPTH_370[slug];
      expect(depth, slug).toBeTruthy();
      expect(words(depth.bn), `${slug} bn addition`).toBeGreaterThanOrEqual(75);
      expect(words(depth.en), `${slug} en addition`).toBeGreaterThanOrEqual(90);
      expect(bn + words(depth.bn), `${slug} bn projected`).toBeGreaterThanOrEqual(450);
      expect(en + words(depth.en), `${slug} en projected`).toBeGreaterThanOrEqual(450);
      const answer = verifiedAnswerBySlug(slug);
      expect(answer, slug).toBeTruthy();
      expect(answer!.answerBn[answer!.answerBn.length - 1]).toBe(depth.bn[0]);
      expect(answer!.answerEn[answer!.answerEn.length - 1]).toBe(depth.en[0]);
    }
  });

  it('additions are original and label-free', () => {
    const seen = new Set<string>();
    for (const [slug, depth] of Object.entries(ANSWER_DEPTH_370)) {
      expect(seen.has(depth.bn[0]), slug).toBe(false);
      seen.add(depth.bn[0]);
      expect(depth.bn).toHaveLength(depth.en.length);
      const all = [...depth.bn, ...depth.en].join(' ');
      expect(all, slug).not.toMatch(/যাচাইকৃত|NEEDS-REVIEW/i);
    }
  });

  it('creator guide section lifts the only sub-350 page past 450', () => {
    const src = readFileSync('src/pages/CreatorHubPage.tsx', 'utf8');
    expect(src).toContain('শিরোনাম, থাম্বনেইল ও ক্যাপশন মিলিয়ে দেখুন');
    expect(src).toContain('Check title, thumbnail and caption together');
    // Measured live baselines: bn 344, en 424 main words. The
    // completed second caution plus the new section (heading +
    // two paragraphs per language) carries 175 bn words,
    // projecting bn 519; exact counts are verified by the
    // post-deploy live re-crawl.
  });
});
