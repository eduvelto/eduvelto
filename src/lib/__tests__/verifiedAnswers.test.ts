// Verified Answers Hub data invariants (Day 4, 1 Dec 2026).
//
// Every answer must carry a real official source link + verification
// date, resolve through the Pages Function matcher, and link only to
// answers that exist. The matcher slug set in functions/[[path]].js
// must stay in parity with this data file — asserted here through
// isKnownRoute behaviour, not by importing the (unexported) set.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { NOINDEX_THIN_ANSWER_PATHS } from '../seo';
import { ANSWER_DEPTH_LANE2 } from '../verifiedAnswersLane2';
import { ANSWER_DEPTH_300 } from '../verifiedAnswersDepth300';
import { isKnownRoute } from '../../../functions/[[path]].js';
import {
  VERIFIED_ANSWERS,
  VERIFIED_ANSWERS_ROUTES,
  verifiedAnswerBySlug,
  verifiedAnswerPath,
} from '../verifiedAnswers';

describe('Verified Answers Hub data', () => {
  it('has unique slugs and resolves every route', () => {
    const slugs = VERIFIED_ANSWERS.map((a) => a.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(VERIFIED_ANSWERS_ROUTES).toContain('/answers');
    for (const a of VERIFIED_ANSWERS) {
      expect(VERIFIED_ANSWERS_ROUTES).toContain(verifiedAnswerPath(a.slug));
      expect(verifiedAnswerBySlug(a.slug)).toBe(a);
    }
    expect(verifiedAnswerBySlug('no-such-answer')).toBeUndefined();
  });

  it('every answer has a direct answer, source link and verification date', () => {
    for (const a of VERIFIED_ANSWERS) {
      expect(a.questionBn.trim().length).toBeGreaterThan(0);
      expect(a.questionEn.trim().length).toBeGreaterThan(0);
      expect(a.answerBn.length).toBeGreaterThanOrEqual(1);
      expect(a.answerEn.length).toBeGreaterThanOrEqual(1);
      expect(a.answerBn[0].trim().length).toBeGreaterThan(0);
      expect(a.answerEn[0].trim().length).toBeGreaterThan(0);
      expect(a.sourceNameBn.trim().length).toBeGreaterThan(0);
      expect(a.sourceNameEn.trim().length).toBeGreaterThan(0);
      expect(a.sourceUrl).toMatch(/^https:\/\//);
      expect(a.verifiedDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Number.isNaN(Date.parse(a.verifiedDate))).toBe(false);
    }
  });

  it('every related slug resolves to a real answer', () => {
    for (const a of VERIFIED_ANSWERS) {
      for (const rel of a.relatedSlugs) {
        expect(verifiedAnswerBySlug(rel)).toBeDefined();
        expect(rel).not.toBe(a.slug);
      }
    }
  });

  it('every answer route is known to the Pages Function matcher (parity)', () => {
    expect(isKnownRoute('/bn/answers')).toBe(true);
    for (const a of VERIFIED_ANSWERS) {
      expect(isKnownRoute(`/bn${verifiedAnswerPath(a.slug)}`)).toBe(true);
      expect(isKnownRoute(`/en${verifiedAnswerPath(a.slug)}`)).toBe(true);
    }
    expect(isKnownRoute('/bn/answers/no-such-answer')).toBe(false);
  });

  it('the 16 thinnest answers (20 Dec 2026 batch) carry depth in both languages', () => {
    // Measured <300 visible words in prerendered bn HTML on
    // 20 Dec 2026; each gained an original second paragraph +
    // a 3-row details list (bn/en). Guard against regression.
    const enriched = [
      'factorial-of-100', 'what-causes-day-night', 'how-are-rainbows-formed',
      'what-causes-rain', 'why-is-sky-blue', 'why-is-ocean-blue',
      'get-e-tin-certificate-online', 'how-many-weeks-in-year',
      'update-phone-s-software', 'register-mygov-bangladesh', 'chatgpt',
      'how-is-honey-made', 'what-causes-seasons', 'how-is-glass-made',
      'how-is-pearl-formed', 'take-screenshot-windows',
    ];
    for (const slug of enriched) {
      const a = verifiedAnswerBySlug(slug);
      expect(a, slug).toBeDefined();
      expect(a!.answerBn.length, slug).toBeGreaterThanOrEqual(2);
      expect(a!.answerEn.length, slug).toBeGreaterThanOrEqual(2);
      expect(a!.details?.length ?? 0, slug).toBeGreaterThanOrEqual(3);
    }
  });

  it('the 58 thin answers (21 Dec 2026 batch) carry depth in both languages', () => {
    // Measured <150 main-content words live on 21 Dec 2026; each
    // gained 3 original paragraphs per language + 2 detail rows.
    const enriched = [
      'du-ka-unit-pattern', 'nursing-admission-pattern', 'ssc-gpa-calculation',
      'hsc-gpa-calculation', 'ip-address', 'take-screenshot-mac',
      'delete-instagram-account', 'recover-gmail-account-forgot-password', 'free-up-storage-space-phone',
      'phone-battery-draining-so-fast', 'fix-wi-fi-connected-but-has-no-internet', 'transfer-photos-phone-computer',
      'check-sims-registered-nid-bangladesh', 'check-bkash-balance-mini-statement', 'speed-up-slow-computer',
      'back-up-photos-contacts', 'connect-phone-screen-tv-cast-mirror', 'change-phone-s-language-bangla',
      'ai', 'use-chatgpt', 'write-good-prompt-chatgpt',
      'use-ai-summarise-text-article', 'chatgpt-free-free-plan-include', 'interview-strengths',
      'interview-weaknesses', 'how-long-e-passport-takes', 'get-police-clearance-certificate-bangladesh',
      'what-is-tin-certificate', 'apply-driving-licence-bangladesh', 'difference-e-passport-mrp',
      'file-income-tax-return-online-bangladesh', 'tax-free-income-limit-bangladesh', 'pay-land-development-tax-online',
      'check-land-record-khatian-online', 'apply-land-mutation-online', 'pay-government-fees-bkash',
      'check-electricity-bill-online-bangladesh', 'check-nid-status-online', 'get-duplicate-nid-lost',
      'last-date-income-tax-return-without-penalty', 'tie-a-tie', 'boil-an-egg',
      'make-pancakes', 'make-french-toast', 'check-if-egg-fresh',
      'save-money-everyday-expenses', 'what-causes-thunder-lightning', 'why-is-sea-salty',
      'why-does-moon-change-shape', 'why-do-we-dream', 'why-does-ice-float-water',
      'what-causes-day-night', 'why-is-there-leap-year', 'how-is-star-born',
      'why-do-we-yawn', 'why-do-cats-purr', 'factorial-of-100',
      'check-weather',
    ];
    expect(enriched).toHaveLength(58);
    for (const slug of enriched) {
      const a = verifiedAnswerBySlug(slug);
      expect(a, slug).toBeDefined();
      expect(a!.answerBn.length, slug).toBeGreaterThanOrEqual(4);
      expect(a!.answerEn.length, slug).toBeGreaterThanOrEqual(4);
      expect(a!.details?.length ?? 0, slug).toBeGreaterThanOrEqual(2);
    }
  });

  it('thin/weak noindex set is in parity across seo, prerender and Function (lane D, 21 Dec 2026)', () => {
    // Full-corpus audit of all 209 answers (word count + source
    // quality): 41 clearly thin/weak-source answers are noindex,
    // follow + out of sitemap; the 10 useful borderline answers
    // below were enriched instead and must stay indexable.
    expect(NOINDEX_THIN_ANSWER_PATHS.size).toBe(41);
    for (const path of NOINDEX_THIN_ANSWER_PATHS) {
      expect(verifiedAnswerBySlug(path.replace('/answers/', '')), path).toBeDefined();
    }
    const prerender = readFileSync(join(process.cwd(), 'scripts', 'prerender.mjs'), 'utf8');
    const fn = readFileSync(join(process.cwd(), 'functions', '[[path]].js'), 'utf8');
    for (const path of NOINDEX_THIN_ANSWER_PATHS) {
      expect(prerender, path).toContain(`'${path}',`);
      expect(fn, path).toContain(`bare === '${path}'`);
    }
    const enriched = [
      'bcs-preliminary-pattern', 'how-to-know-website-safe',
      'delete-personal-data-website-app', 'perplexity-use-research',
      'ntrca-preliminary-pattern', 'medical-admission-pattern',
      'primary-teacher-exam-pattern', 'bank-job-exam-pattern',
      'apply-uk-student-visa-bangladesh', 'apostille-document-bangladesh',
    ];
    for (const slug of enriched) {
      expect(NOINDEX_THIN_ANSWER_PATHS.has(`/answers/${slug}`), slug).toBe(false);
      const a = verifiedAnswerBySlug(slug)!;
      const words = (parts: string[]) => parts.join(' ').split(/\s+/).filter(Boolean).length;
      const bnAll = words([...a.answerBn, ...(a.details ?? []).map((d) => d.labelBn + ' ' + d.valueBn), a.warningBn ?? '', a.uncertaintyBn ?? '']);
      const enAll = words([...a.answerEn, ...(a.details ?? []).map((d) => d.labelEn + ' ' + d.valueEn), a.warningEn ?? '', a.uncertaintyEn ?? '']);
      expect(bnAll, slug).toBeGreaterThanOrEqual(160);
      expect(enAll, slug).toBeGreaterThanOrEqual(160);
    }
    // Perplexity source upgraded from a pricing blog to the
    // official help center in the same audit.
    expect(verifiedAnswerBySlug('perplexity-use-research')!.sourceUrl).toContain('perplexity.ai/help-center');
  });

  it('the 35 thinnest indexable answers (22 Dec 2026 batch) carry depth in both languages', () => {
    // Measured on 22 Dec 2026: these 35 were the only indexable
    // answers under 150 Bangla main-content words (110-149, incl.
    // question/details/warning/uncertainty). Each gained one
    // original practical paragraph per language, plus a 3-row
    // details list where it had none — now >=201 bn / >=216 en
    // words, and no indexable answer is under 150 in either
    // language. Guard against regression.
    const enriched = [
      'book-bangladesh-railway-ticket-online', 'clicked-phishing-link',
      'check-time-another-country', 'phone-lost-stolen-bangladesh',
      'register-mygov-bangladesh', 'what-causes-rain', 'why-is-ocean-blue',
      'get-e-tin-certificate-online', 'why-is-sky-blue',
      'when-gst-admission-circular-out',
      'calculate-number-days-between-two-dates',
      'use-ai-generated-content-commercially',
      'uncle-aunt-sponsor-study-abroad-instead-parents',
      'turn-login-alerts-facebook-google', 'salary-requirements-interview',
      'get-bin-vat-registration-online', 'remove-stains-clothes',
      'convert-pdf-word', 'how-is-honey-made', 'vpn-should-i-use-one',
      'chatgpt', 'how-is-glass-made', 'combine-two-scholarships',
      'update-phone-s-software', 'negotiate-salary',
      'take-screenshot-windows', 'how-to-write-cover-letter',
      'make-family-budget', 'sleep-better', 'how-is-pearl-formed',
      'safe-use-public-wi-fi-banking',
      'requirements-commonwealth-scholarship', 'lose-weight-fast',
      'what-causes-seasons', 'create-strong-password',
    ];
    expect(enriched).toHaveLength(35);
    const words = (parts: string[]) => parts.join(' ').split(/\s+/).filter(Boolean).length;
    for (const slug of enriched) {
      const a = verifiedAnswerBySlug(slug);
      expect(a, slug).toBeDefined();
      expect(NOINDEX_THIN_ANSWER_PATHS.has(`/answers/${slug}`), slug).toBe(false);
      const bnAll = words([a!.questionBn, ...a!.answerBn, ...(a!.details ?? []).flatMap((d) => [d.labelBn, d.valueBn]), a!.warningBn ?? '', a!.uncertaintyBn ?? '']);
      const enAll = words([a!.questionEn, ...a!.answerEn, ...(a!.details ?? []).flatMap((d) => [d.labelEn, d.valueEn]), a!.warningEn ?? '', a!.uncertaintyEn ?? '']);
      expect(bnAll, slug).toBeGreaterThanOrEqual(200);
      expect(enAll, slug).toBeGreaterThanOrEqual(200);
      expect(a!.details?.length ?? 0, slug).toBeGreaterThanOrEqual(3);
    }
  });

  it('the next 12 thinnest indexable answers (22 Dec 2026 audit) carry depth in both languages', () => {
    // Remaining-thin audit 22 Dec 2026: after the 35-answer batch
    // above, these 12 were the thinnest indexable answers left
    // (150-171 Bangla words incl. question/details/warning/
    // uncertainty, none with a details list). Each gained one
    // original practical paragraph per language plus a 3-row
    // details list. No noindex/sitemap change (AdSense review).
    const enriched = [
      'pack-week-long-trip-carry-on', 'remove-mould-bathroom',
      'report-cybercrime-bangladesh', 'ransomware-protect-myself',
      'plan-trip-budget', 'prepare-japanese-mext-scholarship',
      'daad-scholarship-germany', 'check-password-has-leaked',
      'stop-spam-calls-messages', 'learn-spoken-english-home',
      'get-birth-certificate-online-bangladesh',
      'write-cover-letter-scholarship-application',
    ];
    expect(enriched).toHaveLength(12);
    const words = (parts: string[]) => parts.join(' ').split(/\s+/).filter(Boolean).length;
    for (const slug of enriched) {
      const a = verifiedAnswerBySlug(slug);
      expect(a, slug).toBeDefined();
      expect(NOINDEX_THIN_ANSWER_PATHS.has(`/answers/${slug}`), slug).toBe(false);
      const bnAll = words([a!.questionBn, ...a!.answerBn, ...(a!.details ?? []).flatMap((d) => [d.labelBn, d.valueBn]), a!.warningBn ?? '', a!.uncertaintyBn ?? '']);
      const enAll = words([a!.questionEn, ...a!.answerEn, ...(a!.details ?? []).flatMap((d) => [d.labelEn, d.valueEn]), a!.warningEn ?? '', a!.uncertaintyEn ?? '']);
      expect(bnAll, slug).toBeGreaterThanOrEqual(215);
      expect(enAll, slug).toBeGreaterThanOrEqual(230);
      expect(a!.details?.length ?? 0, slug).toBeGreaterThanOrEqual(3);
    }
  });


  it('the next 48 thinnest indexable answers (22 Dec 2026 lane 1) carry depth in both languages', () => {
    // Remaining-thin audit 22 Dec 2026: after the 35 + 12 batches
    // above, these 48 were the thinnest indexable answers left
    // (165-214 Bangla words incl. question/details/warning/
    // uncertainty). Each gained one original practical paragraph
    // per language plus practical detail rows — now >=248 bn /
    // >=284 en words, and only one indexable answer remains under
    // 215 Bangla words. No noindex/sitemap change (AdSense review).
    const enriched = [
      'govt-job-age-limit', 'make-study-timetable', 'convert-bangla-date-english-date',
      'write-job-application-bangla', 'apply-dutch-bangla-bank-scholarship', 'e-passport-cost-bangladesh',
      'primary-teacher-exam-pattern', 'ntrca-preliminary-pattern', 'resign-from-job-properly',
      'recover-hacked-gmail-account', 'receive-remittance-bangladesh', 'spot-fake-job-offer-freelancing-scam',
      'write-professional-email-ai', 'check-whether-ai-answer-correct', 'money-stolen-bkash-nagad',
      'find-qibla-direction', 'medical-admission-pattern', 'write-cv-first-job',
      'bangladeshi-banks-give-education-loans-studying-abroad', 'check-ssc-hsc-result-online-bangladesh', 'recover-hacked-facebook-account',
      'start-small-business-bangladesh', 'bank-job-exam-pattern', 'apostille-document-bangladesh',
      'apply-uk-student-visa-bangladesh', 'spot-phishing-email', 'what-is-otp-fraud',
      'apply-pm-education-assistance-trust-scholarship', 'documents-needed-student-visa', 'write-statement-of-purpose-scholarship',
      'convert-units-kg-pounds-km-miles', 'open-bkash-account', 'what-causes-rain',
      'set-up-new-wi-fi-router-home', 'open-bank-account-bangladesh', 'start-freelancing-fiverr-bangladesh',
      'why-is-sky-blue', 'protect-children-online', 'translate-ai',
      'nvr-seal', 'write-genuine-student-requirement-australia', 'what-is-two-factor-authentication',
      'prepare-government-job-exam-bangladesh', 'how-are-rainbows-formed', 'protect-personal-data-using-ai',
      'why-is-ocean-blue', 'correct-mistake-nid', 'get-e-tin-certificate-online',
    ];
    expect(enriched).toHaveLength(48);
    const words = (parts: string[]) => parts.join(' ').split(/\s+/).filter(Boolean).length;
    for (const slug of enriched) {
      const a = verifiedAnswerBySlug(slug);
      expect(a, slug).toBeDefined();
      expect(NOINDEX_THIN_ANSWER_PATHS.has(`/answers/${slug}`), slug).toBe(false);
      const bnAll = words([a!.questionBn, ...a!.answerBn, ...(a!.details ?? []).flatMap((d) => [d.labelBn, d.valueBn]), a!.warningBn ?? '', a!.uncertaintyBn ?? '']);
      const enAll = words([a!.questionEn, ...a!.answerEn, ...(a!.details ?? []).flatMap((d) => [d.labelEn, d.valueEn]), a!.warningEn ?? '', a!.uncertaintyEn ?? '']);
      expect(bnAll, slug).toBeGreaterThanOrEqual(240);
      expect(enAll, slug).toBeGreaterThanOrEqual(280);
      expect(a!.details?.length ?? 0, slug).toBeGreaterThanOrEqual(3);
    }
  });

  it('the 39 thinnest indexable answers (22 Dec 2026 lane 2) clear 300 words in both languages', () => {
    // Audit at HEAD 02d31a47: 168 indexable answers, 94 under 300
    // Bangla main-content words, 39 under 250 (1 under 215). Lane 2
    // adds one original page-specific paragraph per language to
    // those 39; five entries replace a near-duplicate restatement
    // paragraph instead of appending. After: no indexable answer
    // under 250 Bangla words, 55 remain at 250-299.
    const slugs = Object.keys(ANSWER_DEPTH_LANE2);
    expect(slugs).toHaveLength(39);
    expect(slugs.filter((slug) => ANSWER_DEPTH_LANE2[slug].replaceIndex !== undefined)).toHaveLength(5);
    const words = (parts: string[]) => parts.join(' ').split(/\s+/).filter(Boolean).length;
    const addedBn: string[] = [];
    const addedEn: string[] = [];
    for (const slug of slugs) {
      const a = verifiedAnswerBySlug(slug);
      expect(a, slug).toBeDefined();
      expect(NOINDEX_THIN_ANSWER_PATHS.has(`/answers/${slug}`), slug).toBe(false);
      const bnAll = words([a!.questionBn, ...a!.answerBn, ...(a!.details ?? []).flatMap((d) => [d.labelBn, d.valueBn]), a!.warningBn ?? '', a!.uncertaintyBn ?? '']);
      const enAll = words([a!.questionEn, ...a!.answerEn, ...(a!.details ?? []).flatMap((d) => [d.labelEn, d.valueEn]), a!.warningEn ?? '', a!.uncertaintyEn ?? '']);
      expect(bnAll, slug).toBeGreaterThanOrEqual(300);
      expect(enAll, slug).toBeGreaterThanOrEqual(300);
      addedBn.push(...ANSWER_DEPTH_LANE2[slug].bn);
      addedEn.push(...ANSWER_DEPTH_LANE2[slug].en);
    }
    // No filler repetition: every added paragraph is unique.
    expect(new Set(addedBn).size).toBe(addedBn.length);
    expect(new Set(addedEn).size).toBe(addedEn.length);
    for (const a of VERIFIED_ANSWERS) {
      if (NOINDEX_THIN_ANSWER_PATHS.has(`/answers/${a.slug}`)) continue;
      const bnAll = words([a.questionBn, ...a.answerBn, ...(a.details ?? []).flatMap((d) => [d.labelBn, d.valueBn]), a.warningBn ?? '', a.uncertaintyBn ?? '']);
      expect(bnAll, a.slug).toBeGreaterThanOrEqual(250);
    }
  });

  it('the remaining 55 indexable answers (22 Dec 2026, 300-word round) clear 300 words in both languages', () => {
    // Audit after commit 459f4af4: 168 indexable answers, 55 at
    // 250-299 Bangla main-content words, 8 of them also under 300
    // English words. This round adds one original page-specific
    // paragraph per language to those 55; two entries replace a
    // near-duplicate restatement paragraph instead of appending.
    // After: no indexable answer under 300 words in either
    // language. The 41 noindex answers are untouched (weak
    // sources; no indexation change during the AdSense review).
    const slugs = Object.keys(ANSWER_DEPTH_300);
    expect(slugs).toHaveLength(55);
    expect(slugs.filter((slug) => ANSWER_DEPTH_300[slug].replaceIndex !== undefined)).toHaveLength(2);
    const words = (parts: string[]) => parts.join(' ').split(/\s+/).filter(Boolean).length;
    const addedBn: string[] = [];
    const addedEn: string[] = [];
    for (const slug of slugs) {
      const a = verifiedAnswerBySlug(slug);
      expect(a, slug).toBeDefined();
      expect(NOINDEX_THIN_ANSWER_PATHS.has(`/answers/${slug}`), slug).toBe(false);
      const bnAll = words([a!.questionBn, ...a!.answerBn, ...(a!.details ?? []).flatMap((d) => [d.labelBn, d.valueBn]), a!.warningBn ?? '', a!.uncertaintyBn ?? '']);
      const enAll = words([a!.questionEn, ...a!.answerEn, ...(a!.details ?? []).flatMap((d) => [d.labelEn, d.valueEn]), a!.warningEn ?? '', a!.uncertaintyEn ?? '']);
      expect(bnAll, slug).toBeGreaterThanOrEqual(300);
      expect(enAll, slug).toBeGreaterThanOrEqual(300);
      addedBn.push(...ANSWER_DEPTH_300[slug].bn);
      addedEn.push(...ANSWER_DEPTH_300[slug].en);
    }
    // No filler repetition: every added paragraph is unique.
    expect(new Set(addedBn).size).toBe(addedBn.length);
    expect(new Set(addedEn).size).toBe(addedEn.length);
    for (const a of VERIFIED_ANSWERS) {
      if (NOINDEX_THIN_ANSWER_PATHS.has(`/answers/${a.slug}`)) continue;
      const bnAll = words([a.questionBn, ...a.answerBn, ...(a.details ?? []).flatMap((d) => [d.labelBn, d.valueBn]), a.warningBn ?? '', a.uncertaintyBn ?? '']);
      const enAll = words([a.questionEn, ...a.answerEn, ...(a.details ?? []).flatMap((d) => [d.labelEn, d.valueEn]), a.warningEn ?? '', a.uncertaintyEn ?? '']);
      expect(bnAll, a.slug).toBeGreaterThanOrEqual(300);
      expect(enAll, a.slug).toBeGreaterThanOrEqual(300);
    }
  });

  it('details labels and values are present in both languages', () => {
    for (const a of VERIFIED_ANSWERS) {
      for (const d of a.details ?? []) {
        expect(d.labelBn.trim().length).toBeGreaterThan(0);
        expect(d.valueBn.trim().length).toBeGreaterThan(0);
        expect(d.labelEn.trim().length).toBeGreaterThan(0);
        expect(d.valueEn.trim().length).toBeGreaterThan(0);
      }
    }
  });
});
