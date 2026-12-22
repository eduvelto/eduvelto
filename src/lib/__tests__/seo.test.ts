/**
 * Eduvelto SEO — route resolver unit tests (22 Nov 2026,
 * feature/seo-visibility).
 *
 * Guards the owner's order ("Bangladesh number 1 education channel"
 * search must find Eduvelto) WITHOUT letting a false claim slip in:
 *  (1) no title/description ever presents a superlative or rank
 *      as a fact — no "সেরা" / "best" / "#1" / "১ নম্বর" /
 *      "number 1" anywhere in any title or description, in either
 *      language (brand-SEO wave 1, F-01; wave 2 drops the last
 *      "Best" from the English home and /why-eduvelto titles).
 *      Ambition survives only as an explicitly-labelled goal
 *      ("আমাদের লক্ষ্য…", "aims to be…"), never as a rank;
 *  (2) every sitemap URL resolves to real SEO (route exists);
 *  (3) auth/admin/app routes resolve to null (never indexed content);
 *  (4) /founder resolves to null (FounderPage owns its SEO);
 *  (5) canonicals are eduvelto.com, JSON-LD is Organization +
 *      WebSite + WebPage + BreadcrumbList.
 *  (6) Job/Admission copy never presents practice or mocks as live —
 *      any mention must carry "এখনো চালু হয়নি" (28 Nov 2026
 *      completeness audit; was "শীঘ্রই আসছে" before); per-exam
 *      descriptions state the verified pattern honestly (Bank penalty
 *      unverified, NTRCA last-verified 18th, Primary verified per
 *      Recruitment Rules 2025, the rest unverified / scope pending).
 *  (7) Organization JSON-LD names the founder (owner 22 Nov 18:24)
 *      with no private details (no DOB/address/phone).
 *  (8) sitemap.xml lists exactly the prerendered public routes
 *      (no drift) — 27 Nov 2026: the committed sitemap went
 *      prerender-generated (bn canonicals), so the expected set is
 *      derived from scripts/prerender.mjs, not the 283-URL
 *      SITEMAP_URLS list (now the SEO route list only).
 *  (9) A "যাচাইকৃত ধরন" claim is gated on patternStatus (SF1/SF2/
 *      SF3, 22 Nov 2026): a per-exam description may say it only when
 *      jobPatternStatus(slug) is 'verified' (BCS, Primary Teacher —
 *      the latter per Recruitment Rules 2025, 28 Aug 2025) or
 *      'last_verified' (NTRCA, always with the "শেষ" qualifier);
 *      collective descriptions (/jobs, /admissions,
 *      /admissions/national-university) never claim a verified
 *      pattern, because they also cover Bank (not_verified) and NU.
 *  (10) SEO 50–100 pages (23 Nov 2026, feature/seo-50-100-pages):
 *      all 23 job subject pages resolve (BCS 10, Bank 5, Primary
 *      Teacher 4, NTRCA 4) with verified marks in Bangla digits and
 *      "এখনো চালু হয়নি"; cross-exam / unknown slugs resolve to null.
 *  (11) all 9 NU subject pages resolve (3 common subjects × 3
 *      groups) with the group name in the title and "বিজ্ঞপ্তি থেকে
 *      যাচাইকৃত" + "খসড়া" in the description; group-block slugs
 *      (group-*) and unknown subjects resolve to null.
 *  (12) all 5 class pages resolve with slugs matching CLASS_LEVELS
 *      exactly; Class 1–5 / 6–8 honestly say content has not arrived
 *      yet, the other three never claim that.
 *  (13) resolveFallbackSeo noindexes junk URLs with the home
 *      title/description/canonical; resolveRouteSeo still returns
 *      null for unknown slugs. /founder resolves since Phase 2
 *      (25 Nov 2026) — its SEO moved into SeoHead data.
 *  (14) sitemap <lastmod> only on news/answers URLs with a real
 *      verifiedDate (F7 refined 21 Dec 2026 — never the build date).
 *  (15) forbidden-claim sweep over every sitemap URL + all 23 job +
 *      9 NU subject pages: no "#1" claim; practice/mock mentions
 *      carry "এখনো চালু হয়নি"; no live "প্রশ্নব্যাংক" / "AI শিক্ষক";
 *      "যাচাইকৃত ধরন" only for a verified pattern — subject pages
 *      may say "যাচাইকৃত সিলেবাসে", never "যাচাইকৃত ধরন".
 *  (16) /jobs emits an ItemList of exactly the 14 exam hubs;
 *      /jobs/bcs keeps the 4 JSON-LD types without an ItemList.
 *  (17) OG constants are the 1200×630 social image
 *      (OG_IMAGE_URL / WIDTH / HEIGHT).
 *  (18) AdSense Part 1 (23 Nov 2026): thin pages are noindexed and
 *      out of the sitemap — all job subject pages except BCS
 *      English, all 9 NU subject pages, the 5 health pages,
 *      /jobs/circulars, /jobs/calendar (until a confirmed event
 *      exists), /ai-teacher — while the 6 live BCS English practice
 *      + lesson routes are indexable and in the sitemap. The (6) /
 *      (15) "এখনো চালু হয়নি" guards are phrase-scoped to "MCQ
 *      অনুশীলন" / "মক টেস্ট": the new honest copy says BCS English
 *      practice is live with different words ("অনুশীলন এখন চালু"),
 *      so the guards stay green while the copy stays honest.
 *      (28 Nov 2026 completeness audit: the old "শীঘ্রই আসছে"
 *      guard phrase was replaced by "এখনো চালু হয়নি", same intent.)
 *
 * Runs under plain node: resolveRouteSeo is pure (jobExams.ts has no
 * imports). Run with `npm run test:unit`.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  DICTIONARY_PRERENDER_LIMIT,
  PRERENDER_STATIC_PATHS,
  buildRobotsTxt,
  canonicalUrl,
  getAcademicPracticePaths,
  getConvertPairPaths,
  getDictionaryWordPaths,
  getIndexableDictionarySlugs,
  getToolPaths,
  indexableLangsForPath,
  isSitemapExcludedThinPath,
  langsForPath,
} from '../../../scripts/prerender.mjs';
import {
  resolveRouteSeo,
  resolveFallbackSeo,
  bookSeoData,
  buildBookSummary,
  isIndexableLocale,
  THIN_PRACTICE_MIN_QUESTIONS,
  ORGANIZATION_JSON_LD,
  WEBSITE_JSON_LD,
  ogLocaleForLang,
  SITE_URL,
  OG_IMAGE_URL,
  OG_IMAGE_WIDTH,
  OG_IMAGE_HEIGHT,
} from '../seo';
import { JOB_EXAMS, JOB_TABS, jobExamBySlug, jobPatternStatus } from '../jobExams';
import { PRACTICE_GROUPS, practiceGroupBySlug } from '../practiceGroupSeo';
import { hreflangUrlsForPage } from '../langRouting';
import { JOB_SUBJECTS, jobSubjectsForExam } from '../jobContent';
import { NU_SYLLABUS_COMMON_SLUGS, nuSyllabusSubjectBySlug } from '../nuSyllabus';
import { NU_GROUPS } from '../nuProfile';
import { CLASS_LEVELS } from '../classLevels';
import { OPPORTUNITY_SEED } from '../opportunitySeed';
import { isPublished } from '../opportunities';
import { PUBLIC_GUIDES } from '../publicGuides';
import { DICTIONARY_WORDS } from '../dictionary';
import { THIN_DICTIONARY_WORDS, THIN_DICTIONARY_WORD_COUNT } from '../dictionaryThinWords';
import { synonymRecordFor } from '../dictionarySynonyms';
import { cefrRecordFor } from '../dictionaryCefr';
import { bnExampleRecordFor } from '../dictionaryBnExamples';
import { wordFamilyRecordFor } from '../dictionaryWordFamily';
import { collocationRecordFor } from '../dictionaryCollocations';
import { STORE_BDT, STORE_PRODUCTS, type StoreProductId } from '../store';
import { STORE_LANDING } from '../storeLanding';

const FORBIDDEN_RANK_CLAIM = /(^|[^ক])১ নম্বর|#1|number 1|নম্বর ১|নাম্বার ১|নাম্বার ওয়ান/i;

const SITEMAP_URLS = [
  '/',
  '/why-eduvelto',
  '/jobs',
  '/jobs/bcs',
  '/jobs/bank',
  '/jobs/primary-teacher',
  '/jobs/ntrca',
  '/jobs/common',
  '/jobs/dgfood',
  '/jobs/bpsc-non-cadre',
  '/jobs/cag',
  '/jobs/bfsa',
  '/jobs/others',
  '/jobs/ministries',
  '/jobs/defence',
  '/jobs/autonomous',
  '/jobs/private-ngo',
  '/jobs/it-professional',
  '/jobs/bcs/subjects',
  '/jobs/bank/subjects',
  '/jobs/primary-teacher/subjects',
  '/jobs/ntrca/subjects',
  '/jobs/bcs/subjects/english',
  '/jobs/bcs/practice/english',
  '/jobs/bcs/practice/english/grammar',
  '/jobs/bcs/practice/english/vocabulary',
  '/jobs/bcs/practice/english/reading',
  '/learn/bcs-english-tense',
  '/learn/bcs-english-preposition',
  // Brand-SEO wave 1 (24 Nov 2026): 10 public guides.
  '/learn/bcs-preparation-guide',
  '/learn/bank-job-preparation',
  '/learn/primary-teacher-preparation',
  '/learn/ntrca-preparation',
  '/learn/nu-admission-guide',
  '/learn/english-grammar-basics',
  '/learn/scholarship-guide',
  '/learn/what-is-ai',
  '/learn/cv-writing-guide',
  '/learn/budget-planner-guide',
  // Brand-SEO wave 2 (24 Nov 2026): 7 more public guides.
  '/learn/revision-strategy',
  '/learn/note-taking-guide',
  '/learn/time-management-students',
  '/learn/english-writing-basics',
  '/learn/online-safety-guide',
  '/learn/bangla-spelling-common-mistakes',
  '/learn/computer-basics-students',
  // Brand-SEO wave 3 (24 Nov 2026): 6 more public guides.
  '/learn/exam-day-strategy',
  '/learn/mcq-answering-techniques',
  '/learn/memory-techniques-students',
  '/learn/study-routine-job-seekers',
  '/learn/healthy-habits-students',
  '/learn/digital-skills-basics',
  // Brand-SEO wave 4 (24 Nov 2026): 6 more public guides.
  '/learn/exam-anxiety-management',
  '/learn/presentation-skills',
  '/learn/group-study-guide',
  '/learn/english-vocabulary-building',
  '/learn/effective-reading-habits',
  '/learn/self-motivation-students',
  // Brand-SEO wave 5 (24 Nov 2026): 6 more public guides.
  '/learn/how-to-use-free-library',
  '/learn/how-to-use-job-practice',
  '/learn/how-to-use-ai-assistant',
  '/learn/how-to-use-opportunity-hub',
  '/learn/how-to-use-life-services',
  '/learn/spoken-english-practice',
  // Brand-SEO wave 10 (24 Nov 2026): 6 more public guides.
  '/learn/goal-setting-students',
  '/learn/staying-focused-studying',
  '/learn/sleep-and-study',
  '/learn/reading-comprehension-strategies',
  '/learn/learning-with-phone',
  '/learn/asking-questions-class',
  // Phase 2 (25 Nov 2026): Study Guides blog — hub + 15 articles.
  '/guides',
  '/guides/bcs-bangla-preparation',
  '/guides/bcs-english-preparation',
  '/guides/bcs-math-mental-ability',
  '/guides/bcs-science-ict-preparation',
  '/guides/primary-bangla-english-preparation',
  '/guides/primary-math-gk-preparation',
  '/guides/primary-viva-preparation',
  '/guides/bank-math-preparation',
  '/guides/bank-english-gk-preparation',
  '/guides/ntrca-written-exam-preparation',
  '/guides/ntrca-viva-subject-preparation',
  '/guides/gst-admission-preparation',
  '/guides/du-admission-preparation',
  '/guides/nctb-books-study-method',
  '/guides/nctb-revision-before-exams',
  '/learn',
  '/admissions',
  '/admissions/national-university',
  '/admissions/national-university/humanities',
  '/admissions/national-university/science',
  '/admissions/national-university/business',
  '/library',
  '/class',
  // 5 Dec 2026 (library rollout): 12 Class 8 books landed, so
  // /class/class-6-8 is back in the sitemap (F-06 noindex removed in
  // the same commit). (Class 1–5 was removed 27 Nov 2026.)
  '/class/class-6-8',
  '/class/class-9-10',
  '/class/hsc',
  // Audit M12 (24 Nov 2026): Technical + Madrasa have live books.
  '/class/technical',
  '/class/madrasa',
  '/about',
  '/founder',
  '/contact',
  // Phase 3 (25 Nov 2026): real /:lang/support page.
  '/support',
  // Phased 8-language rollout (28 Nov 2026): /free-quiz is a real
  // public page with SEO + prerender + sitemap entry (was missing
  // from all three before). Sitemap grows 283 -> 284 URLs.
  '/free-quiz',
  // World Dictionary + English Course (30 Nov 2026): hub + 12 tabs
  // + submit page, course hub + 5 levels + Level 1 extras + 12
  // lessons. Sitemap grows 283 -> 317 URLs.
  '/dictionary',
  '/dictionary/translator',
  '/dictionary/pronunciation',
  '/dictionary/explorer',
  '/dictionary/synonyms',
  '/dictionary/idioms',
  '/dictionary/academic-dictionary',
  '/dictionary/vocabulary',
  '/dictionary/my-history',
  '/dictionary/word-of-the-day',
  '/dictionary/voice-search',
  '/dictionary/specialized-dictionaries',
  '/dictionary/submit-word',
  '/english-course',
  // Eduvelto Speak — Duolingo-style game course (1 Dec 2026):
  // pilot unit Greetings (hub + unit + 3 lessons + guidebook +
  // review + placement). Sitemap grows by 8 URLs.
  // Speak Batch 6 (3 Dec 2026): Unit 1 — Alphabet & Sounds
  // (unit + 3 lessons + guidebook + final exam). Sitemap grows
  // by 12 URLs (6 routes × bn/en).
  '/english-course/speak/unit/alphabet-sounds',
  '/english-course/speak/lesson/alphabet-sounds-1',
  '/english-course/speak/lesson/alphabet-sounds-2',
  '/english-course/speak/lesson/alphabet-sounds-3',
  '/english-course/speak/guidebook/alphabet-sounds',
  '/english-course/speak/exam/alphabet-sounds',
  '/english-course/speak/unit/greetings',
  '/english-course/speak/lesson/greetings-1',
  '/english-course/speak/lesson/greetings-2',
  '/english-course/speak/lesson/greetings-3',
  '/english-course/speak/guidebook/greetings',
  // Speak Unit 2 (2 Dec 2026): Introducing Yourself (unit + 3
  // lessons + guidebook + final exam). Sitemap grows by 12 URLs
  // (6 routes × bn/en).
  '/english-course/speak/unit/introducing-yourself',
  '/english-course/speak/lesson/introducing-yourself-1',
  '/english-course/speak/lesson/introducing-yourself-2',
  '/english-course/speak/lesson/introducing-yourself-3',
  '/english-course/speak/guidebook/introducing-yourself',
  '/english-course/speak/exam/introducing-yourself',
  // Speak Batch 2 (2 Dec 2026): Units 3–5 — Numbers, Time and
  // Days; My Family, My Home; Daily Routine (unit + 3 lessons +
  // guidebook + final exam each). Sitemap grows by 36 URLs
  // (18 routes × bn/en).
  '/english-course/speak/unit/numbers-time-days',
  '/english-course/speak/lesson/numbers-time-days-1',
  '/english-course/speak/lesson/numbers-time-days-2',
  '/english-course/speak/lesson/numbers-time-days-3',
  '/english-course/speak/guidebook/numbers-time-days',
  '/english-course/speak/exam/numbers-time-days',
  '/english-course/speak/unit/my-family-my-home',
  '/english-course/speak/lesson/my-family-my-home-1',
  '/english-course/speak/lesson/my-family-my-home-2',
  '/english-course/speak/lesson/my-family-my-home-3',
  '/english-course/speak/guidebook/my-family-my-home',
  '/english-course/speak/exam/my-family-my-home',
  '/english-course/speak/unit/daily-routine',
  '/english-course/speak/lesson/daily-routine-1',
  '/english-course/speak/lesson/daily-routine-2',
  '/english-course/speak/lesson/daily-routine-3',
  '/english-course/speak/guidebook/daily-routine',
  '/english-course/speak/exam/daily-routine',
  // Speak Batch 3 (3 Dec 2026): Units 6–8 — Simple Present;
  // Simple Past; Asking Questions (unit + 3 lessons +
  // guidebook + final exam each). Sitemap grows by 36 URLs
  // (18 routes × bn/en).
  '/english-course/speak/unit/simple-present',
  '/english-course/speak/lesson/simple-present-1',
  '/english-course/speak/lesson/simple-present-2',
  '/english-course/speak/lesson/simple-present-3',
  '/english-course/speak/guidebook/simple-present',
  '/english-course/speak/exam/simple-present',
  '/english-course/speak/unit/simple-past',
  '/english-course/speak/lesson/simple-past-1',
  '/english-course/speak/lesson/simple-past-2',
  '/english-course/speak/lesson/simple-past-3',
  '/english-course/speak/guidebook/simple-past',
  '/english-course/speak/exam/simple-past',
  '/english-course/speak/unit/asking-questions',
  '/english-course/speak/lesson/asking-questions-1',
  '/english-course/speak/lesson/asking-questions-2',
  '/english-course/speak/lesson/asking-questions-3',
  '/english-course/speak/guidebook/asking-questions',
  '/english-course/speak/exam/asking-questions',
  // Speak Batch 4 (3 Dec 2026): Units 9–11 — Shopping & Market;
  // Directions & Places; Picture Description Basics (unit + 3
  // lessons + guidebook + final exam each). Sitemap grows by 36
  // URLs (18 routes × bn/en).
  '/english-course/speak/unit/shopping-market',
  '/english-course/speak/lesson/shopping-market-1',
  '/english-course/speak/lesson/shopping-market-2',
  '/english-course/speak/lesson/shopping-market-3',
  '/english-course/speak/guidebook/shopping-market',
  '/english-course/speak/exam/shopping-market',
  '/english-course/speak/unit/directions-places',
  '/english-course/speak/lesson/directions-places-1',
  '/english-course/speak/lesson/directions-places-2',
  '/english-course/speak/lesson/directions-places-3',
  '/english-course/speak/guidebook/directions-places',
  '/english-course/speak/exam/directions-places',
  '/english-course/speak/unit/picture-description-basics',
  '/english-course/speak/lesson/picture-description-basics-1',
  '/english-course/speak/lesson/picture-description-basics-2',
  '/english-course/speak/lesson/picture-description-basics-3',
  '/english-course/speak/guidebook/picture-description-basics',
  '/english-course/speak/exam/picture-description-basics',
  '/english-course/speak/unit/plans-and-future',
  '/english-course/speak/lesson/plans-and-future-1',
  '/english-course/speak/lesson/plans-and-future-2',
  '/english-course/speak/lesson/plans-and-future-3',
  '/english-course/speak/guidebook/plans-and-future',
  '/english-course/speak/exam/plans-and-future',
  '/english-course/speak/unit/polite-requests-opinions',
  '/english-course/speak/lesson/polite-requests-opinions-1',
  '/english-course/speak/lesson/polite-requests-opinions-2',
  '/english-course/speak/lesson/polite-requests-opinions-3',
  '/english-course/speak/guidebook/polite-requests-opinions',
  '/english-course/speak/exam/polite-requests-opinions',
  '/english-course/speak/unit/small-talk-conversations',
  '/english-course/speak/lesson/small-talk-conversations-1',
  '/english-course/speak/lesson/small-talk-conversations-2',
  '/english-course/speak/lesson/small-talk-conversations-3',
  '/english-course/speak/guidebook/small-talk-conversations',
  '/english-course/speak/exam/small-talk-conversations',
  // Speak Batch 6 (3 Dec 2026): Units 16–25 — Present Continuous;
  // Making Comparisons; Ordering Food; Talking About Travel;
  // Talking About Weather; Everyday Problems; Articles;
  // Prepositions; Past Experiences; Short Story (unit + 3 lessons
  // + guidebook + final exam each). Sitemap grows by 120 URLs
  // (60 routes × bn/en).
  '/english-course/speak/unit/present-continuous',
  '/english-course/speak/lesson/present-continuous-1',
  '/english-course/speak/lesson/present-continuous-2',
  '/english-course/speak/lesson/present-continuous-3',
  '/english-course/speak/guidebook/present-continuous',
  '/english-course/speak/exam/present-continuous',
  '/english-course/speak/unit/making-comparisons',
  '/english-course/speak/lesson/making-comparisons-1',
  '/english-course/speak/lesson/making-comparisons-2',
  '/english-course/speak/lesson/making-comparisons-3',
  '/english-course/speak/guidebook/making-comparisons',
  '/english-course/speak/exam/making-comparisons',
  '/english-course/speak/unit/ordering-food',
  '/english-course/speak/lesson/ordering-food-1',
  '/english-course/speak/lesson/ordering-food-2',
  '/english-course/speak/lesson/ordering-food-3',
  '/english-course/speak/guidebook/ordering-food',
  '/english-course/speak/exam/ordering-food',
  '/english-course/speak/unit/talking-about-travel',
  '/english-course/speak/lesson/talking-about-travel-1',
  '/english-course/speak/lesson/talking-about-travel-2',
  '/english-course/speak/lesson/talking-about-travel-3',
  '/english-course/speak/guidebook/talking-about-travel',
  '/english-course/speak/exam/talking-about-travel',
  '/english-course/speak/unit/talking-about-weather',
  '/english-course/speak/lesson/talking-about-weather-1',
  '/english-course/speak/lesson/talking-about-weather-2',
  '/english-course/speak/lesson/talking-about-weather-3',
  '/english-course/speak/guidebook/talking-about-weather',
  '/english-course/speak/exam/talking-about-weather',
  '/english-course/speak/unit/everyday-problems',
  '/english-course/speak/lesson/everyday-problems-1',
  '/english-course/speak/lesson/everyday-problems-2',
  '/english-course/speak/lesson/everyday-problems-3',
  '/english-course/speak/guidebook/everyday-problems',
  '/english-course/speak/exam/everyday-problems',
  '/english-course/speak/unit/articles',
  '/english-course/speak/lesson/articles-1',
  '/english-course/speak/lesson/articles-2',
  '/english-course/speak/lesson/articles-3',
  '/english-course/speak/guidebook/articles',
  '/english-course/speak/exam/articles',
  '/english-course/speak/unit/prepositions',
  '/english-course/speak/lesson/prepositions-1',
  '/english-course/speak/lesson/prepositions-2',
  '/english-course/speak/lesson/prepositions-3',
  '/english-course/speak/guidebook/prepositions',
  '/english-course/speak/exam/prepositions',
  '/english-course/speak/unit/past-experiences',
  '/english-course/speak/lesson/past-experiences-1',
  '/english-course/speak/lesson/past-experiences-2',
  '/english-course/speak/lesson/past-experiences-3',
  '/english-course/speak/guidebook/past-experiences',
  '/english-course/speak/exam/past-experiences',
  '/english-course/speak/unit/short-story',
  '/english-course/speak/lesson/short-story-1',
  '/english-course/speak/lesson/short-story-2',
  '/english-course/speak/lesson/short-story-3',
  '/english-course/speak/guidebook/short-story',
  '/english-course/speak/exam/short-story',
  '/english-course/speak/review',
  '/english-course/speak/placement',
  // Eduvelto Speak Phase B (1 Dec 2026): Daily Challenge,
  // roleplay, shop, games hub + 8 games. Sitemap grows by 12 URLs.
  '/english-course/speak/daily',
  '/english-course/speak/roleplay',
  '/english-course/speak/shop',
  '/english-course/speak/games',
  '/english-course/speak/games/word-matching',
  '/english-course/speak/games/spelling',
  '/english-course/speak/games/sentence-builder',
  '/english-course/speak/games/listen-choose',
  '/english-course/speak/games/knowledge-quest',
  '/english-course/speak/games/word-catch',
  '/english-course/speak/games/speed-quiz',
  '/english-course/speak/games/adventure-path',
  // Eduvelto Games batch 2 (2 Dec 2026): Perfect Circle (AI
  // variance scoring) + Infinite Alchemy + Human Benchmark 4-in-1
  // + Spend $100 Billion — all real public pages with SEO in
  // src/lib/seo.ts. Sitemap grows by 8 URLs (4 routes × bn/en).
  '/games/perfect-circle',
  '/games/infinite-alchemy',
  '/games/human-benchmark',
  '/games/spend-billionaire-money',
  // Eduvelto Games no-code batch (2 Dec 2026, turn-8 blueprints):
  // Suika + Password Game + Higher or Lower + Map Pin + Runner +
  // Color Blind. Sitemap grows by 12 URLs (6 routes × bn/en).
  '/games/suika',
  '/games/password-game',
  '/games/higher-or-lower',
  '/games/map-pin',
  '/games/runner',
  '/games/color-blind',
  // 7-day sprint, Day 6 (26 Nov 2026): real /:lang/suggestions
  // page — the Suggestion PDF Store (coming soon, no PDF for
  // sale yet). Sitemap grows 143 -> 144 URLs.
  '/suggestions',
  '/privacy-policy',
  '/terms',
  // Brand-SEO wave 1, F-08 (24 Nov 2026): 4 new trust pages.
  '/editorial-policy',
  '/content-accuracy',
  '/certificate-policy',
  '/disclaimer',
  '/life',
  '/life/budget',
  '/life/calculators',
  '/life/converters',
  '/life/planner',
  '/life/pdf-tools',
  '/life/health',
  '/life/government',
  '/life/travel',
  '/life/services',
  '/opportunities',
  '/opportunities/interview-prep',
  '/opportunities/career-guidance',
  '/opportunities/entrepreneurship',
  '/opportunities/income',
  '/opportunities/bpsc-non-cadre-2026',
  '/opportunities/unicef-writer-editor-2026',
  '/opportunities/undrr-intern-pm-2026',
  '/opportunities/commonwealth-shared-2027',
  '/opportunities/kaggle-learn',
  '/opportunities/google-skillshop',
  '/opportunities/upwork',
  // Added 24 Nov 2026 (homepage redesign): Step 16 job guides + /install
  // are real public pages on main — see sitemap.xml.
  '/jobs/viva',
  '/jobs/career',
  '/jobs/cv',
  '/install',
  // Added 24 Nov 2026 (AI Life Assistant rebase): /ai-assistant resolves
  // to real SEO in seo.ts and is listed in sitemap.xml. The health pages
  // and /ai-teacher are NOT listed here — they are noindexed thin pages
  // (AdSense F2) and the noindex test below asserts they stay OUT.
  '/ai-assistant',
  // Added 26 Nov 2026 (Day 1 audit fix): /books (library hub) + the 5
  // Question Paper Generator pages — all real public pages with SEO in
  // seo.ts, now listed in public/sitemap.xml (137 -> 143 URLs;
  // Day 6 adds /suggestions below, 143 -> 144).
  '/books',
  '/question-maker',
  '/question-paper-generator',
  '/pricing',
  '/omr-evaluator',
  '/custom-paper',
  // Added 26 Nov 2026 (100-tools project, Phase 1): /tools hub +
  // all 105 tool pages — all real public pages with SEO in src/lib/seo.ts
  // (dynamic /tools/:slug branch), now listed in public/sitemap.xml
  // (144 -> 250 URLs). Batch 2 (27 Nov 2026) added 35 more tools
  // (250 -> 285 URLs).
  '/tools',
  '/tools/pdf-merger',
  '/tools/pdf-splitter',
  '/tools/pdf-compressor',
  '/tools/pdf-to-jpg',
  '/tools/pdf-page-reorder',
  '/tools/pdf-watermark',
  '/tools/image-to-pdf',
  '/tools/text-to-pdf',
  '/tools/image-compressor',
  '/tools/image-resizer',
  '/tools/image-cropper',
  '/tools/jpg-to-png',
  '/tools/png-to-jpg',
  '/tools/webp-converter',
  '/tools/heic-to-jpg',
  '/tools/image-watermark-maker',
  '/tools/image-color-picker',
  '/tools/favicon-generator',
  '/tools/mortgage-calculator',
  '/tools/compound-interest-calculator',
  '/tools/loan-emi-calculator',
  '/tools/credit-card-payoff-calculator',
  '/tools/salary-to-hourly-converter',
  '/tools/retirement-savings-planner',
  '/tools/income-tax-calculator',
  '/tools/zakat-calculator',
  '/tools/bank-emi-dps-fdr-calculator',
  '/tools/discount-vat-profit-calculator',
  '/tools/bmi-calculator',
  '/tools/calorie-tdee-calculator',
  '/tools/macro-nutrient-calculator',
  '/tools/pregnancy-due-date-calculator',
  '/tools/water-intake-calculator',
  '/tools/sleep-cycle-calculator',
  '/tools/body-fat-calculator',
  '/tools/heart-rate-zone-calculator',
  '/tools/bmr-calculator',
  '/tools/pace-speed-calculator',
  '/tools/ssc-hsc-gpa-calculator',
  '/tools/nu-cgpa-calculator',
  '/tools/international-gpa-calculator',
  '/tools/cgpa-to-percentage-converter',
  '/tools/exam-countdown-timer',
  '/tools/pomodoro-timer',
  '/tools/study-routine-maker',
  '/tools/grade-analyzer',
  '/tools/attendance-calculator',
  '/tools/scientific-calculator',
  '/tools/govt-job-age-calculator',
  '/tools/bcs-marks-calculator',
  '/tools/negative-marking-calculator',
  '/tools/typing-speed-test',
  '/tools/gk-flashcard',
  '/tools/vocabulary-trainer',
  '/tools/cv-builder',
  '/tools/cover-letter-builder',
  '/tools/application-fee-calculator',
  '/tools/admit-card-checklist',
  '/tools/exam-seat-plan-generator',
  '/tools/merit-rank-result-sheet',
  '/tools/pass-fail-analyzer',
  '/tools/printable-paper-generator',
  '/tools/academic-calendar-maker',
  '/tools/quiz-stopwatch-timer',
  '/tools/random-student-group-maker',
  '/tools/certificate-maker',
  '/tools/assignment-cover-generator',
  '/tools/percentage-converter',
  '/tools/bijoy-to-unicode-converter',
  '/tools/unicode-to-bijoy-converter',
  '/tools/word-counter',
  '/tools/text-case-converter',
  '/tools/duplicate-line-remover',
  '/tools/text-diff-checker',
  '/tools/find-and-replace',
  '/tools/number-to-words-converter',
  '/tools/lorem-ipsum-generator',
  '/tools/citation-generator',
  '/tools/json-formatter',
  '/tools/code-minifier-beautifier',
  '/tools/base64-encoder-decoder',
  '/tools/url-encoder-decoder',
  '/tools/regex-tester',
  '/tools/uuid-hash-generator',
  '/tools/color-converter',
  '/tools/css-gradient-generator',
  '/tools/meta-tag-generator',
  '/tools/robots-sitemap-generator',
  '/tools/prayer-times',
  '/tools/hijri-date-converter',
  '/tools/daily-quran-verse',
  '/tools/daily-hadith',
  '/tools/qibla-direction',
  '/tools/sehri-iftar-time',
  '/tools/land-measurement',
  '/tools/electricity-bill-calculator',
  '/tools/age-calculator',
  '/tools/unit-converter',
  '/tools/video-compressor',
  '/tools/video-trimmer',
  '/tools/video-format-converter',
  '/tools/video-to-audio-converter',
  '/tools/music-player',
  '/tools/tip-calculator',
  '/tools/invoice-generator',
  '/tools/budget-planner',
  '/tools/expense-splitter',
  '/tools/break-even-calculator',
  '/tools/meeting-time-planner',
  '/tools/world-date-converter',
  '/tools/meme-generator',
  '/tools/exif-viewer-remover',
  '/tools/emergency-numbers',
  '/tools/govt-service-links',
  '/tools/results-hub',
  '/tools/dictionary',
  '/tools/text-to-speech',
  '/tools/notes-todo',
  '/tools/tasbih-counter',
  '/tools/bkash-nagad-calculator',
  '/tools/image-rotate-flip',
  '/tools/image-to-base64',
  '/tools/image-filter',
  '/tools/pdf-password-protector',
  '/tools/pdf-page-remover',
  '/tools/remove-extra-spaces',
  '/tools/speech-to-text',
  '/tools/fancy-text-generator',
  '/tools/reverse-text',
  '/tools/ovulation-calculator',
  '/tools/credit-card-validator',
  '/tools/roman-numeral-converter',
  '/tools/jwt-token-decoder',
  '/tools/html-table-generator',
  '/tools/youtube-thumbnail-downloader',
  '/tools/whatsapp-link-generator',
  '/tools/screen-resolution-checker',
  '/tools/background-remover',
];

describe('resolveRouteSeo — public routes', () => {
  it('home title/description state plainly what Eduvelto is — no superlative, no #1 claim', () => {
    const seo = resolveRouteSeo('/');
    expect(seo).not.toBeNull();
    // Exact strings (24 Nov 2026, brand-SEO wave 1, F-01): "সেরা"
    // was removed — Google's AI Overview quoted it back as
    // self-promotion. Description reworded in brand-SEO wave 12
    // (189 → 150 chars) to fit the <=160 limit; "জাতীয়
    // বিশ্ববিদ্যালয়" and "জীবনসেবা" dropped, the rest kept.
    // Owner headline (30 Nov 2026) prepended; "প্রাথমিক শিক্ষক"
    // and "ডিজিটাল লাইব্রেরি" dropped to stay within 160 chars
    // (157 chars).
    expect(seo!.title).toBe('Eduvelto — সীমা ছাড়িয়ে শিখুন, দিগন্ত পেরিয়ে এগিয়ে যান');
    // SEO Phase 4 (13 Dec 2026): dictionary + free tools named in
    // the description (top-traffic sections were missing); owner
    // headline kept; 156 chars. Phase 3.2 (18 Dec 2026): the
    // generic "free online tools" became the concrete top-intent
    // "PDF ও ছবির টুল" (122 chars); title/tagline unchanged.
    expect(seo!.description).toBe(
      'Eduvelto — সীমা ছাড়িয়ে শিখুন, দিগন্ত পেরিয়ে এগিয়ে যান। PDF ও ছবির টুল, ডিকশনারি, BCS, ব্যাংক, NTRCA ও ভর্তি প্রস্তুতি এক জায়গায়।',
    );
    expect(seo!.title).not.toContain('সেরা');
    expect(seo!.description).not.toContain('সেরা');
    expect(seo!.canonical).toBe(`${SITE_URL}/bn`);
  });

  it('practice hub SEO states no question total (Day-2 no-numbers, 1 Dec 2026)', () => {
    // The hub meta description must carry no question total at all —
    // neither the unique pool total (1,842) nor a summed-rows figure.
    const seo = resolveRouteSeo('/learn/practice');
    expect(seo).not.toBeNull();
    expect(seo!.description).toContain('অধ্যায়ভিত্তিক অনুশীলন');
    expect(seo!.description).not.toContain('1842টি প্রশ্ন');
    expect(seo!.description).not.toContain('2774টি প্রশ্ন');
    expect(seo!.description).not.toContain('টি প্রশ্ন');
    const seoEn = resolveRouteSeo('/en/learn/practice', 'en');
    expect(seoEn).not.toBeNull();
    expect(seoEn!.description).toContain('Chapter-wise practice');
    expect(seoEn!.description).not.toContain('1842 questions');
    expect(seoEn!.description).not.toContain('2774 questions');
  });

  it('every sitemap URL resolves to real SEO', () => {
    for (const path of SITEMAP_URLS) {
      const seo = resolveRouteSeo(path);
      expect(seo, `no SEO for sitemap URL ${path}`).not.toBeNull();
      // Bare-canonical app routes (23:00 check, 25 Nov 2026):
      // /exam + /progress canonicalise to the bare URL, not /bn/... .
      const expectedCanonical =
        path === '/exam' || path === '/progress'
          ? `${SITE_URL}${path}`
          : `${SITE_URL}/bn${path === '/' ? '' : path}`;
      expect(seo!.canonical).toBe(expectedCanonical);
      expect(seo!.title.length).toBeGreaterThan(10);
      expect(seo!.description.length).toBeGreaterThan(40);
      expect(seo!.ogImage).toBe(
        // /founder is the one exception: its og:image is the
        // approved founder photo (was hardcoded in useSeo).
        path === '/founder' ? `${SITE_URL}/founder-photo.jpg` : `${SITE_URL}/og-image.jpg`,
      );
    }
  });

  it('bare-canonical app routes: /exam + /progress canonicalise bare, with no BreadcrumbList', () => {
    // 23:00 check (25 Nov 2026): /bn/exam + /bn/progress redirect
    // to the bare routes, so the bare URL is the canonical — never
    // /bn/... — and there is no BreadcrumbList (its crumb item would
    // point at the redirecting /bn/... URL). Both the bare and the
    // lang-prefixed spellings resolve to the same entry.
    for (const path of ['/exam', '/progress']) {
      for (const spelling of [path, `/bn${path}`, `/en${path}`]) {
        const seo = resolveRouteSeo(spelling);
        expect(seo, `no SEO for ${spelling}`).not.toBeNull();
        expect(seo!.canonical).toBe(`${SITE_URL}${path}`);
        const types = (seo!.jsonLd ?? []).map((o) => (o as { '@type'?: string })['@type']);
        expect(types).not.toContain('BreadcrumbList');
      }
    }
  });

  it('every sitemap title is unique', () => {
    const titles = new Map<string, string>();
    for (const path of SITEMAP_URLS) {
      const seo = resolveRouteSeo(path)!;
      expect(titles.has(seo.title), `duplicate title "${seo.title}" at ${path}`).toBe(false);
      titles.set(seo.title, path);
    }
    expect(titles.size).toBe(SITEMAP_URLS.length);
  });

  it('no title or description claims a verified #1 rank', () => {
    for (const path of SITEMAP_URLS) {
      const seo = resolveRouteSeo(path);
      if (!seo) continue;
      expect(seo.title, `title ${path}`).not.toMatch(FORBIDDEN_RANK_CLAIM);
      expect(seo.description, `description ${path}`).not.toMatch(FORBIDDEN_RANK_CLAIM);
    }
    for (const slug of [
      'bcs',
      'bank',
      'primary-teacher',
      'ntrca',
      'dgfood',
      'bpsc-non-cadre',
      'cag',
      'bfsa',
      'others',
      'ministries',
      'defence',
      'autonomous',
      'private-ngo',
      'it-professional',
    ]) {
      const seo = resolveRouteSeo(`/jobs/${slug}`);
      expect(seo, `/jobs/${slug}`).not.toBeNull();
      expect(seo!.title).not.toMatch(FORBIDDEN_RANK_CLAIM);
      expect(seo!.description).not.toMatch(FORBIDDEN_RANK_CLAIM);
    }
  });

  it('Job/Admission copy never presents practice or mocks as live', () => {
    // Live state (22 Nov 2026; wording 28 Nov 2026 completeness
    // audit): no practice UI is wired to the bank on live; the
    // descriptions say practice is "এখনো চালু হয়নি". Any
    // Job/Admission description mentioning MCQ practice or mock
    // tests must qualify it that way — never as an available
    // feature. The question bank exists in Firestore but has no
    // live UI, so "প্রশ্নব্যাংক" must not appear as an offer either.
    const paths = [
      '/jobs',
      '/jobs/common',
      '/admissions',
      '/admissions/national-university',
      '/admissions/national-university/humanities',
      '/admissions/national-university/science',
      '/admissions/national-university/business',
    ];
    const slugs = [
      'bcs',
      'bank',
      'primary-teacher',
      'ntrca',
      'dgfood',
      'bpsc-non-cadre',
      'cag',
      'bfsa',
      'others',
      'ministries',
      'defence',
      'autonomous',
      'private-ngo',
      'it-professional',
    ];
    for (const slug of slugs) {
      paths.push(`/jobs/${slug}`, `/jobs/${slug}/practice`, `/jobs/${slug}/mocks`);
    }
    for (const path of paths) {
      const seo = resolveRouteSeo(path);
      expect(seo, `no SEO for ${path}`).not.toBeNull();
      const d = seo!.description;
      if (d.includes('MCQ অনুশীলন') || d.includes('মক টেস্ট')) {
        expect(d, `unqualified live-practice claim in ${path}`).toContain('এখনো চালু হয়নি');
      }
      expect(d, `প্রশ্নব্যাংক offered as live in ${path}`).not.toContain('প্রশ্নব্যাংক');
    }
  });

  it('per-exam descriptions state the verified pattern honestly', () => {
    const bcs = resolveRouteSeo('/jobs/bcs')!;
    expect(bcs.description).toContain('যাচাইকৃত ধরন');
    expect(bcs.description).toContain('২০০ MCQ');
    const bank = resolveRouteSeo('/jobs/bank')!;
    // 24 Nov 2026 audit: Bank −0.25 VERIFIED (Combined 11 Bank
    // Officer Circular 115/2025 + BB AD Notice HRD-1 No. 38/2026) —
    // the generic verified branch now renders it.
    expect(bank.description).toContain('যাচাইকৃত ধরন');
    expect(bank.description).toContain('১০০ MCQ');
    expect(bank.description).toContain('−০.২৫');
    const ntrca = resolveRouteSeo('/jobs/ntrca')!;
    expect(ntrca.description).toContain('১৮তম');
    const primary = resolveRouteSeo('/jobs/primary-teacher')!;
    expect(primary.description).toContain('৯০ MCQ');
    // SF3 (22 Nov 2026): Primary KEEPS the verified label — its
    // pattern is verified against the Recruitment Rules 2025
    // (jobExams.ts patternStatus 'verified', negativeMarkingVerified).
    expect(primary.description).toContain('যাচাইকৃত ধরন');
    const dgfood = resolveRouteSeo('/jobs/dgfood')!;
    expect(dgfood.description).toContain('যাচাই বাকি');
    const it = resolveRouteSeo('/jobs/it-professional')!;
    expect(it.description).toContain('পরিধি নির্ধারণ বাকি');
  });

  it('a "যাচাইকৃত ধরন" claim appears only for a verified pattern', () => {
    // SF1/SF2 (22 Nov 2026): the collective /jobs description once
    // claimed a verified pattern for Bank too, and the NU
    // descriptions claimed one for admissions. Collective copy covers
    // exams whose patterns are NOT verified, so it may never use the
    // word "যাচাইকৃত" at all.
    for (const path of ['/jobs', '/admissions', '/admissions/national-university']) {
      const seo = resolveRouteSeo(path)!;
      expect(seo.description, path).not.toContain('যাচাইকৃত');
    }
    // Per-exam copy: "যাচাইকৃত ধরন" only when the patternStatus is
    // 'verified' (BCS, Bank, Primary Teacher) or 'last_verified'
    // (NTRCA, always with the "শেষ" qualifier). Anything else — the
    // circular-based exams, IT (scope pending) — must not carry it.
    for (const slug of [
      'bcs',
      'bank',
      'primary-teacher',
      'ntrca',
      'dgfood',
      'bpsc-non-cadre',
      'cag',
      'bfsa',
      'others',
      'ministries',
      'defence',
      'autonomous',
      'private-ngo',
      'it-professional',
    ]) {
      const seo = resolveRouteSeo(`/jobs/${slug}`)!;
      const status = jobPatternStatus(slug);
      if (status === 'verified' || status === 'last_verified') {
        if (status === 'last_verified') {
          expect(seo.description, slug).toContain('শেষ যাচাইকৃত');
        }
      } else {
        expect(seo.description, slug).not.toContain('যাচাইকৃত ধরন');
      }
    }
  });

  it('/skills has no SEO entry — the route redirects to /tools (28 Nov 2026 completeness audit)', () => {
    const seo = resolveRouteSeo('/skills');
    expect(seo).toBeNull();
  });

  it('/terms resolves to the honest Terms entry (23 Nov 2026, Master Plan quick-wins)', () => {
    // /terms joined SITEMAP_URLS at merge prep (owner approved the
    // text 23 Nov 2026 06:57); sitemap.xml lists it too — the
    // sitemap-drift test enforces the two stay in sync.
    const seo = resolveRouteSeo('/terms');
    expect(seo).not.toBeNull();
    expect(seo!.title).toBe('শর্তাবলী — Eduvelto');
    expect(seo!.canonical).toBe(`${SITE_URL}/bn/terms`);
    expect(seo!.description).toContain('ডিজিটাল স্টোর');
    expect(seo!.title).not.toMatch(FORBIDDEN_RANK_CLAIM);
    expect(seo!.description).not.toMatch(FORBIDDEN_RANK_CLAIM);
  });

  it('sitemap.xml lists exactly the prerendered public routes (no drift)', () => {
    // 27 Nov 2026: the committed sitemap is the PRERENDER-GENERATED
    // one (bn canonicals, 2,629 locs as of 28 Nov 2026, incl. the
    // /free-quiz entry + the sibling's convert-pair tools) — the old
    // hand-maintained 283-URL SITEMAP_URLS list is now the SEO route
    // list only, not the sitemap. Derive the expected locs the same
    // way scripts/prerender.mjs builds them: static + academic
    // practice + tool paths, plus one page per book from the prerender
    // fixture (scripts/fixtures/books.json — the 24 Nov backup is
    // retained only for the normalize tests; the live library is the
    // fixture after the 30 Nov 2026 Honours deletion).
    const xml = readFileSync(
      fileURLToPath(new URL('../../../public/sitemap.xml', import.meta.url)),
      'utf8',
    );
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    const libDir = fileURLToPath(new URL('../../../src/lib', import.meta.url));
    const toolsSource = readFileSync(`${libDir}/toolsMeta.ts`, 'utf8');
    const academicFiles = readdirSync(libDir).filter(
      (f) =>
        f.startsWith('publicAcademic') &&
        !f.startsWith('publicAcademicCq') &&
        f.endsWith('.ts') &&
        f !== 'publicAcademic.ts' &&
        // Derived chapters lookup (6 Dec 2026, performance split) —
        // not a pool file; its chapters are already in the files above.
        f !== 'publicAcademicChaptersSlim.ts',
    );
    const academicSource = academicFiles.map((f) => readFileSync(`${libDir}/${f}`, 'utf8')).join('\n');
    // World Dictionary (30 Nov 2026; Batch 02 + Batch 03, 1 Dec 2026):
    // ALL 6,795 word pages (prerender cap, owner decision
    // 7 Dec 2026) are derived from the word batch JSONs the same way
    // prerender.mjs derives them — the committed sitemap must list
    // exactly them, and no SPA-only word page.
    const wordsJson = [
      ...JSON.parse(
        readFileSync(
          fileURLToPath(new URL('../../../src/lib/dictionary/words-batch-01.json', import.meta.url)),
          'utf8',
        ),
      ),
      ...JSON.parse(
        readFileSync(
          fileURLToPath(new URL('../../../src/lib/dictionary/words-batch-02.json', import.meta.url)),
          'utf8',
        ),
      ),
      ...JSON.parse(
        readFileSync(
          fileURLToPath(new URL('../../../src/lib/dictionary/words-batch-03.json', import.meta.url)),
          'utf8',
        ),
      ),
      ...JSON.parse(
        readFileSync(
          fileURLToPath(new URL('../../../src/lib/dictionary/words-batch-04.json', import.meta.url)),
          'utf8',
        ),
      ),
      ...JSON.parse(
        readFileSync(
          fileURLToPath(new URL('../../../src/lib/dictionary/words-batch-05.json', import.meta.url)),
          'utf8',
        ),
      ),
      ...JSON.parse(
        readFileSync(
          fileURLToPath(new URL('../../../src/lib/dictionary/words-batch-06.json', import.meta.url)),
          'utf8',
        ),
      ),
      ...JSON.parse(
        readFileSync(
          fileURLToPath(new URL('../../../src/lib/dictionary/words-batch-07.json', import.meta.url)),
          'utf8',
        ),
      ),
    ];
    // F1 (8 Dec 2026): the committed sitemap must NOT list noindexed
    // pages. Filter thin dictionary words (same set prerender.mjs
    // uses) and practice chapter pages (all of them, 19 Dec 2026; derived from
    // publicAcademicChaptersSlim.ts the same way prerender.mjs does,
    // including the class-9 -> class-10 and class-11 -> class-12
    // mirrors) out of the expected list.
    const coreSlugs = getIndexableDictionarySlugs(readFileSync(`${libDir}/dictionaryThinWords.ts`, 'utf8'));
    const thinPracticePaths = new Set<string>();
    const slimSource = readFileSync(`${libDir}/publicAcademicChaptersSlim.ts`, 'utf8');
    for (const m of slimSource.matchAll(/id:\s*'([^']+)',\s*classId:\s*'([^']+)',\s*subjectId:\s*'([^']+)'[\s\S]*?questionCount:\s*(\d+)/g)) {
      const [, chapterId, classId, subjectId] = m;
      // 19 Dec 2026 (AdSense P0): every chapter page is excluded.
      thinPracticePaths.add(`/learn/practice/${classId}/${subjectId}/${chapterId}`);
      if (classId === 'class-9') thinPracticePaths.add(`/learn/practice/class-10/${subjectId}/${chapterId}`);
      if (classId === 'class-11') thinPracticePaths.add(`/learn/practice/class-12/${subjectId}/${chapterId}`);
    }
    // F5 (8 Dec 2026): convert pair pages join the sitemap now that
    // they have real SEO — derived from lifeConverters.ts the same
    // way prerender.mjs derives them.
    const convertPairPaths = getConvertPairPaths(readFileSync(`${libDir}/lifeConverters.ts`, 'utf8'));
    const expected = [
      ...new Set([
        ...PRERENDER_STATIC_PATHS,
        ...getAcademicPracticePaths(academicSource).filter((p) => !thinPracticePaths.has(p)),
        ...getToolPaths(toolsSource),
        ...getDictionaryWordPaths(wordsJson)
          .slice(0, DICTIONARY_PRERENDER_LIMIT)
          .filter((p) => coreSlugs.has(p.slice('/dictionary/'.length))),
        // Practice-group detail pages and book detail pages left
        // the sitemap 19 Dec 2026 (AdSense audit Part B blockers
        // 1/2: noindex, follow, pages stay live) — not expected.
        ...convertPairPaths,
      ]),
    ]
      // Personal dictionary pages are noindex + sitemap-excluded
      // (12 Dec 2026 audit; prerender SITEMAP_EXCLUDE_PATHS), as
      // are practice-drafts hubs and the thin clusters (learn
      // practice subject hubs, english lessons/placement/games —
      // AdSense audit Part B, 19 Dec 2026).
      .filter(
        (p) =>
          p !== '/dictionary/my-vocabulary' &&
          p !== '/dictionary/my-history' &&
          p !== '/jobs/practice-drafts' &&
          p !== '/admissions/practice-drafts' &&
          p !== '/news/government-circulars-mid-december-2026-roundup' &&
          p !== '/news/bangladesh-admission-deadlines-15-december-2026' &&
          !isSitemapExcludedThinPath(p),
      )
      // One <loc> per indexable locale (lane E, 21 Dec 2026):
      // bn everywhere, en where indexableLangsForPath allows it
      // (never en dictionary entries / Bangla-only pages), es on
      // the two real Spanish pages.
      .flatMap((p) => indexableLangsForPath(p).map((l) => canonicalUrl(p, l)));
    expect(locs.sort()).toEqual(expected.sort());
  });

  it('/dictionary/:word resolves SEO from the slug formula; non-slug paths resolve to null (World Dictionary, 30 Nov 2026)', () => {
    // Longest seed slug ("international", 13 chars) — the formula
    // title/description must still fit the 60/160 limits.
    const bn = resolveRouteSeo('/dictionary/international')!;
    expect(bn.title).toBe('international meaning — বাংলা অর্থ ও উচ্চারণ | Eduvelto');
    expect(bn.description).toContain('বাংলা অর্থ');
    expect(bn.title.length).toBeLessThanOrEqual(60);
    expect(bn.description.length).toBeLessThanOrEqual(160);
    const en = resolveRouteSeo('/dictionary/international', 'en')!;
    // Phase 3 (13 Dec 2026): this test imports DICTIONARY_WORDS, so
    // the Bangla-meaning lookup is registered and the EN title
    // carries the meaning itself. Without the lookup (dictionary
    // chunk not loaded yet) the slug-only formula stands — the
    // unknown-word case below proves the fallback.
    expect(en.title).toBe('international Meaning in Bengali (আন্তর্জাতিক) | Eduvelto');
    expect(en.description).toContain('আন্তর্জাতিক');
    expect(en.title.length).toBeLessThanOrEqual(60);
    expect(en.description.length).toBeLessThanOrEqual(160);
    // A meaning too long for the 60-char title keeps the slug-only
    // title but still appears in the description.
    const accelerate = resolveRouteSeo('/dictionary/accelerate', 'en')!;
    expect(accelerate.title).toBe('accelerate Meaning in Bengali | Eduvelto');
    expect(accelerate.description).toContain('উত্তরোত্তর গতি বৃদ্ধি করা');
    // Unknown word: no lookup entry, slug-only formula, no invented
    // meaning.
    const unknown = resolveRouteSeo('/dictionary/notawordxyz', 'en')!;
    expect(unknown.title).toBe('notawordxyz Meaning in Bengali | Eduvelto');
    // A real word whose headword is capitalised still resolves by slug.
    expect(resolveRouteSeo('/dictionary/english')).not.toBeNull();
    // A slug with a digit segment is a real word-page shape
    // (dictionarySlug allows 0–9) — it resolves; the page itself
    // shows the honest not-found state when the word is not in the
    // dictionary, and the sitemap lists only real words.
    expect(resolveRouteSeo('/dictionary/covid-19')).not.toBeNull();
    // Non-slug shapes (dots, uppercase, leading/trailing hyphens)
    // are not word pages — null, so they fall back to the noindex
    // home SEO instead of looking indexable.
    expect(resolveRouteSeo('/dictionary/hello.world')).toBeNull();
    expect(resolveRouteSeo('/dictionary/Hello')).toBeNull();
    expect(resolveRouteSeo('/dictionary/-hello')).toBeNull();
  });

  it('news story carries NewsArticle + og article; verified answer carries FAQPage (12 Dec 2026 SEO order)', () => {
    const news = resolveRouteSeo('/news/hsc-supplementary-exams-begin-2026')!;
    expect(news.ogType).toBe('article');
    const article = (news.jsonLd as Array<Record<string, unknown>>).find(
      (o) => o['@type'] === 'NewsArticle',
    )!;
    expect(article).toBeTruthy();
    expect(article.headline).toContain('এইচএসসি');
    expect(article.image).toEqual(['https://eduvelto.com/og-image.jpg']);
    expect(article.datePublished).toBe('2026-12-21'); // verifiedDate, re-verified vs official board source 21 Dec
    expect(String(article.citation)).toMatch(/^https:\/\//);
    const va = resolveRouteSeo('/answers/bcs-preliminary-pattern')!;
    const faq = (va.jsonLd as Array<Record<string, any>>).find((o) => o['@type'] === 'FAQPage')!;
    expect(faq).toBeTruthy();
    expect(faq.mainEntity).toHaveLength(1);
    expect(faq.mainEntity[0].name).toContain('বিসিএস');
    expect(faq.mainEntity[0].acceptedAnswer.text.length).toBeGreaterThan(10);
    // Hubs never carry the detail schema.
    const hubTypes = (resolveRouteSeo('/news')!.jsonLd as Array<Record<string, unknown>>).map(
      (o) => o['@type'],
    );
    expect(hubTypes).not.toContain('NewsArticle');
    // DefinedTerm only on complete word pages — never thin/unknown.
    const typesOf = (p: string) =>
      (resolveRouteSeo(p)!.jsonLd as Array<Record<string, unknown>>).map((o) => o['@type']);
    // Owner indexation cut (19 Dec 2026): non-core words (thin 'the',
    // weak 'smartphone') stay live, own self-canonical, noindex, follow;
    // 21 Dec depth floor: even former core 'ability' is below 150 true words.
    expect(resolveRouteSeo('/dictionary/the')!.robots).toBe('noindex, follow');
    expect(resolveRouteSeo('/dictionary/the')!.canonical).toContain('/dictionary/the');
    expect(resolveRouteSeo('/dictionary/smartphone')!.robots).toBe('noindex, follow');
    expect(resolveRouteSeo('/dictionary/ability')!.robots).toBe('noindex, follow');
    // Owner decision 19 Dec 2026: EVERY en dictionary entry noindex,
    // follow (core included); en hub stays indexable.
    expect(resolveRouteSeo('/en/dictionary/ability', 'en')!.robots).toBe('noindex, follow');
    expect(resolveRouteSeo('/en/dictionary/ability', 'en')!.canonical).toBe(
      'https://eduvelto.com/en/dictionary/ability',
    );
    expect(resolveRouteSeo('/en/dictionary/the', 'en')!.robots).toBe('noindex, follow');
    expect(resolveRouteSeo('/en/dictionary', 'en')!.robots).toBeUndefined();
    expect(typesOf('/dictionary/ability')).not.toContain('DefinedTerm'); // below depth floor
    expect(typesOf('/dictionary/abandonment-xyz')).not.toContain('DefinedTerm');
  });

  it('circular JobPosting carries full address + baseSalary (14 Dec 2026 GSC fix)', () => {
    // Search Console flagged missing postalCode/baseSalary/
    // streetAddress/addressRegion on every JobPosting — all four
    // must stay present, with a real monthly BDT range.
    const slugs = [
      'acc-constable-office-support-recruitment-2026',
      'brri-scientific-officer-recruitment-2026',
      'brri-recruitment-circular-02-2026',
      'sadharan-bima-corporation-recruitment-2026',
      'lged-recruitment-263-posts-2026',
      'pmo-directorate-recruitment-746-posts-2026',
      'bangladesh-bank-assistant-director-recruitment-2026',
      'bwdb-recruitment-879-posts-2026',
      'acc-recruitment-159-posts-2026',
      'bepza-recruitment-332-posts-2026',
      'postal-central-circle-recruitment-490-posts-2026',
      'land-ministry-surveyor-recruitment-2026',
      'bbs-recruitment-196-posts-2026',
    ];
    for (const slug of slugs) {
      const seo = resolveRouteSeo(`/news/${slug}`)!;
      const job = (seo.jsonLd as Array<Record<string, any>>).find(
        (o) => o['@type'] === 'JobPosting',
      )!;
      expect(job, slug).toBeTruthy();
      const addr = job.jobLocation.address;
      expect(addr.streetAddress, slug).toBeTruthy();
      expect(addr.addressLocality, slug).toBeTruthy();
      expect(addr.addressRegion, slug).toBe(slug.startsWith('brri-') ? 'Gazipur' : 'Dhaka');
      expect(addr.postalCode, slug).toMatch(/^\d{4}$/);
      expect(addr.addressCountry, slug).toBe('BD');
      expect(job.baseSalary.currency, slug).toBe('BDT');
      expect(job.baseSalary.value.unitText, slug).toBe('MONTH');
      expect(job.baseSalary.value.minValue, slug).toBeGreaterThan(0);
      expect(job.baseSalary.value.maxValue, slug).toBeGreaterThan(
        job.baseSalary.value.minValue,
      );
    }
  });

  it('every sitemap URL is covered by a firebase.json hosting rewrite (24 Nov 2026)', () => {
    // Caught live 24 Nov 2026: the 4 new policy pages were in the sitemap
    // and in App.tsx but NOT in firebase.json rewrites, so Hosting served
    // 404 for them while /learn/** guides (covered by a glob) worked.
    // A sitemap URL that no rewrite covers is a live 404 for crawlers.
    const raw = readFileSync(
      fileURLToPath(new URL('../../../firebase.json', import.meta.url)),
      'utf8',
    );
    const rewrites = (JSON.parse(raw).hosting.rewrites ?? []) as {
      source: string;
      destination: string;
    }[];
    const covered = (path: string) =>
      rewrites.some(({ source }) =>
        source.endsWith('/**')
          ? path === source.slice(0, -3) || path.startsWith(`${source.slice(0, -3)}/`)
          : path === source,
      );
    const uncovered = SITEMAP_URLS.filter((p) => p !== '/' && !covered(p));
    expect(uncovered).toEqual([]);
  });

  it('WEB-001: /jobs/primary 301-redirects to /jobs/primary-teacher in firebase.json (24 Nov 2026)', () => {
    // /jobs/primary is the plausible shorthand for the Primary teacher
    // section, but the exam key is "primary-teacher" — JobHubPage renders
    // NotFound for :exam=primary (soft 404, HTTP 200). A hosting-level
    // 301 is the fix: crawlers and users land on the real page.
    const raw = readFileSync(
      fileURLToPath(new URL('../../../firebase.json', import.meta.url)),
      'utf8',
    );
    const redirects = (JSON.parse(raw).hosting.redirects ?? []) as {
      source: string;
      destination: string;
      type: number;
    }[];
    const hit = redirects.find((r) => r.source === '/jobs/primary');
    expect(hit).toBeDefined();
    expect(hit!.destination).toBe('/en/jobs/primary-teacher');
    expect(hit!.type).toBe(301);
  });

  it('job hub tabs resolve with Bangla tab names, unknown tabs fall back', () => {
    const mocks = resolveRouteSeo('/jobs/bcs/mocks');
    expect(mocks).not.toBeNull();
    expect(mocks!.title).toContain('মক টেস্ট');
    expect(mocks!.title).not.toContain('mocks');
    const unknownTab = resolveRouteSeo('/jobs/bcs/not-a-tab');
    expect(unknownTab).not.toBeNull();
    expect(unknownTab!.title).toContain('বিসিএস');
    expect(unknownTab!.title).not.toContain('not-a-tab');
  });

  it('unknown job exam slugs resolve to null (no invented page)', () => {
    expect(resolveRouteSeo('/jobs/not-an-exam')).toBeNull();
  });

  it('NU hub tabs and group subject pages share hub/group SEO', () => {
    const tab = resolveRouteSeo('/admissions/national-university/subjects');
    expect(tab).not.toBeNull();
    expect(tab!.title).toContain('জাতীয় বিশ্ববিদ্যালয়');
    const subject = resolveRouteSeo(
      '/admissions/national-university/science/subjects/physics/ami-kingbodontir-kotha-bolchhi',
    );
    expect(subject).not.toBeNull();
    expect(subject!.title).toContain('বিজ্ঞান শাখা');
  });

  it('JSON-LD is Organization + WebSite + WebPage + BreadcrumbList', () => {
    const seo = resolveRouteSeo('/jobs/bcs');
    expect(seo).not.toBeNull();
    const types = (seo!.jsonLd as Array<Record<string, unknown>>).map((o) => o['@type']);
    expect(types).toEqual(['Organization', 'WebSite', 'WebPage', 'BreadcrumbList']);
    const org = seo!.jsonLd![0] as Record<string, unknown>;
    expect(org['sameAs']).toEqual([
      'https://www.youtube.com/@EduveltoBD',
      'https://www.linkedin.com/company/eduvelto',
      'https://www.facebook.com/EduveltoBD',
    ]);
    const crumb = seo!.jsonLd![3] as Record<string, unknown>;
    const items = crumb['itemListElement'] as Array<Record<string, unknown>>;
    expect(items.map((i) => i['name'])).toEqual(['হোম', 'চাকরি প্রস্তুতি', 'বিসিএস']);
  });

  it('tool pages carry a WebApplication object after the BreadcrumbList', () => {
    // Tool-SEO program (27 Nov 2026): every /tools/:slug page gets a
    // WebApplication built from its toolsMeta entry — free offer, Web
    // operating system, category mapped from the tool category.
    for (const lang of ['bn', 'en'] as const) {
      const seo = resolveRouteSeo(`/${lang}/tools/pdf-compressor`, lang);
      expect(seo, lang).not.toBeNull();
      const types = (seo!.jsonLd as Array<Record<string, unknown>>).map((o) => o['@type']);
      expect(types, lang).toEqual([
        'Organization',
        'WebSite',
        'WebPage',
        'BreadcrumbList',
        'WebApplication',
      ]);
      const app = seo!.jsonLd![4] as Record<string, unknown>;
      expect(app['@id']).toBe(`https://eduvelto.com/${lang}/tools/pdf-compressor#webapp`);
      expect(app.url).toBe(`https://eduvelto.com/${lang}/tools/pdf-compressor`);
      expect(app.applicationCategory).toBe('UtilitiesApplication');
      expect(app.operatingSystem).toBe('Web');
      expect(app.isAccessibleForFree).toBe(true);
      expect(app.offers).toEqual({ '@type': 'Offer', price: '0', priceCurrency: 'BDT' });
      // Head and JSON-LD must never disagree on the description.
      expect(app.description).toBe(seo!.description);
    }
  });

  it('Organization JSON-LD names the founder, with no private details', () => {
    // Owner 22 Nov 18:24: his name belongs in the SEO. The founder is
    // named inline (name + jobTitle) and linked to the full Person on
    // /founder, which already carries the approved DOB. No DOB, address
    // or phone may appear in the homepage JSON-LD.
    const org = ORGANIZATION_JSON_LD as unknown as Record<string, unknown>;
    const founder = org['founder'] as Record<string, unknown>;
    expect(founder['name']).toBe('Ali Hasan Mohammed Mizan');
    expect(founder['jobTitle']).toBe('Founder & CEO');
    expect(founder['@id']).toBe('https://eduvelto.com/founder#person');
    expect(org['sameAs']).toEqual([
      'https://www.youtube.com/@EduveltoBD',
      'https://www.linkedin.com/company/eduvelto',
      'https://www.facebook.com/EduveltoBD',
    ]);
    expect((org['areaServed'] as Record<string, unknown>)['name']).toBe('Bangladesh');
    // Brand tagline (owner brief, 17 Dec 2026) replaces the retired
    // "Learn • Grow • Achieve" slogan in the Organization JSON-LD.
    expect(org['slogan']).toBe('Learn Without Limits, Grow Beyond Horizons');
    const flat = JSON.stringify(ORGANIZATION_JSON_LD);
    expect(flat).not.toContain('2005');
    expect(flat).not.toContain('birthDate');
    expect(flat).not.toContain('streetAddress');
    expect(flat).not.toContain('postalCode');
    expect(flat).not.toContain('telephone');
    // foundingLocation (city-level, Cox's Bazar) stays: it shipped with
    // the 22 Nov SEO deploy and is the organisation's location, not a
    // personal address. No street address is ever added here.
  });
});

/** Bangla digits, e.g. 200 -> '২০০' (mirrors bnDigits in seo.ts). */
function bnDigits(n: number): string {
  return String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
}

type ResolvedSeo = NonNullable<ReturnType<typeof resolveRouteSeo>>;

function jsonLdTypes(seo: ResolvedSeo): unknown[] {
  return (seo.jsonLd as Array<Record<string, unknown>>).map((o) => o['@type']);
}

function breadcrumbNames(seo: ResolvedSeo): string[] {
  const crumb = (seo.jsonLd as Array<Record<string, unknown>>).find(
    (o) => o['@type'] === 'BreadcrumbList',
  ) as Record<string, unknown> | undefined;
  expect(crumb, 'no BreadcrumbList in JSON-LD').toBeDefined();
  const items = crumb!['itemListElement'] as Array<Record<string, unknown>>;
  return items.map((i) => i['name'] as string);
}

/** The 23 job subject pages, derived from the canonical lib lists. */
function allJobSubjectPaths(): Array<{ examSlug: string; subjectSlug: string; path: string }> {
  return Object.entries(JOB_SUBJECTS).flatMap(([examSlug, subjects]) =>
    subjects.map((s) => ({
      examSlug,
      subjectSlug: s.slug,
      path: `/jobs/${examSlug}/subjects/${s.slug}`,
    })),
  );
}

/** The 9 NU subject pages: 3 common subjects × 3 groups. */
function allNuSubjectPaths(): string[] {
  return NU_GROUPS.flatMap((g) =>
    NU_SYLLABUS_COMMON_SLUGS.map((s) => `/admissions/national-university/${g.slug}/subjects/${s}`),
  );
}

describe('resolveRouteSeo — SEO 50–100 pages (23 Nov 2026)', () => {
  it('all 23 job subject pages resolve with subject + exam names, verified marks, coming-soon', () => {
    // Per-exam counts pinned to the verified Step 6 lists.
    expect(jobSubjectsForExam('bcs').length).toBe(10);
    expect(jobSubjectsForExam('bank').length).toBe(5);
    expect(jobSubjectsForExam('primary-teacher').length).toBe(4);
    expect(jobSubjectsForExam('ntrca').length).toBe(4);
    const all = allJobSubjectPaths();
    expect(all.length).toBe(23);
    for (const { examSlug, subjectSlug, path } of all) {
      const exam = jobExamBySlug(examSlug)!;
      const subject = JOB_SUBJECTS[examSlug].find((s) => s.slug === subjectSlug)!;
      const seo = resolveRouteSeo(path);
      expect(seo, `no SEO for ${path}`).not.toBeNull();
      // Brand-SEO wave 12: the title keeps the full subject name
      // whenever it fits <=60; the two names that cannot fit even
      // without 'প্রস্তুতি' use the short form (parenthetical
      // stripped, or the wave-12 map) — the full name still stands
      // in the breadcrumb, description and page heading.
      const shortBn = subject.nameBn.replace(/\s*\(.*\)\s*$/, '');
      expect(
        seo!.title.includes(subject.nameBn) || seo!.title.includes(shortBn),
        `${path} title lacks the subject name`,
      ).toBe(true);
      expect(seo!.title, path).toContain(exam.bn);
      expect(subject.marks, `${path} marks must be verified`).not.toBeNull();
      expect(seo!.description, path).toContain(`${bnDigits(subject.marks!)} নম্বর`);
      expect(seo!.description, path).toContain('এখনো চালু হয়নি');
      expect(breadcrumbNames(seo!), path).toEqual([
        'হোম',
        'চাকরি প্রস্তুতি',
        exam.bn,
        subject.nameBn,
      ]);
    }
  });

  it('job subject pages reject cross-exam, unknown-exam and unknown-subject slugs', () => {
    // Ethics is a BCS subject, not a Bank one.
    expect(resolveRouteSeo('/jobs/bank/subjects/ethics')).toBeNull();
    // DG Food has no verified subjects at all.
    expect(resolveRouteSeo('/jobs/dgfood/subjects/bangla')).toBeNull();
    expect(resolveRouteSeo('/jobs/bcs/subjects/not-a-subject')).toBeNull();
  });

  it('all 9 NU subject pages resolve with group name, verified circular wording and draft wording', () => {
    expect(NU_SYLLABUS_COMMON_SLUGS).toEqual(['bangla', 'english', 'general-knowledge']);
    expect(NU_GROUPS.length).toBe(3);
    const paths = allNuSubjectPaths();
    expect(paths.length).toBe(9);
    for (const path of paths) {
      // '/admissions/national-university/<group>/subjects/<subject>'
      const [, , , groupSlug, , subjectSlug] = path.split('/');
      const group = NU_GROUPS.find((g) => g.slug === groupSlug)!;
      const subj = nuSyllabusSubjectBySlug(subjectSlug)!;
      const seo = resolveRouteSeo(path);
      expect(seo, `no SEO for ${path}`).not.toBeNull();
      expect(seo!.title, path).toContain(group.bn);
      expect(seo!.title, path).toContain(subj.nameBn);
      expect(seo!.description, path).toContain('বিজ্ঞপ্তি থেকে যাচাইকৃত');
      expect(seo!.description, path).toContain('খসড়া');
    }
  });

  it('NU group-block slugs and unknown subjects resolve to null', () => {
    // Group-40 blocks render the not-found card by design — not pages.
    expect(
      resolveRouteSeo('/admissions/national-university/science/subjects/group-science'),
    ).toBeNull();
    expect(
      resolveRouteSeo('/admissions/national-university/humanities/subjects/group-humanities'),
    ).toBeNull();
    expect(
      resolveRouteSeo('/admissions/national-university/business/subjects/group-business'),
    ).toBeNull();
    expect(
      resolveRouteSeo('/admissions/national-university/science/subjects/not-a-subject'),
    ).toBeNull();
  });

  it('all 5 class pages resolve; all 5 with books are in the sitemap', () => {
    expect(CLASS_LEVELS.length).toBe(5);
    // Brand-SEO wave 1, F-06: class-6-8 had no books yet, so it was
    // out of the sitemap (and noindexed) until Class 6–8 had real
    // books. 12 Class 8 books landed 5 Dec 2026, so it is back in
    // the sitemap in the same commit that removed the noindex.
    const sitemapClassSlugs = SITEMAP_URLS.filter((p) => p.startsWith('/class/')).map((p) =>
      p.replace('/class/', ''),
    );
    expect(sitemapClassSlugs.sort()).toEqual([
      'class-6-8',
      'class-9-10',
      'hsc',
      'madrasa',
      'technical',
    ]);
    for (const level of CLASS_LEVELS) {
      const seo = resolveRouteSeo(`/class/${level.slug}`);
      expect(seo, `/class/${level.slug}`).not.toBeNull();
      expect(seo!.title, level.slug).toContain(level.bn);
    }
  });

  it('class 6–8 now has Class 8 books; 9–10 / HSC do not say content is missing', () => {
    // 5 Dec 2026 (library rollout): 12 Class 8 books landed, so the
    // level has real content — its description no longer says the
    // books have not arrived, and the lib agrees.
    for (const slug of ['class-6-8']) {
      const seo = resolveRouteSeo(`/class/${slug}`)!;
      expect(seo.description, slug).not.toContain('আসেনি');
      expect(seo.description, slug).not.toContain('আসছে');
      expect(CLASS_LEVELS.find((c) => c.slug === slug)!.educationType, slug).toBe('Class 8');
    }
    for (const slug of ['class-9-10', 'hsc']) {
      const seo = resolveRouteSeo(`/class/${slug}`)!;
      expect(seo.description, slug).not.toContain('আসেনি');
      expect(seo.description, slug).not.toContain('আসছে');
    }
  });

  it('resolveFallbackSeo noindexes junk URLs with NO canonical (Phase 3.1)', () => {
    const home = resolveRouteSeo('/')!;
    const junk = resolveFallbackSeo('/jobs/primary');
    expect(junk).not.toBeNull();
    expect(junk!.robots).toBe('noindex, nofollow');
    expect(junk!.canonical).toBeUndefined();
    expect(junk!.title).toBe(home.title);
    expect(junk!.description).toBe(home.description);
    // /founder resolves in resolveRouteSeo since Phase 2, so the
    // fallback is never applied to it — but the function itself no
    // longer special-cases it either.
    expect(resolveFallbackSeo('/founder')!.robots).toBe('noindex, nofollow');
    const login = resolveFallbackSeo('/login');
    expect(login).not.toBeNull();
    expect(login!.robots).toBe('noindex, nofollow');
    // Fallback is a separate function — resolveRouteSeo still returns
    // null for unknown slugs; do not change that behaviour.
    expect(resolveRouteSeo('/jobs/not-an-exam')).toBeNull();
    expect(resolveRouteSeo('/jobs/primary')).toBeNull();
  });

  it('sitemap <lastmod> only on news/answers with real verifiedDate (F7 refined, 21 Dec 2026)', () => {
    // F7: stamping EVERY URL with the build date is a false freshness
    // signal. News + answers carry a real per-item verifiedDate, so
    // only those URLs emit <lastmod>; dictionary/tools/convert omit it.
    const xml = readFileSync(
      fileURLToPath(new URL('../../../public/sitemap.xml', import.meta.url)),
      'utf8',
    );
    const blocks = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]);
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(blocks.length).toBe(locs.length);
    let withLastmod = 0;
    for (const block of blocks) {
      const loc = /<loc>([^<]+)<\/loc>/.exec(block)?.[1] ?? '';
      const lastmod = /<lastmod>([^<]+)<\/lastmod>/.exec(block)?.[1];
      if (lastmod) {
        withLastmod += 1;
        // bn + en locs both carry the content verifiedDate
        // (lane E, 21 Dec 2026).
        expect(loc).toMatch(/\/(bn|en)\/(news|answers)\/[^/]+$/);
        expect(lastmod).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }
    }
    // (104 news detail + 168 answers detail) x bn/en locs at
    // 21 Dec 2026, after the thin-answers sitemap exclusion;
    // floor allows growth.
    expect(withLastmod).toBeGreaterThanOrEqual(500);
    expect(withLastmod).toBeLessThan(locs.length / 2);
  });
  it('committed public/robots.txt equals buildRobotsTxt() exactly (F4, 8 Dec 2026)', () => {
    // The committed copy used to contradict the generated file (it
    // Disallow:ed /books/ and missed /app/ + /bn/search). The live
    // file is whichever the build serves, so the committed copy must
    // be byte-identical to the generator output.
    const committed = readFileSync(
      fileURLToPath(new URL('../../../public/robots.txt', import.meta.url)),
      'utf8',
    );
    expect(committed).toBe(buildRobotsTxt());
    expect(committed).not.toContain('Disallow: /books/');
  });

  it('/convert/:pair resolves pair SEO; unknown pairs resolve to null (F5, 8 Dec 2026)', () => {
    const kgLb = resolveRouteSeo('/convert/kg-to-lb')!;
    expect(kgLb).not.toBeNull();
    expect(kgLb.title).toBe('কিলোগ্রাম থেকে পাউন্ড | Eduvelto');
    expect(resolveRouteSeo('/convert/kg-to-lb', 'en')!.title).toBe('Kilogram to Pound | Eduvelto');
    expect(kgLb.canonical).toBe('https://eduvelto.com/bn/convert/kg-to-lb');
    // Same-unit, currency (no live rate source) and malformed pairs
    // are not registry pairs — they fall back to the noindex home SEO.
    expect(resolveRouteSeo('/convert/kg-to-kg')).toBeNull();
    expect(resolveRouteSeo('/convert/usd-to-bdt')).toBeNull();
    expect(resolveRouteSeo('/convert/not-a-pair')).toBeNull();
    // Long-tail pair outside the 74 sitemap subset: live with
    // self-canonical but noindex, follow (accel-v7 lane2) — it must
    // never serve the home shell/canonical again.
    const mmCm = resolveRouteSeo('/convert/mm-to-cm')!;
    expect(mmCm.canonical).toBe('https://eduvelto.com/bn/convert/mm-to-cm');
    expect(mmCm.robots).toBe('noindex, follow');
    expect(resolveRouteSeo('/convert/cm-to-mm')!.robots).toBe('noindex, follow');
    expect(resolveRouteSeo('/convert/kg-to-lb')!.robots).toBeUndefined();
  });

  it('forbidden-claim sweep over every sitemap URL + all 23 job + 9 NU subject pages + 8 noindexed pages', () => {
    const swept = new Set([
      ...SITEMAP_URLS,
      ...allJobSubjectPaths().map((p) => p.path),
      ...allNuSubjectPaths(),
      // MERGE 23 Nov 2026 (AdSense Part 1 onto main 9a65524): the 8
      // noindexed public pages (5 health, /ai-teacher, /jobs/circulars,
      // /jobs/calendar) are out of the sitemap but STILL swept — their
      // copy must pass the same claim gates as sitemap pages.
      '/health',
      '/health/medicines',
      '/health/diseases',
      '/health/doctors',
      '/health/hospitals',
      '/ai-teacher',
      '/jobs/circulars',
      '/jobs/calendar',
      // (Class 1–5 was removed from the platform 27 Nov 2026.)
      // 5 Dec 2026: /class/class-6-8 is back IN the sitemap (12 Class 8
      // books landed), so it is swept as a sitemap page — no longer
      // listed here as an extra thin-class page.
    ]);
    // AdSense Part 1 (23 Nov 2026): subject pages are mostly OUT of
    // the sitemap now (noindexed thin pages) but are STILL swept —
    // the sweep is the sitemap, plus the 22 job
    // subject pages and 9 NU subject pages not in the sitemap
    // (BCS English is in both, counted once), plus the 8 noindexed
    // public pages above (none is in the sitemap or a subject path).
    // 5 Dec 2026: the thin class page moved into the sitemap, so the
    // extra count is 39, not 40.
    expect(swept.size).toBe(SITEMAP_URLS.length + 39);
    for (const path of swept) {
      const seo = resolveRouteSeo(path);
      expect(seo, `no SEO for swept path ${path}`).not.toBeNull();
      expect(seo!.title, `title ${path}`).not.toMatch(FORBIDDEN_RANK_CLAIM);
      expect(seo!.description, `description ${path}`).not.toMatch(FORBIDDEN_RANK_CLAIM);
      const d = seo!.description;
      if (d.includes('মক টেস্ট') || d.includes('MCQ অনুশীলন')) {
        expect(d, `unqualified live-practice claim in ${path}`).toContain('এখনো চালু হয়নি');
      }
      expect(d, `প্রশ্নব্যাংক offered as live in ${path}`).not.toContain('প্রশ্নব্যাংক');
      if (d.includes('AI শিক্ষক')) {
        // The /ai-teacher page is a scripted demo, not live AI.
        expect(d, `AI teacher presented as live in ${path}`).toContain('আসল এআই নয়');
      }
      // "যাচাইকৃত ধরন" gate, extended to subject pages: it may appear
      // only on a per-exam page whose pattern is verified /
      // last_verified (with "শেষ" for the latter). Subject pages use
      // "যাচাইকৃত সিলেবাসে" instead — never "যাচাইকৃত ধরন".
      if (path.includes('/subjects/')) {
        expect(d, path).not.toContain('যাচাইকৃত ধরন');
      }
      if (d.includes('যাচাইকৃত ধরন')) {
        // Per-exam pages AND their tab pages (/jobs/bcs/subjects,
        // /jobs/bcs/mocks, …) share the exam description, so the gate
        // allows one optional tab segment after the exam slug.
        const m = path.match(/^\/jobs\/([^/]+)(?:\/[^/]+)?$/);
        expect(m, `'যাচাইকৃত ধরন' outside a per-exam page: ${path}`).not.toBeNull();
        const status = jobPatternStatus(m![1]);
        expect(['verified', 'last_verified']).toContain(status);
        if (status === 'last_verified') expect(d, path).toContain('শেষ');
      }
    }
  });

  it('/jobs emits an ItemList of exactly the 15 exam hubs; /jobs/bcs does not', () => {
    expect(JOB_EXAMS.length).toBe(15);
    const jobs = resolveRouteSeo('/jobs')!;
    expect(jsonLdTypes(jobs)).toEqual([
      'Organization',
      'WebSite',
      'WebPage',
      'BreadcrumbList',
      'ItemList',
    ]);
    const itemList = (jobs.jsonLd as Array<Record<string, unknown>>)[4];
    const items = itemList['itemListElement'] as Array<Record<string, unknown>>;
    expect(items.length).toBe(15);
    expect(items.map((i) => i['url'])).toEqual(
      JOB_EXAMS.map((e) => `${SITE_URL}/bn/jobs/${e.slug}`),
    );
    const bcs = resolveRouteSeo('/jobs/bcs')!;
    expect(jsonLdTypes(bcs)).toEqual(['Organization', 'WebSite', 'WebPage', 'BreadcrumbList']);
  });

  it('OG constants are the 1200x630 social image', () => {
    expect(OG_IMAGE_URL).toBe('https://eduvelto.com/og-image.jpg');
    expect(OG_IMAGE_URL).toBe(`${SITE_URL}/og-image.jpg`);
    expect(OG_IMAGE_WIDTH).toBe(1200);
    expect(OG_IMAGE_HEIGHT).toBe(630);
  });
});

describe('resolveRouteSeo — non-content routes resolve to null', () => {
  it('/founder resolves since Phase 2 (SEO moved into SeoHead data)', () => {
    // FounderPage no longer owns its SEO client-side via useSeo.
    expect(resolveRouteSeo('/founder')).not.toBeNull();
  });

  it('auth, admin, CEO and dashboards are not content', () => {
    for (const path of [
      '/login',
      '/register',
      '/register/role',
      '/admin',
      '/admin/jobs',
      '/ceo',
      '/ceo/approvals',
      '/ceo/users',
      '/profile',
      '/dashboard',
      '/student',
      '/teacher',
      '/guardian',
      '/jobs/dashboard',
      '/admissions/dashboard',
    ]) {
      expect(resolveRouteSeo(path), path).toBeNull();
    }
  });

  it('app-internal routes are not content', () => {
    // /exam + /progress are NOT here any more (23:00 check, 25 Nov
    // 2026): they are public pages in the sitemap now, with real SEO
    // in seo.ts — see the bare-canonical test above.
    for (const path of [
      '/routine',
      '/directory',
      '/quiz/abc',
      '/books/abc/chapters/def',
      '/lessons/abc',
      '/subjects/abc',
      '/library/some-book',
      '/class/class-9',
      '/social',
    ]) {
      expect(resolveRouteSeo(path), path).toBeNull();
    }
  });
});

describe('resolveRouteSeo — AdSense Part 1 noindex + BCS English practice (23 Nov 2026)', () => {
  it('thin pages are noindexed but still resolve (live for users, not deleted)', () => {
    const noindexed = [
      // Every job subject page except BCS English.
      ...allJobSubjectPaths()
        .map((p) => p.path)
        .filter((p) => p !== '/jobs/bcs/subjects/english'),
      // Every NU subject page.
      ...allNuSubjectPaths(),
      '/health',
      '/health/medicines',
      '/health/diseases',
      '/health/doctors',
      '/health/hospitals',
      '/jobs/circulars',
      '/jobs/calendar',
      '/ai-teacher',
    ];
    expect(noindexed.length).toBe(22 + 9 + 5 + 2 + 1);
    for (const path of noindexed) {
      const seo = resolveRouteSeo(path);
      expect(seo, `no SEO for ${path}`).not.toBeNull();
      expect(seo!.robots, path).toBe('noindex, nofollow');
      expect(SITEMAP_URLS, path).not.toContain(path);
    }
  });

  it('BCS English subject page stays indexable and in the sitemap', () => {
    const seo = resolveRouteSeo('/jobs/bcs/subjects/english')!;
    expect(seo.robots).toBeUndefined();
    expect(SITEMAP_URLS).toContain('/jobs/bcs/subjects/english');
  });

  it('the 6 new BCS English routes resolve, are indexable, and are in the sitemap', () => {
    const paths = [
      '/jobs/bcs/practice/english',
      '/jobs/bcs/practice/english/grammar',
      '/jobs/bcs/practice/english/vocabulary',
      '/jobs/bcs/practice/english/reading',
      '/learn/bcs-english-tense',
      '/learn/bcs-english-preposition',
    ];
    for (const path of paths) {
      const seo = resolveRouteSeo(path);
      expect(seo, `no SEO for ${path}`).not.toBeNull();
      expect(seo!.robots, path).toBeUndefined();
      expect(seo!.title.length, path).toBeGreaterThan(10);
      expect(seo!.description.length, path).toBeGreaterThan(40);
      expect(seo!.canonical, path).toBe(`${SITE_URL}/bn${path}`);
      expect(SITEMAP_URLS, path).toContain(path);
    }
  });

  it('practice hub says practice is live (no count); mocks still in preparation', () => {
    const hub = resolveRouteSeo('/jobs/bcs/practice/english')!;
    expect(hub.description).toContain('ব্যাকরণ, শব্দভান্ডার ও রিডিং');
    expect(hub.description).not.toContain('৩৫টি');
    expect(hub.description).toContain('প্রস্তুত হচ্ছে');
  });

  it('practice hub emits an ItemList of exactly its 3 child sections', () => {
    const hub = resolveRouteSeo('/jobs/bcs/practice/english')!;
    expect(jsonLdTypes(hub)).toEqual([
      'Organization',
      'WebSite',
      'WebPage',
      'BreadcrumbList',
      'ItemList',
    ]);
    const itemList = (hub.jsonLd as Array<Record<string, unknown>>)[4];
    const items = itemList['itemListElement'] as Array<Record<string, unknown>>;
    expect(items.map((i) => i['url'])).toEqual([
      `${SITE_URL}/bn/jobs/bcs/practice/english/grammar`,
      `${SITE_URL}/bn/jobs/bcs/practice/english/vocabulary`,
      `${SITE_URL}/bn/jobs/bcs/practice/english/reading`,
    ]);
  });

  it('new routes carry real Bangla breadcrumbs, never raw slugs', () => {
    expect(breadcrumbNames(resolveRouteSeo('/jobs/bcs/practice/english')!)).toEqual([
      'হোম',
      'চাকরি প্রস্তুতি',
      'বিসিএস',
      'অনুশীলন',
      'ইংরেজি',
    ]);
    expect(breadcrumbNames(resolveRouteSeo('/jobs/bcs/practice/english/grammar')!)).toEqual([
      'হোম',
      'চাকরি প্রস্তুতি',
      'বিসিএস',
      'অনুশীলন',
      'ইংরেজি',
      'ব্যাকরণ',
    ]);
    expect(breadcrumbNames(resolveRouteSeo('/learn/bcs-english-tense')!)).toEqual([
      'হোম',
      'বিসিএস ইংরেজি',
      'টেন্স',
    ]);
  });

  it('/jobs copy now says BCS English practice is live; mocks still in preparation', () => {
    for (const path of ['/jobs', '/jobs/common']) {
      const seo = resolveRouteSeo(path)!;
      expect(seo.description, path).toContain('বিসিএস ইংরেজি অনুশীলন এখন চালু');
      expect(seo.description, path).toContain('মক পরীক্ষা এখনো প্রস্তুত হচ্ছে');
    }
    // Audit m22 (24 Nov 2026): the BCS sentence was irrelevant on
    // admission pages — it must NOT appear there any more; the
    // admission pages carry admission-specific live facts instead.
    for (const path of [
      '/admissions',
      '/admissions/national-university',
      '/admissions/national-university/humanities',
      '/admissions/national-university/science',
      '/admissions/national-university/business',
    ]) {
      expect(resolveRouteSeo(path)!.description, path).not.toContain('বিসিএস ইংরেজি');
    }
    // And the collective pages still never claim a verified pattern.
    for (const path of ['/jobs', '/admissions', '/admissions/national-university']) {
      expect(resolveRouteSeo(path)!.description, path).not.toContain('যাচাইকৃত');
    }
  });
});

describe('resolveRouteSeo — SEO pass 24 Nov 2026 (owner order "SEO korba ajk 100")', () => {
  function itemListOf(seo: ResolvedSeo): Record<string, unknown> {
    const list = (seo.jsonLd as Array<Record<string, unknown>>).find(
      (o) => o['@type'] === 'ItemList',
    );
    expect(list, 'no ItemList in JSON-LD').toBeDefined();
    return list!;
  }

  it('lesson pages carry no draft wording and no verification claim, and carry Article JSON-LD', () => {
    // Completed 22 Dec 2026 (Present Perfect + by/with/from/of
    // sections added): draft meta wording removed, no verified claim.
    for (const path of ['/learn/bcs-english-tense', '/learn/bcs-english-preposition']) {
      const seo = resolveRouteSeo(path)!;
      expect(seo.description, path).not.toContain('খসড়া পাঠ');
      expect(seo.description, path).not.toContain('শিক্ষক যাচাইয়ের অপেক্ষায়');
      expect(seo.description, path).not.toContain('যাচাইকৃত');
      expect(jsonLdTypes(seo)).toContain('Article');
      const article = (seo.jsonLd as Array<Record<string, unknown>>).find(
        (o) => o['@type'] === 'Article',
      )!;
      expect(article['headline']).toBe(seo.title);
      expect(article['datePublished']).toBe('2026-11-23');
      expect(article['inLanguage']).toBe('bn');
    }
  });

  it('/learn hub emits an ItemList of its 90 guides + 2 lessons + the practice hub', () => {
    const seo = resolveRouteSeo('/learn')!;
    const items = itemListOf(seo)['itemListElement'] as Array<Record<string, unknown>>;
    expect(items.map((i) => i['url'])).toEqual([
      `${SITE_URL}/bn/learn/bcs-preparation-guide`,
      `${SITE_URL}/bn/learn/bank-job-preparation`,
      `${SITE_URL}/bn/learn/primary-teacher-preparation`,
      `${SITE_URL}/bn/learn/ntrca-preparation`,
      `${SITE_URL}/bn/learn/nu-admission-guide`,
      `${SITE_URL}/bn/learn/english-grammar-basics`,
      `${SITE_URL}/bn/learn/scholarship-guide`,
      `${SITE_URL}/bn/learn/what-is-ai`,
      `${SITE_URL}/bn/learn/cv-writing-guide`,
      `${SITE_URL}/bn/learn/budget-planner-guide`,
      `${SITE_URL}/bn/learn/revision-strategy`,
      `${SITE_URL}/bn/learn/note-taking-guide`,
      `${SITE_URL}/bn/learn/time-management-students`,
      `${SITE_URL}/bn/learn/english-writing-basics`,
      `${SITE_URL}/bn/learn/online-safety-guide`,
      `${SITE_URL}/bn/learn/bangla-spelling-common-mistakes`,
      `${SITE_URL}/bn/learn/computer-basics-students`,
      `${SITE_URL}/bn/learn/exam-day-strategy`,
      `${SITE_URL}/bn/learn/mcq-answering-techniques`,
      `${SITE_URL}/bn/learn/memory-techniques-students`,
      `${SITE_URL}/bn/learn/study-routine-job-seekers`,
      `${SITE_URL}/bn/learn/healthy-habits-students`,
      `${SITE_URL}/bn/learn/digital-skills-basics`,
      `${SITE_URL}/bn/learn/exam-anxiety-management`,
      `${SITE_URL}/bn/learn/presentation-skills`,
      `${SITE_URL}/bn/learn/group-study-guide`,
      `${SITE_URL}/bn/learn/english-vocabulary-building`,
      `${SITE_URL}/bn/learn/effective-reading-habits`,
      `${SITE_URL}/bn/learn/self-motivation-students`,
      `${SITE_URL}/bn/learn/how-to-use-free-library`,
      `${SITE_URL}/bn/learn/how-to-use-job-practice`,
      `${SITE_URL}/bn/learn/how-to-use-ai-assistant`,
      `${SITE_URL}/bn/learn/how-to-use-opportunity-hub`,
      `${SITE_URL}/bn/learn/how-to-use-life-services`,
      `${SITE_URL}/bn/learn/spoken-english-practice`,
      `${SITE_URL}/bn/learn/goal-setting-students`,
      `${SITE_URL}/bn/learn/staying-focused-studying`,
      `${SITE_URL}/bn/learn/sleep-and-study`,
      `${SITE_URL}/bn/learn/reading-comprehension-strategies`,
      `${SITE_URL}/bn/learn/learning-with-phone`,
      `${SITE_URL}/bn/learn/asking-questions-class`,
      `${SITE_URL}/bn/guides/bcs-bangla-preparation`,
      `${SITE_URL}/bn/guides/bcs-english-preparation`,
      `${SITE_URL}/bn/guides/bcs-math-mental-ability`,
      `${SITE_URL}/bn/guides/bcs-science-ict-preparation`,
      `${SITE_URL}/bn/guides/primary-bangla-english-preparation`,
      `${SITE_URL}/bn/guides/primary-math-gk-preparation`,
      `${SITE_URL}/bn/guides/primary-viva-preparation`,
      `${SITE_URL}/bn/guides/bank-math-preparation`,
      `${SITE_URL}/bn/guides/bank-english-gk-preparation`,
      `${SITE_URL}/bn/guides/ntrca-written-exam-preparation`,
      `${SITE_URL}/bn/guides/ntrca-viva-subject-preparation`,
      `${SITE_URL}/bn/guides/gst-admission-preparation`,
      `${SITE_URL}/bn/guides/du-admission-preparation`,
      `${SITE_URL}/bn/guides/nctb-books-study-method`,
      `${SITE_URL}/bn/guides/nctb-revision-before-exams`,
      `${SITE_URL}/bn/guides/ssc-hsc-gpa-calculation-guide`,
      `${SITE_URL}/bn/guides/nu-cgpa-calculation-guide`,
      `${SITE_URL}/bn/guides/land-measurement-bangladesh-guide`,
      `${SITE_URL}/bn/guides/govt-job-age-calculation-guide`,
      `${SITE_URL}/bn/guides/bcs-exam-pattern-strategy-guide`,
      `${SITE_URL}/bn/guides/safe-pdf-usage-guide`,
      `${SITE_URL}/bn/guides/loan-emi-calculation-guide`,
      `${SITE_URL}/bn/guides/bmi-healthy-weight-guide`,
      `${SITE_URL}/bn/guides/age-calculation-guide`,
      `${SITE_URL}/bn/guides/qr-code-image-tools-guide`,
      `${SITE_URL}/bn/guides/negative-sentences-class-3`,
      `${SITE_URL}/bn/guides/pdf-compress-guide`,
      `${SITE_URL}/bn/guides/pdf-merge-guide`,
      `${SITE_URL}/bn/guides/pdf-split-guide`,
      `${SITE_URL}/bn/guides/pdf-to-word-guide`,
      `${SITE_URL}/bn/guides/image-to-pdf-guide`,
      `${SITE_URL}/bn/guides/pdf-to-jpg-guide`,
      `${SITE_URL}/bn/guides/pdf-rotate-guide`,
      `${SITE_URL}/bn/guides/pdf-remove-pages-guide`,
      `${SITE_URL}/bn/guides/pdf-watermark-guide`,
      `${SITE_URL}/bn/guides/pdf-protect-guide`,
      `${SITE_URL}/bn/guides/scan-to-pdf-guide`,
      `${SITE_URL}/bn/guides/pdf-sign-guide`,
      `${SITE_URL}/bn/guides/pdf-ocr-guide`,
      `${SITE_URL}/bn/guides/cv-writing-freshers-guide`,
      `${SITE_URL}/bn/guides/cover-letter-writing-guide`,
      `${SITE_URL}/bn/guides/typing-speed-improve-guide`,
      `${SITE_URL}/bn/guides/compound-interest-calculation-guide`,
      `${SITE_URL}/bn/guides/discount-vat-profit-calculation-guide`,
      `${SITE_URL}/bn/guides/image-compress-resize-guide`,
      `${SITE_URL}/bn/guides/percentage-calculation-guide`,
      `${SITE_URL}/bn/guides/bmr-tdee-calorie-guide`,
      `${SITE_URL}/bn/guides/digital-signature-maker-guide`,
      `${SITE_URL}/bn/guides/vwb-application-guide`,
      `${SITE_URL}/bn/learn/bcs-english-tense`,
      `${SITE_URL}/bn/learn/bcs-english-preposition`,
      `${SITE_URL}/bn/jobs/bcs/practice/english`,
    ]);
  });

  it('/opportunities hub emits an ItemList of exactly the published seed listings', () => {
    const published = OPPORTUNITY_SEED.filter((o) => isPublished(o));
    expect(published.length).toBe(51); // +3 opportunities 22 Dec 2026
    const seo = resolveRouteSeo('/opportunities')!;
    const items = itemListOf(seo)['itemListElement'] as Array<Record<string, unknown>>;
    expect(items.map((i) => i['url'])).toEqual(
      published.map((o) => `${SITE_URL}/opportunities/${o.docId}`),
    );
    expect(items.map((i) => i['name'])).toEqual(published.map((o) => o.titleBn));
  });

  it('all 11 opportunity detail pages + 4 guide pages resolve with real Bangla breadcrumbs', () => {
    for (const o of OPPORTUNITY_SEED.filter((x) => isPublished(x))) {
      const seo = resolveRouteSeo(`/opportunities/${o.docId}`);
      expect(seo, o.docId).not.toBeNull();
      expect(seo!.robots, o.docId).toBeUndefined();
      expect(breadcrumbNames(seo!)).toEqual(['হোম', 'সুযোগ হাব', o.titleBn]);
    }
    // 16 Dec 2026 alias consolidation: /opportunities/cv-builder
    // 301s to the canonical CV tool, so it has no SEO entry.
    expect(resolveRouteSeo('/opportunities/cv-builder')).toBeNull();
    expect(resolveRouteSeo('/jobs/grade-11-20/typing')).toBeNull();
    expect(breadcrumbNames(resolveRouteSeo('/opportunities/interview-prep')!)).toEqual([
      'হোম',
      'সুযোগ হাব',
      'ইন্টারভিউ প্রস্তুতি',
    ]);
    expect(breadcrumbNames(resolveRouteSeo('/opportunities/income')!)).toEqual([
      'হোম',
      'সুযোগ হাব',
      'বৈধ অনলাইন আয়',
    ]);
  });

  it('unpublished/unknown opportunity details resolve to null (never indexable)', () => {
    expect(resolveRouteSeo('/opportunities/not-a-listing')).toBeNull();
  });

  it('/life hub + long life titles fit search-result length (title <= 60, description <= 160)', () => {
    const hub = resolveRouteSeo('/life')!;
    expect(hub.title.length).toBeLessThanOrEqual(60);
    expect(hub.description.length).toBeLessThanOrEqual(160);
    expect(hub.description).toContain('Eduvelto');
    for (const path of ['/life/health', '/life/government']) {
      expect(resolveRouteSeo(path)!.title.length, path).toBeLessThanOrEqual(60);
    }
  });

  it('new-section breadcrumbs never use raw slugs', () => {
    for (const path of [
      '/life/budget',
      '/life/calculators',
      '/life/converters',
      '/life/planner',
      '/life/pdf-tools',
      '/life/health',
      '/life/government',
      '/life/travel',
      '/life/services',
      '/opportunities',
          '/opportunities/interview-prep',
      '/opportunities/career-guidance',
      '/opportunities/entrepreneurship',
      '/opportunities/income',
    ]) {
      const names = breadcrumbNames(resolveRouteSeo(path)!);
      expect(names[0]).toBe('হোম');
      for (const name of names) {
        expect(name, path).not.toMatch(/^[a-z-]+$/);
      }
    }
  });
});

describe('resolveRouteSeo — brand-SEO wave 1 (24 Nov 2026)', () => {
  it('Organization JSON-LD no longer promises Class 1–8', () => {
    const org = ORGANIZATION_JSON_LD as unknown as Record<string, unknown>;
    const desc = org['description'] as string;
    expect(desc).not.toContain('Class 1');
    expect(desc).toContain('Class 9');
    expect(desc).toContain('Madrasa');
    expect(desc).toContain('free Bangladeshi digital education and life services platform');
    expect(org['sameAs']).toEqual([
      'https://www.youtube.com/@EduveltoBD',
      'https://www.linkedin.com/company/eduvelto',
      'https://www.facebook.com/EduveltoBD',
    ]);
  });

  it('class 6–8 is indexed now that Class 8 books landed, with honest copy', () => {
    // 5 Dec 2026 (library rollout): 12 Class 8 books landed — the
    // page left the noindex set and re-entered the sitemap.
    for (const slug of ['class-6-8']) {
      const seo = resolveRouteSeo(`/class/${slug}`)!;
      expect(seo.robots, slug).toBeUndefined();
      expect(seo.description, slug).toContain('৮ম শ্রেণির');
      expect(seo.description, slug).not.toContain('আসেনি');
      expect(seo.description, slug).not.toContain('আসছে');
    }
    for (const slug of ['class-9-10', 'hsc']) {
      expect(resolveRouteSeo(`/class/${slug}`)!.robots, slug).toBeUndefined();
    }
  });

  it('all 90 guides resolve with Article JSON-LD and wording matching their review state', () => {
    expect(PUBLIC_GUIDES).toHaveLength(90);
    // No guide carries a badge, draft wording or a verification
    // claim. GST + DU admission (the last needsReview guides) were
    // completed 22 Dec 2026; the loop below still guards the
    // needsReview branch so a future draft guide must word its
    // meta honestly.
    let draftCount = 0;
    for (const guide of PUBLIC_GUIDES) {
      const seo = resolveRouteSeo(guide.path);
      expect(seo, `no SEO for ${guide.path}`).not.toBeNull();
      const en = resolveRouteSeo(guide.path, 'en')!;
      if ((guide.needsReview?.length ?? 0) > 0) {
        draftCount++;
        expect(seo!.description, guide.path).toContain('খসড়া পাঠ');
        expect(seo!.description, guide.path).toContain('শিক্ষক যাচাইয়ের অপেক্ষায়');
        expect(seo!.description, guide.path).not.toContain('যাচাইকৃত');
        expect(en.description, guide.path).toContain('awaiting teacher review');
        expect(en.description, guide.path).not.toContain('Verified:');
      } else {
        expect(seo!.description, guide.path).not.toContain('যাচাইকৃত');
        expect(seo!.description, guide.path).not.toContain('খসড়া পাঠ');
        expect(seo!.description, guide.path).not.toContain('শিক্ষক যাচাইয়ের অপেক্ষায়');
        expect(en.description, guide.path).not.toContain('Verified:');
        expect(en.description, guide.path).not.toContain('awaiting teacher review');
      }
      expect(seo!.robots, guide.path).toBeUndefined();
      expect(jsonLdTypes(seo!)).toContain('Article');
      const article = (seo!.jsonLd as Array<Record<string, unknown>>).find(
        (o) => o['@type'] === 'Article',
      )!;
      expect(article['headline']).toBe(seo!.title);
      expect(article['inLanguage']).toBe('bn');
      // Phase 2 (25 Nov 2026) + trust/content batch (28 Nov 2026):
      // the 41 Study Guides are free and
      // carry their own updatedAt as datePublished/dateModified;
      // the 41 older guides keep 2026-11-24 and no dateModified.
      expect(article['isAccessibleForFree']).toBe(true);
      expect(article['datePublished']).toBe(guide.updatedAt ?? '2026-11-24');
      if (guide.updatedAt) expect(article['dateModified']).toBe(guide.updatedAt);
      else expect(article).not.toHaveProperty('dateModified');
      const hub = guide.path.startsWith('/guides/') ? 'গাইড' : 'পাঠ';
      expect(breadcrumbNames(seo!)).toEqual(['হোম', hub, guide.crumbBn]);
    }
    // No guide records review-needed passages (22 Dec 2026).
    expect(draftCount).toBe(0);
  });

  it('/guides hub emits an ItemList of its 49 Study Guides', () => {
    const seo = resolveRouteSeo('/guides')!;
    const list = (seo.jsonLd as Array<Record<string, unknown>>).find(
      (o) => o['@type'] === 'ItemList',
    )!;
    expect(list, 'no ItemList in JSON-LD').toBeDefined();
    const items = list['itemListElement'] as Array<Record<string, unknown>>;
    expect(items.map((i) => i['url'])).toEqual(
      PUBLIC_GUIDES.filter((g) => g.path.startsWith('/guides/')).map(
        (g) => `${SITE_URL}/bn${g.path}`,
      ),
    );
    expect(items).toHaveLength(49);
  });

describe('resolveRouteSeo — tools hub meta carries no count (Day-2 no-numbers, 1 Dec 2026)', () => {
  it('/tools hub meta names free tools with no count, never a hardcoded number', () => {
    const bn = resolveRouteSeo('/bn/tools')!;
    expect(bn.description).toContain('ফ্রি টুল');
    expect(bn.description).not.toContain('১৪১টি');
    expect(bn.description).not.toMatch(/[০-৯]+টি ফ্রি টুল/);
    const en = resolveRouteSeo('/tools', 'en')!;
    expect(en.description).toContain('Free tools');
    expect(en.description).not.toContain('141 free tools');
    expect(en.description).not.toMatch(/\d+ free tools/);
    // Phase 3 SEO (18 Dec 2026): no stray ".;" before the brand.
    expect(en.description).not.toContain('.;');
    expect(en.description.endsWith('preparation. Eduvelto.')).toBe(true);
  });

  it('phased-language /tools hub meta has no 141 count and no browser/no-upload claim', () => {
    for (const lang of ['hi', 'ar', 'es', 'pt', 'fr', 'id']) {
      const seo = resolveRouteSeo(`/${lang}/tools`)!;
      expect(seo.description, lang).not.toContain('141');
      expect(seo.description.toLowerCase(), lang).not.toMatch(
        /browser|navegador|navigateur|ब्राउज़र|متصفح/,
      );
    }
  });

  it('tool meta description suffix carries no double terminal punctuation', () => {
    // Phase 3 SEO (18 Dec 2026): "...preparation. — a free Eduvelto
    // tool." became "...preparation — a free Eduvelto tool.".
    for (const path of ['/bn/tools/pdf-merger', '/en/tools/pdf-merger', '/es/tools/pdf-merger']) {
      const seo = resolveRouteSeo(path)!;
      expect(seo.description, path).not.toMatch(/[.।] —/);
    }
    const en = resolveRouteSeo('/en/tools/pdf-merger')!;
    expect(en.description.endsWith(' — a free Eduvelto tool.')).toBe(true);
  });

  it('/learn hub no longer makes a blanket draft claim about its guides', () => {
    // A blanket "খসড়া পাঠ" claim was false for the guides.
    // The BCS English questions mention stays, count-free
    // (owner no-numbers rule, 1 Dec 2026).
    const bn = resolveRouteSeo('/learn')!;
    expect(bn.description).not.toContain('খসড়া পাঠ');
    expect(bn.description).toContain('বিসিএস ইংরেজি প্রশ্ন');
    expect(bn.description).not.toContain('৩৫টি');
    const en = resolveRouteSeo('/learn', 'en')!;
    expect(en.description).not.toContain('awaiting teacher review');
    expect(en.description).toContain('BCS English questions');
    expect(en.description).not.toContain('35');
  });
});

describe('/founder SEO (Phase 2, 25 Nov 2026)', () => {
  it('resolves in both languages with profile ogType + founder photo', () => {
    const bn = resolveRouteSeo('/founder')!;
    expect(bn.title).toBe('আলী হাসান মোহাম্মদ মিজান — প্রতিষ্ঠাতা ও সিইও, Eduvelto');
    expect(bn.canonical).toBe('https://eduvelto.com/bn/founder');
    expect(bn.ogType).toBe('profile');
    expect(bn.ogImage).toBe('https://eduvelto.com/founder-photo.jpg');
    expect(bn.robots).toBeUndefined();
    const en = resolveRouteSeo('/founder', 'en')!;
    expect(en.title).toBe('Ali Hasan Mohammed Mizan — Founder & CEO, Eduvelto');
    expect(en.canonical).toBe('https://eduvelto.com/en/founder');
    expect(en.ogType).toBe('profile');
    expect(en.ogImage).toBe('https://eduvelto.com/founder-photo.jpg');
  });

  it('carries ProfilePage + Person JSON-LD, no generic WebPage, no duplicate #webpage @id', () => {
    for (const lang of ['bn', 'en'] as const) {
      const seo = resolveRouteSeo('/founder', lang)!;
      const types = jsonLdTypes(seo);
      expect(types).toContain('ProfilePage');
      expect(types).toContain('Person');
      expect(types).not.toContain('WebPage');
      const ld = seo.jsonLd as Array<Record<string, unknown>>;
      const ids = ld.map((o) => o['@id']).filter(Boolean);
      expect(new Set(ids).size).toBe(ids.length);
      const profile = ld.find((o) => o['@type'] === 'ProfilePage')!;
      expect(profile['@id']).toBe(`${seo.canonical}#webpage`);
      expect(profile['mainEntity']).toEqual({ '@id': 'https://eduvelto.com/founder#person' });
      expect(profile['inLanguage']).toEqual([lang]);
      expect(profile['name']).toBe(seo.title);
      expect(profile['description']).toBe(seo.description);
      const person = ld.find((o) => o['@type'] === 'Person')!;
      expect(person['name']).toBe('Ali Hasan Mohammed Mizan');
      expect(person['birthDate']).toBe('2005-02-21');
      expect(person['sameAs']).not.toContain('https://www.instagram.com/ahmmmizan');
    }
  });

  it('breadcrumb is Home > Founder in both languages', () => {
    expect(breadcrumbNames(resolveRouteSeo('/founder')!)).toEqual(['হোম', 'প্রতিষ্ঠাতা']);
    expect(breadcrumbNames(resolveRouteSeo('/founder', 'en')!)).toEqual(['Home', 'Founder']);
  });
});

describe('buildBookSummary (Phase 2, 25 Nov 2026)', () => {
  const BOOK = {
    id: 'hons-211001',
    title: 'History and Culture of Bangladesh and Bengalees (From Ancients to 2000 AD)',
    subject: 'Bangla',
    chapterCount: 3,
    questionCount: 26,
  };

  it('builds the paragraph in both languages from real metadata, with no counts', () => {
    expect(buildBookSummary(BOOK, 'bn')).toBe(
      'History and Culture of Bangladesh and Bengalees (From Ancients to 2000 AD) — Bangla। এই বইটি Eduvelto ডিজিটাল লাইব্রেরিতে বিনামূল্যে পড়ুন — অতিথি প্রাকদর্শন, সম্পূর্ণ বই ফ্রি লগইনে।',
    );
    expect(buildBookSummary(BOOK, 'en')).toBe(
      'History and Culture of Bangladesh and Bengalees (From Ancients to 2000 AD) — Bangla. Read this book free in the Eduvelto digital library — guest preview, full book with a free sign-in.',
    );
  });

  it('never states chapter/question counts, even when the data has them', () => {
    const bare = { id: 'x-1', title: 'Bare Book' };
    expect(buildBookSummary(bare, 'bn')).toBe(
      'Bare Book। এই বইটি Eduvelto ডিজিটাল লাইব্রেরিতে বিনামূল্যে পড়ুন — অতিথি প্রাকদর্শন, সম্পূর্ণ বই ফ্রি লগইনে।',
    );
    expect(buildBookSummary(bare, 'en')).toBe(
      'Bare Book. Read this book free in the Eduvelto digital library — guest preview, full book with a free sign-in.',
    );
    const chaptersOnly = { ...bare, chapterCount: 5 };
    expect(buildBookSummary(chaptersOnly, 'bn')).toBe(
      'Bare Book। এই বইটি Eduvelto ডিজিটাল লাইব্রেরিতে বিনামূল্যে পড়ুন — অতিথি প্রাকদর্শন, সম্পূর্ণ বই ফ্রি লগইনে।',
    );
    expect(buildBookSummary(chaptersOnly, 'bn')).not.toContain('প্রশ্ন');
    const questionsOnly = { ...bare, questionCount: 40 };
    expect(buildBookSummary(questionsOnly, 'en')).toBe(
      'Bare Book. Read this book free in the Eduvelto digital library — guest preview, full book with a free sign-in.',
    );
    expect(buildBookSummary(questionsOnly, 'en')).not.toContain('chapters');
  });

  it('bookSeoData Book JSON-LD marks the book free', () => {
    const ld = bookSeoData(BOOK, 'bn').jsonLd as Array<Record<string, unknown>>;
    const book = ld.find((o) => o['@type'] === 'Book')!;
    expect(book['isAccessibleForFree']).toBe(true);
  });
});

  it('the 4 trust pages resolve with the draft titles', () => {
    const expected: Record<string, { title: string; crumb: string }> = {
      '/editorial-policy': { title: 'সম্পাদকীয় নীতি | Eduvelto', crumb: 'সম্পাদকীয় নীতি' },
      '/content-accuracy': { title: 'বিষয়বস্তুর নির্ভুলতা নীতি | Eduvelto', crumb: 'বিষয়বস্তুর নির্ভুলতা' },
      '/certificate-policy': { title: 'সার্টিফিকেট নীতি | Eduvelto', crumb: 'সার্টিফিকেট নীতি' },
      '/disclaimer': { title: 'দায়বর্জন | Eduvelto', crumb: 'দায়বর্জন' },
    };
    for (const [path, { title, crumb }] of Object.entries(expected)) {
      const seo = resolveRouteSeo(path);
      expect(seo, `no SEO for ${path}`).not.toBeNull();
      expect(seo!.title).toBe(title);
      expect(seo!.robots, path).toBeUndefined();
      expect(breadcrumbNames(seo!)).toEqual(['হোম', crumb]);
    }
  });

  it('/why-eduvelto keeps its ambition as a goal only — no rank wording', () => {
    const seo = resolveRouteSeo('/why-eduvelto')!;
    expect(seo.title).toBe('কেন Eduvelto — বাংলাদেশের ফ্রি শিক্ষা প্ল্যাটফর্ম');
    expect(seo.title).not.toContain('সেরা');
    expect(seo.description).not.toContain('সেরা');
    expect(seo.description).not.toMatch(FORBIDDEN_RANK_CLAIM);
  });

  it('no sitemap title or description contains "সেরা" or "best"', () => {
    for (const path of SITEMAP_URLS) {
      const seo = resolveRouteSeo(path)!;
      expect(seo.title, `title ${path}`).not.toContain('সেরা');
      expect(seo.description, `description ${path}`).not.toContain('সেরা');
      expect(seo.title, `title ${path}`).not.toMatch(/best/i);
      expect(seo.description, `description ${path}`).not.toMatch(/best/i);
    }
  });
});

describe('resolveRouteSeo — English SEO (24 Nov 2026, language system)', () => {
  // Bangla block EXCEPT U+09F3 (৳, the Taka sign): English pricing
  // copy uses ৳ too ('৳49/paper'), and it is a currency sign, not a
  // Bangla word — the intent here is "no Bangla words in English SEO".
  const BN = /[\u0980-\u09F2\u09F4-\u09FF]/;

  it('every sitemap URL resolves in English with no Bangla in title/description and a clean canonical', () => {
    for (const path of SITEMAP_URLS) {
      const seo = resolveRouteSeo(path, 'en');
      expect(seo, path).not.toBeNull();
      // Sole exception (SEO Phase 3, 13 Dec 2026): dictionary word
      // pages carry the Bangla meaning itself in the EN title and
      // description ("<word> Meaning in Bengali (<বাংলা>)") — the
      // meaning IS the answer those searchers want. Every other
      // English title/description stays Bangla-free.
      const DICTIONARY_TABS = new Set([
        'translator', 'pronunciation', 'explorer', 'synonyms', 'idioms',
        'academic-dictionary', 'my-vocabulary', 'my-history',
        'word-of-the-day', 'voice-search', 'specialized-dictionaries',
        'submit-word',
      ]);
      const dictSlug = path.match(/^\/dictionary\/([a-z0-9-]+)$/)?.[1];
      const isDictionaryWord = dictSlug !== undefined && !DICTIONARY_TABS.has(dictSlug);
      if (!isDictionaryWord) {
        expect(seo!.title, path).not.toMatch(BN);
        expect(seo!.description, path).not.toMatch(BN);
      }
      // Bare-canonical app routes (23:00 check, 25 Nov 2026): the
      // canonical is the bare URL in English too, not /en/... .
      const expectedCanonical =
        path === '/exam' || path === '/progress'
          ? `${SITE_URL}${path}`
          : `${SITE_URL}/en${path === '/' ? '' : path}`;
      expect(seo!.canonical, path).toBe(expectedCanonical);
      expect(seo!.canonical, path).not.toContain('?lang=');
    }
  });

  it('English titles are unique across sitemap URLs', () => {
    const titles = new Set<string>();
    for (const path of SITEMAP_URLS) {
      const seo = resolveRouteSeo(path, 'en')!;
      expect(titles.has(seo.title), `${path} duplicates title "${seo.title}"`).toBe(false);
      titles.add(seo.title);
    }
  });

  it('English copy keeps the honest caveats (drafts, scripted demo)', () => {
    // 5 Dec 2026 (library rollout): Class 8 books landed, so the
    // class-6-8 English copy no longer says the content has not
    // reached the library — it names the Class 8 books instead.
    expect(resolveRouteSeo('/class/class-6-8', 'en')!.description).toContain(
      'Class 8 books, lessons and exam preparation',
    );
    expect(resolveRouteSeo('/class/class-6-8', 'en')!.description).not.toContain(
      'have not reached the library yet',
    );
    // Tense lesson completed 22 Dec 2026: no draft caveat, and
    // still no verification claim.
    expect(resolveRouteSeo('/learn/bcs-english-tense', 'en')!.description).not.toContain(
      'awaiting teacher review',
    );
    expect(resolveRouteSeo('/learn/bcs-english-tense', 'en')!.description).not.toContain(
      'Verified',
    );
    expect(resolveRouteSeo('/ai-teacher', 'en')!.description).toContain('not live AI');
    expect(resolveRouteSeo('/health/doctors', 'en')!.description).toContain('nobody is listed yet');
  });

  it('English copy never claims a #1 rank', () => {
    for (const path of SITEMAP_URLS) {
      const seo = resolveRouteSeo(path, 'en')!;
      expect(seo.title, path).not.toMatch(FORBIDDEN_RANK_CLAIM);
      expect(seo.description, path).not.toMatch(FORBIDDEN_RANK_CLAIM);
    }
  });

  it('dynamic pages resolve in English: exam, subject, NU subject, opportunity', () => {
    const bcs = resolveRouteSeo('/jobs/bcs', 'en')!;
    expect(bcs.title).toContain('BCS Preparation');
    expect(bcs.title).toContain('Bangladesh Civil Service');
    expect(bcs.description).toContain('BCS English MCQ practice is live');
    const subj = resolveRouteSeo('/jobs/bcs/subjects/english', 'en')!;
    expect(subj.title).toContain('English Language & Literature — BCS Preparation');
    expect(subj.description).toContain('marks in the verified syllabus');
    const nu = resolveRouteSeo('/admissions/national-university/science/subjects/english', 'en')!;
    // Brand-SEO wave 12: the old pin ('English — National University
    // Admission Preparation (Science)') was 61 chars before the
    // ' | Eduvelto' suffix — itself over the <=60 title limit — so
    // the title now keeps the university + group in short form.
    expect(nu.title).toContain('English — National University (Science)');
    expect(nu.description).toContain('verified from the circular');
    const opp = resolveRouteSeo('/opportunities/bpsc-non-cadre-2026', 'en')!;
    expect(opp.title).not.toMatch(BN);
    expect(opp.description).toContain('verified from an official source');
  });

  it('English breadcrumbs start with Home and carry no Bangla', () => {
    for (const path of [
      '/jobs/bcs/practice/english',
      '/jobs/bcs/practice/english/grammar',
      '/learn/bcs-english-tense',
      '/opportunities',
      '/jobs/bcs/subjects/english',
    ]) {
      const names = breadcrumbNames(resolveRouteSeo(path, 'en')!);
      expect(names[0], path).toBe('Home');
      for (const name of names) expect(name, path).not.toMatch(BN);
    }
    expect(breadcrumbNames(resolveRouteSeo('/jobs/bcs/practice/english', 'en')!)).toEqual([
      'Home',
      'Job Preparation',
      'BCS',
      'Practice',
      'English',
    ]);
  });

  it('English ItemLists name exams and sections in English', () => {
    const jobs = resolveRouteSeo('/jobs', 'en')!;
    const list = (jobs.jsonLd as Array<Record<string, unknown>>).find(
      (o) => o['@type'] === 'ItemList',
    ) as Record<string, unknown>;
    expect(list['name']).toBe('Job Preparation — Exams');
    const items = list['itemListElement'] as Array<Record<string, unknown>>;
    expect(items[0]['name']).toBe('BCS Preparation');
    const practice = resolveRouteSeo('/jobs/bcs/practice/english', 'en')!;
    const plist = (practice.jsonLd as Array<Record<string, unknown>>).find(
      (o) => o['@type'] === 'ItemList',
    ) as Record<string, unknown>;
    expect(plist['name']).toBe('BCS English Practice');
  });

  it('resolveFallbackSeo returns the English home title with noindex', () => {
    const fb = resolveFallbackSeo('/jobs/primary', 'en')!;
    expect(fb.title).toBe("Eduvelto — Learn Without Limits, Grow Beyond Horizons");
    expect(fb.title).not.toMatch(BN);
    expect(fb.canonical).toBeUndefined();
    expect(fb.robots).toBe('noindex, nofollow');
    expect(resolveFallbackSeo('/founder', 'en')!.robots).toBe('noindex, nofollow');
  });

  it('WebPage JSON-LD inLanguage follows the language', () => {
    const webPage = (s: ResolvedSeo) =>
      (s.jsonLd as Array<Record<string, unknown>>).find(
        (o) => o['@type'] === 'WebPage',
      ) as Record<string, unknown>;
    const bn = resolveRouteSeo('/jobs', 'bn')!;
    const en = resolveRouteSeo('/jobs', 'en')!;
    expect(webPage(bn)['inLanguage']).toEqual(['bn']);
    expect(webPage(en)['inLanguage']).toEqual(['en']);
    expect(webPage(en)['name']).toBe(en.title);
  });
});

describe('resolveRouteSeo — brand-SEO wave 2 (24 Nov 2026)', () => {
  it('sitemap has 470 URLs (120 wave-9/10 + audit-M12 + 16 Phase 2 guides + /support, Phase 3 + 6 Day 1 audit fix, 26 Nov 2026 + 1 Day 6 /suggestions store + 106 100-tools, Phase 1, 26 Nov 2026 + 35 100-tools, Phase 2 batch 2, 27 Nov 2026 − 2 owner-approved duplicate tools removed 28 Nov 2026 + 1 /free-quiz, phased 8-language rollout, 28 Nov 2026 − 1 /class/honours-masters removed 30 Nov 2026, Honours deletion + 13 World Dictionary hub/tabs + 21 English Course routes, 30 Nov 2026 − 3 English Course levels 3–5 removed 1 Dec 2026, AdSense fix + 8 Eduvelto Speak routes, 1 Dec 2026 + 12 Eduvelto Speak Phase B routes, 1 Dec 2026 + 4 Eduvelto Games batch 2 routes, 2 Dec 2026 + 6 Eduvelto Games no-code batch routes, 2 Dec 2026 + 6 Eduvelto Speak Unit 2 routes, 2 Dec 2026 + 18 Eduvelto Speak Batch 2 routes, 2 Dec 2026 + 18 Eduvelto Speak Batch 3 routes, 3 Dec 2026 + 18 Eduvelto Speak Batch 4 routes, 3 Dec 2026 + 18 Eduvelto Speak Batch 5 routes, 3 Dec 2026 + 66 Eduvelto Speak Batch 6 routes, 3 Dec 2026 − 18 Academy routes removed, 3 Dec 2026 + 1 /class/class-6-8 back in sitemap, 5 Dec 2026, library rollout)', () => {
    expect(SITEMAP_URLS.length).toBe(470); // 16 Dec 2026 alias consolidation: /opportunities/cv-builder retired (301 to CV tool)
  });

  it('home titles match the approved tagline (18 Dec 2026)', () => {
    const en = resolveRouteSeo('/', 'en')!;
    expect(en.title).toBe("Eduvelto — Learn Without Limits, Grow Beyond Horizons");
    expect(en.title).not.toMatch(/best/i);
    expect(en.description).not.toMatch(/best/i);
    const bn = resolveRouteSeo('/')!;
    expect(bn.title).toBe('Eduvelto — সীমা ছাড়িয়ে শিখুন, দিগন্ত পেরিয়ে এগিয়ে যান');
  });

  it('/why-eduvelto English title drops "Best" — its Bangla counterpart has no superlative', () => {
    // The Bangla title/description carry no superlative ("আস্থার"
    // = trusted, not "সেরা"), so the English title is fixed to
    // match its strength instead of out-claiming it; the English
    // description keeps the ambition only as a goal ("aims to be").
    const bn = resolveRouteSeo('/why-eduvelto')!;
    expect(bn.title).not.toContain('সেরা');
    expect(bn.description).not.toContain('সেরা');
    const en = resolveRouteSeo('/why-eduvelto', 'en')!;
    expect(en.title).toBe("Why Eduvelto — Bangladesh's Free Education Platform");
    expect(en.title).not.toMatch(/best/i);
    expect(en.description).not.toMatch(/best/i);
    expect(en.description).toContain('aims to be');
  });

  it('no English sitemap title or description contains "best" or "সেরা"', () => {
    for (const path of SITEMAP_URLS) {
      const seo = resolveRouteSeo(path, 'en')!;
      expect(seo.title, `title ${path}`).not.toMatch(/best/i);
      expect(seo.description, `description ${path}`).not.toMatch(/best/i);
      expect(seo.title, `title ${path}`).not.toContain('সেরা');
      expect(seo.description, `description ${path}`).not.toContain('সেরা');
    }
  });

  it('the not-found hook restores the live home titles, with no superlative', () => {
    // Brand-SEO wave 2 catch: useNotFoundMeta.ts hardcoded the old
    // "সেরা"/"Best" home titles as its cleanup restore values, so
    // leaving a not-found page put the superlative back into
    // document.title. The restore values must equal the live home
    // titles in both languages.
    const src = readFileSync(
      fileURLToPath(new URL('../useNotFoundMeta.ts', import.meta.url)),
      'utf8',
    );
    const bn = src.match(/HOME_FALLBACK_TITLE_BN = '([^']+)'/)?.[1];
    const en = src.match(/HOME_FALLBACK_TITLE_EN = "([^"]+)"/)?.[1];
    expect(bn).toBe(resolveRouteSeo('/')!.title);
    expect(en).toBe(resolveRouteSeo('/', 'en')!.title);
    expect(bn).not.toContain('সেরা');
    expect(en).not.toMatch(/best/i);
  });

  it('the 7 wave-2 guides resolve with verified wording, Article JSON-LD and real breadcrumbs', () => {
    const wave2: Array<{ path: string; crumbBn: string; crumbEn: string }> = [
      { path: '/learn/revision-strategy', crumbBn: 'পুনরালোচনার কৌশল', crumbEn: 'Revision Strategy' },
      { path: '/learn/note-taking-guide', crumbBn: 'নোট নেওয়ার কৌশল', crumbEn: 'Note-Taking Techniques' },
      { path: '/learn/time-management-students', crumbBn: 'সময় ব্যবস্থাপনা', crumbEn: 'Time Management' },
      { path: '/learn/english-writing-basics', crumbBn: 'ইংরেজি লেখা', crumbEn: 'English Writing' },
      { path: '/learn/online-safety-guide', crumbBn: 'অনলাইন নিরাপত্তা', crumbEn: 'Online Safety' },
      { path: '/learn/bangla-spelling-common-mistakes', crumbBn: 'বাংলা বানান', crumbEn: 'Bangla Spelling' },
      { path: '/learn/computer-basics-students', crumbBn: 'কম্পিউটারের মৌলিক ধারণা', crumbEn: 'Computer Basics' },
    ];
    for (const { path, crumbBn, crumbEn } of wave2) {
      const seo = resolveRouteSeo(path);
      expect(seo, `no SEO for ${path}`).not.toBeNull();
      expect(seo!.description, path).not.toContain('যাচাইকৃত');
      expect(seo!.description, path).not.toContain('খসড়া পাঠ');
      expect(seo!.description, path).not.toContain('শিক্ষক যাচাইয়ের অপেক্ষায়');
      expect(seo!.robots, path).toBeUndefined();
      expect(jsonLdTypes(seo!)).toContain('Article');
      const article = (seo!.jsonLd as Array<Record<string, unknown>>).find(
        (o) => o['@type'] === 'Article',
      )!;
      expect(article['headline']).toBe(seo!.title);
      expect(article['datePublished']).toBe('2026-11-24');
      expect(article['inLanguage']).toBe('bn');
      expect(breadcrumbNames(seo!)).toEqual(['হোম', 'পাঠ', crumbBn]);
      const en = resolveRouteSeo(path, 'en')!;
      expect(en.title, path).not.toMatch(/best/i);
      expect(en.description, path).not.toContain('Verified:');
      expect(en.description, path).not.toContain('awaiting teacher review');
      expect(breadcrumbNames(en)).toEqual(['Home', 'Lessons', crumbEn]);
    }
  });
});

describe('resolveRouteSeo — brand-SEO wave 3 (24 Nov 2026)', () => {
  it('all 6 wave-3 guide URLs are in the sitemap list', () => {
    for (const path of [
      '/learn/exam-day-strategy',
      '/learn/mcq-answering-techniques',
      '/learn/memory-techniques-students',
      '/learn/study-routine-job-seekers',
      '/learn/healthy-habits-students',
      '/learn/digital-skills-basics',
    ]) {
      expect(SITEMAP_URLS, path).toContain(path);
    }
  });

  it('the 6 wave-3 guides resolve with verified wording, Article JSON-LD and real breadcrumbs', () => {
    const wave3: Array<{ path: string; crumbBn: string; crumbEn: string }> = [
      { path: '/learn/exam-day-strategy', crumbBn: 'পরীক্ষার দিনের কৌশল', crumbEn: 'Exam Day Strategy' },
      { path: '/learn/mcq-answering-techniques', crumbBn: 'MCQ উত্তর দেওয়ার কৌশল', crumbEn: 'MCQ Answering Techniques' },
      { path: '/learn/memory-techniques-students', crumbBn: 'মনে রাখার কৌশল', crumbEn: 'Memory Techniques' },
      { path: '/learn/study-routine-job-seekers', crumbBn: 'চাকরিপ্রার্থীদের রুটিন', crumbEn: 'Job Seeker Routine' },
      { path: '/learn/healthy-habits-students', crumbBn: 'সুস্থ অভ্যাস', crumbEn: 'Healthy Habits' },
      { path: '/learn/digital-skills-basics', crumbBn: 'ডিজিটাল দক্ষতা', crumbEn: 'Digital Skills' },
    ];
    for (const { path, crumbBn, crumbEn } of wave3) {
      const seo = resolveRouteSeo(path);
      expect(seo, `no SEO for ${path}`).not.toBeNull();
      expect(seo!.description, path).not.toContain('যাচাইকৃত');
      expect(seo!.description, path).not.toContain('খসড়া পাঠ');
      expect(seo!.description, path).not.toContain('শিক্ষক যাচাইয়ের অপেক্ষায়');
      expect(seo!.robots, path).toBeUndefined();
      expect(jsonLdTypes(seo!)).toContain('Article');
      const article = (seo!.jsonLd as Array<Record<string, unknown>>).find(
        (o) => o['@type'] === 'Article',
      )!;
      expect(article['headline']).toBe(seo!.title);
      expect(article['datePublished']).toBe('2026-11-24');
      expect(article['inLanguage']).toBe('bn');
      expect(breadcrumbNames(seo!)).toEqual(['হোম', 'পাঠ', crumbBn]);
      const en = resolveRouteSeo(path, 'en')!;
      expect(en.title, path).not.toMatch(/best/i);
      expect(en.description, path).not.toContain('Verified:');
      expect(en.description, path).not.toContain('awaiting teacher review');
      expect(breadcrumbNames(en)).toEqual(['Home', 'Lessons', crumbEn]);
    }
  });
});

describe('resolveRouteSeo — brand-SEO wave 4 (24 Nov 2026)', () => {
  it('all 6 wave-4 guide URLs are in the sitemap list', () => {
    for (const path of [
      '/learn/exam-anxiety-management',
      '/learn/presentation-skills',
      '/learn/group-study-guide',
      '/learn/english-vocabulary-building',
      '/learn/effective-reading-habits',
      '/learn/self-motivation-students',
    ]) {
      expect(SITEMAP_URLS, path).toContain(path);
    }
  });

  it('the 6 wave-4 guides resolve with verified wording, Article JSON-LD and real breadcrumbs', () => {
    const wave4: Array<{ path: string; crumbBn: string; crumbEn: string }> = [
      { path: '/learn/exam-anxiety-management', crumbBn: 'পরীক্ষার উদ্বেগ', crumbEn: 'Exam Anxiety' },
      { path: '/learn/presentation-skills', crumbBn: 'উপস্থাপনা দক্ষতা', crumbEn: 'Presentation Skills' },
      { path: '/learn/group-study-guide', crumbBn: 'দলগত পড়াশোনা', crumbEn: 'Group Study' },
      { path: '/learn/english-vocabulary-building', crumbBn: 'ইংরেজি শব্দভান্ডার', crumbEn: 'English Vocabulary' },
      { path: '/learn/effective-reading-habits', crumbBn: 'পড়ার অভ্যাস', crumbEn: 'Reading Habits' },
      { path: '/learn/self-motivation-students', crumbBn: 'নিজেকে অনুপ্রাণিত রাখা', crumbEn: 'Self-Motivation' },
    ];
    for (const { path, crumbBn, crumbEn } of wave4) {
      const seo = resolveRouteSeo(path);
      expect(seo, `no SEO for ${path}`).not.toBeNull();
      expect(seo!.description, path).not.toContain('যাচাইকৃত');
      expect(seo!.description, path).not.toContain('খসড়া পাঠ');
      expect(seo!.description, path).not.toContain('শিক্ষক যাচাইয়ের অপেক্ষায়');
      expect(seo!.robots, path).toBeUndefined();
      expect(jsonLdTypes(seo!)).toContain('Article');
      const article = (seo!.jsonLd as Array<Record<string, unknown>>).find(
        (o) => o['@type'] === 'Article',
      )!;
      expect(article['headline']).toBe(seo!.title);
      expect(article['datePublished']).toBe('2026-11-24');
      expect(article['inLanguage']).toBe('bn');
      expect(breadcrumbNames(seo!)).toEqual(['হোম', 'পাঠ', crumbBn]);
      const en = resolveRouteSeo(path, 'en')!;
      expect(en.title, path).not.toMatch(/best/i);
      expect(en.description, path).not.toContain('Verified:');
      expect(en.description, path).not.toContain('awaiting teacher review');
      expect(breadcrumbNames(en)).toEqual(['Home', 'Lessons', crumbEn]);
    }
  });
});


describe('brand-SEO wave 12: search-result length limits, all routes', () => {
  // Wave 5 closed the trim for the 37 guide blocks; wave 12 closed it
  // for every other route. This test enforces both, so a future copy
  // change can never silently push a title past 60 chars or a
  // description past 160 in either language. Path set mirrors the
  // wave-12 scan: sitemap URLs + job exam tabs + job subjects +
  // NU subjects + opportunity detail pages for published seeds.
  // /founder is included since Phase 2 (25 Nov 2026) — it resolves
  // in SeoHead data now, so its title/description must fit too.
  function allTrimPaths(): string[] {
    const paths = new Set<string>();
    for (const p of SITEMAP_URLS) {
      paths.add(p);
    }
    for (const exam of JOB_EXAMS) {
      paths.add(`/jobs/${exam.slug}`);
      for (const tab of JOB_TABS) paths.add(`/jobs/${exam.slug}/${tab.slug}`);
    }
    for (const { path } of allJobSubjectPaths()) paths.add(path);
    for (const p of allNuSubjectPaths()) paths.add(p);
    for (const seed of OPPORTUNITY_SEED) {
      if (isPublished(seed)) paths.add(`/opportunities/${seed.docId}`);
    }
    return [...paths];
  }

  it('every route resolves with title <= 60 and description <= 160, bn + en', () => {
    const paths = allTrimPaths();
    expect(paths.length).toBeGreaterThan(200);
    for (const path of paths) {
      for (const lang of ['bn', 'en'] as const) {
        const seo = resolveRouteSeo(path, lang);
        expect(seo, `no SEO for ${path} (${lang})`).not.toBeNull();
        expect(seo!.title.length, `${path} (${lang}) title ${seo!.title.length}: ${seo!.title}`).toBeLessThanOrEqual(
          60,
        );
        expect(seo!.description.length, `${path} (${lang}) desc ${seo!.description.length}: ${seo!.description}`).toBeLessThanOrEqual(
          160,
        );
      }
    }
  });
});

describe('SEO review (24 Nov 2026, owner order "SEO korco j sob review koro")', () => {
  it('WebSite JSON-LD carries no SearchAction (IMP-32)', () => {
    // Google deprecated the sitelinks search box (Nov 2024) and
    // /search is robots-disallowed + noindex by design — the markup
    // must not advertise a URL crawlers may not fetch.
    expect(WEBSITE_JSON_LD).not.toHaveProperty('potentialAction');
    expect(WEBSITE_JSON_LD['@type']).toBe('WebSite');
    expect(WEBSITE_JSON_LD.url).toBe(SITE_URL);
  });

  it('og:locale follows the page language; alternates are indexable bn/en only (Phase 1, 15 Dec 2026)', () => {
    expect(ogLocaleForLang('bn')).toEqual({ locale: 'bn_BD', alternates: ['en_US'] });
    expect(ogLocaleForLang('en')).toEqual({ locale: 'en_US', alternates: ['bn_BD'] });
    expect(ogLocaleForLang('id')).toEqual({ locale: 'id_ID', alternates: ['bn_BD', 'en_US'] });
    expect(ogLocaleForLang('bn').alternates).not.toContain('id_ID');
  });
});

describe('resolveRouteSeo — bilingual /:lang canonicals (Phase 1, 25 Nov 2026)', () => {
  it('canonicals are lang-prefixed; a /:lang prefix is the language source of truth', () => {
    const bn = resolveRouteSeo('/bn/jobs/bcs', 'bn')!;
    expect(bn.canonical).toBe('https://eduvelto.com/bn/jobs/bcs');
    const en = resolveRouteSeo('/en/jobs/bcs', 'bn')!;
    expect(en.canonical).toBe('https://eduvelto.com/en/jobs/bcs');
    expect(en.title).not.toMatch(/[\u0980-\u09FF]/);
    // Home in each language.
    expect(resolveRouteSeo('/bn', 'en')!.canonical).toBe('https://eduvelto.com/bn');
    expect(resolveRouteSeo('/en', 'bn')!.canonical).toBe('https://eduvelto.com/en');
  });

  it('/books (canonical library hub) resolves with its own library-hub SEO', () => {
    const seo = resolveRouteSeo('/bn/books', 'bn')!;
    expect(seo.canonical).toBe('https://eduvelto.com/bn/books');
    // /books has its OWN title since the 26 Nov 2026 Day 1 audit fix:
    // the sitemap lists both /books and /library, and titles must be
    // unique per URL — it no longer shares /library's title.
    expect(seo.title).toBe('সব বই — ডিজিটাল লাইব্রেরি | Eduvelto');
    expect(seo.title).not.toBe(resolveRouteSeo('/bn/library', 'bn')!.title);
    expect(seo.robots).toBeUndefined();
  });

  it('bare legacy paths still resolve, with the /bn canonical', () => {
    const seo = resolveRouteSeo('/jobs/bcs')!;
    expect(seo.canonical).toBe('https://eduvelto.com/bn/jobs/bcs');
    expect(resolveRouteSeo('/learn')!.canonical).toBe('https://eduvelto.com/bn/learn');
  });

  it('/founder resolves under /:lang with lang-prefixed canonicals', () => {
    expect(resolveRouteSeo('/bn/founder')!.canonical).toBe('https://eduvelto.com/bn/founder');
    expect(resolveRouteSeo('/en/founder')!.canonical).toBe('https://eduvelto.com/en/founder');
    expect(resolveFallbackSeo('/bn/founder')!.robots).toBe('noindex, nofollow');
  });

  it('fallback SEO on a lang-prefixed junk URL keeps the lang + noindex', () => {
    const fb = resolveFallbackSeo('/en/jobs/not-an-exam', 'en')!;
    expect(fb.canonical).toBeUndefined();
    expect(fb.robots).toBe('noindex, nofollow');
  });
});

describe('bookSeoData (Phase 1, 25 Nov 2026)', () => {
  const book = {
    id: 'hons-211001',
    title: 'History and Culture of Bangladesh and Bengalees (From Ancients to 2000 AD)',
    subject: 'Bangla',
    classLevel: '1st Year',
    board: 'National University',
    program: 'Honours',
    paperCode: '211001',
    chapterCount: 3,
    questionCount: 26,
  };

  it('canonical is /{lang}/books/{doc id}; title is the book title, never translated', () => {
    const bn = bookSeoData(book, 'bn');
    expect(bn.canonical).toBe('https://eduvelto.com/bn/books/hons-211001');
    expect(bn.path).toBe('/books/hons-211001');
    expect(bn.title).toBe(`${book.title} | Eduvelto`);
    expect(bookSeoData(book, 'en').canonical).toBe('https://eduvelto.com/en/books/hons-211001');
  });

  it('emits Book + WebPage JSON-LD with only real fields', () => {
    const { jsonLd } = bookSeoData(book, 'bn');
    const types = (jsonLd as Array<Record<string, unknown>>).map((o) => o['@type']);
    expect(types).toContain('Book');
    expect(types).toContain('WebPage');
    const bookLd = (jsonLd as Array<Record<string, unknown>>).find((o) => o['@type'] === 'Book')!;
    expect(bookLd['name']).toBe(book.title);
    expect(bookLd['about']).toBe('Bangla');
  });

  it('omits counts it does not have — never invents them', () => {
    const bare = bookSeoData({ id: 'x-1', title: 'Bare Book' }, 'bn');
    expect(bare.description).not.toContain('Chapters');
    expect(bare.description).not.toContain('Questions');
    expect(bare.canonical).toBe('https://eduvelto.com/bn/books/x-1');
  });
});

describe('resolveRouteSeo — practice group pages (Question SEO Phase B, 4 Dec 2026)', () => {
  function breadcrumbNames(seo: NonNullable<ReturnType<typeof resolveRouteSeo>>): string[] {
    const list = (seo.jsonLd as Array<Record<string, unknown>>).find((o) => o['@type'] === 'BreadcrumbList');
    expect(list).toBeDefined();
    return ((list!['itemListElement'] as Array<Record<string, unknown>>).map((i) => i['name']) as string[]);
  }

  function jsonLdTypes(seo: NonNullable<ReturnType<typeof resolveRouteSeo>>): unknown[] {
    return (seo.jsonLd as Array<Record<string, unknown>>).map((o) => o['@type']);
  }

  it.each([
    ['job-bcs-bangla', 'job'],
    ['admission-du-bangla', 'admission'],
    ['job-primary-mathematics', 'job'],
  ] as const)('resolves /%s in bn + en from the table', (slug, bank) => {
    const group = practiceGroupBySlug(slug)!;
    const hub = bank === 'job' ? 'jobs' : 'admissions';
    for (const lang of ['bn', 'en'] as const) {
      const seo = resolveRouteSeo(`/${hub}/practice-drafts/${slug}`, lang)!;
      expect(seo, `${slug} ${lang}`).not.toBeNull();
      expect(seo.title).toBe(lang === 'bn' ? group.titleBn : group.titleEn);
      expect(seo.description).toBe(lang === 'bn' ? group.descriptionBn : group.descriptionEn);
      expect(seo.description.length).toBeLessThanOrEqual(160);
      expect(seo.canonical).toBe(`${SITE_URL}/${lang}/${hub}/practice-drafts/${slug}`);
      // hreflang bn/en via the existing helpers, x-default → en (default).
      const hreflang = hreflangUrlsForPage(seo.canonical!, lang);
      expect(hreflang.bn).toBe(`${SITE_URL}/bn/${hub}/practice-drafts/${slug}`);
      expect(hreflang.en).toBe(`${SITE_URL}/en/${hub}/practice-drafts/${slug}`);
      expect(hreflang.xDefault).toBe(`${SITE_URL}/en/${hub}/practice-drafts/${slug}`);
      // Breadcrumb: Home > practice hub > exam > subject.
      expect(breadcrumbNames(seo)).toEqual(
        lang === 'bn'
          ? ['হোম', 'অনুশীলন প্রশ্ন (খসড়া)', group.examBn, group.subjectBn]
          : ['Home', 'Practice Questions (Drafts)', group.examEn, group.subjectEn],
      );
      // WebPage + BreadcrumbList ONLY — never QAPage/FAQPage: the
      // answers are drafts that "may be wrong".
      const types = jsonLdTypes(seo);
      expect(types).toContain('WebPage');
      expect(types).toContain('BreadcrumbList');
      expect(types).not.toContain('QAPage');
      expect(types).not.toContain('FAQPage');
    }
  });

  it('every table group resolves (bn + en) with a unique title', () => {
    const titles = new Set<string>();
    for (const g of PRACTICE_GROUPS) {
      const hub = g.bank === 'job' ? 'jobs' : 'admissions';
      for (const lang of ['bn', 'en'] as const) {
        const seo = resolveRouteSeo(`/${hub}/practice-drafts/${g.slug}`, lang);
        expect(seo, `${g.slug} ${lang}`).not.toBeNull();
        expect(titles.has(seo!.title), `duplicate title: ${seo!.title}`).toBe(false);
        titles.add(seo!.title);
      }
    }
  });

  it('unknown slugs — and a slug from the other bank — resolve to null (noindex)', () => {
    expect(resolveRouteSeo('/jobs/practice-drafts/no-such-group')).toBeNull();
    expect(resolveRouteSeo('/admissions/practice-drafts/no-such-group')).toBeNull();
    expect(resolveRouteSeo('/admissions/practice-drafts/job-bcs-bangla')).toBeNull();
    expect(resolveRouteSeo('/jobs/practice-drafts/admission-du-bangla')).toBeNull();
    expect(resolveRouteSeo('/jobs/practice-drafts/no-such-group', 'en')).toBeNull();
  });

  it('the hub entries are unchanged', () => {
    expect(resolveRouteSeo('/jobs/practice-drafts')!.title).toBe(
      'চাকরি পরীক্ষার অনুশীলন প্রশ্ন — খসড়া প্রশ্ন | Eduvelto',
    );
    expect(resolveRouteSeo('/admissions/practice-drafts')!.title).toBe(
      'ভর্তি পরীক্ষার অনুশীলন প্রশ্ন — খসড়া প্রশ্ন | Eduvelto',
    );
    expect(resolveRouteSeo('/jobs/practice-drafts', 'en')!.title).toBe(
      'Job Exam Practice Questions (Drafts) | Eduvelto',
    );
  });
});

describe('resolveRouteSeo — store SEO (5 Dec 2026)', () => {
  it('store meta leads with the 23 sellable Job + Admission PDFs at ৳150, both languages, within 160 chars', () => {
    const bn = resolveRouteSeo('/store')!;
    expect(bn.title).toBe('ডিজিটাল স্টোর — নিয়োগ নোট ও প্রশ্নব্যাংক ৳১৫০ | Eduvelto');
    expect(bn.title.length).toBeLessThanOrEqual(60);
    expect(bn.description).toBe(
      'নিয়োগ নোট ও প্রশ্নব্যাংক ৳১৫০ — BRRI, LGED, ভূমি সার্ভেয়ার, দুদক, সাধারণ বীমা, বিয়াম, পুলিশ SI, ব্যাংক AD, বিসিএস। ফ্রি স্যাম্পলসহ, বিকাশ/নগদে PDF ডাউনলোড।',
    );
    expect(bn.description.length).toBeLessThanOrEqual(160);
    expect(bn.canonical).toBe(`${SITE_URL}/bn/store`);
    const en = resolveRouteSeo('/en/store', 'en')!;
    expect(en.title).toBe('Digital Store — Recruitment Notes ৳150 | Eduvelto');
    expect(en.title.length).toBeLessThanOrEqual(60);
    expect(en.description).toBe(
      'Recruitment notes & question banks at ৳150 with free samples — BRRI, LGED, Land Surveyor, ACC, Sadharan Bima, BIAM, Police SI, Bank AD, BCS. bKash/Nagad PDF.',
    );
    expect(en.description.length).toBeLessThanOrEqual(160);
    expect(en.canonical).toBe(`${SITE_URL}/en/store`);
    // Factual only: no verification label, no superlative, no
    // competitor name. The English copy carries no Bangla word
    // (৳ is a currency sign, allowed — same rule as the English
    // SEO describe block above).
    for (const seo of [bn, en]) {
      expect(seo.description).not.toContain('যাচাইকৃত');
      expect(seo.description).not.toContain('সেরা');
      expect(seo.description).not.toMatch(/best/i);
      expect(seo.description).not.toMatch(FORBIDDEN_RANK_CLAIM);
      expect(seo.description).not.toContain('Gumroad');
    }
    expect(en.title).not.toMatch(/[\u0980-\u09F2\u09F4-\u09FF]/);
    expect(en.description).not.toMatch(/[\u0980-\u09F2\u09F4-\u09FF]/);
    expect(breadcrumbNames(bn)).toEqual(['হোম', 'ডিজিটাল স্টোর']);
    expect(breadcrumbNames(en)).toEqual(['Home', 'Digital Store']);
  });

  it('store JSON-LD carries one Product per product — 36, with the listed BDT price, availability and store URL', () => {
    expect(STORE_PRODUCTS).toHaveLength(99);
    // The 20 sellable Job + Admission PDFs (owner order 5 Dec
    // 07:35 — these come first): p10 + p12–p30, every one ৳150.
    const sellable: StoreProductId[] = [
      'p10',
      'p12',
      'p13',
      'p14',
      'p15',
      'p16',
      'p17',
      'p18',
      'p19',
      'p20',
      'p21',
      'p22',
      'p23',
      'p24',
      'p25',
      'p26',
      'p27',
      'p28',
      'p29',
      'p30',
    ];
    expect(sellable).toHaveLength(20);
    for (const id of sellable) expect(STORE_BDT[id]).toBe(150);
    for (const lang of ['bn', 'en'] as const) {
      const seo = resolveRouteSeo(`/${lang}/store`, lang)!;
      const types = jsonLdTypes(seo);
      expect(types.slice(0, 4)).toEqual(['Organization', 'WebSite', 'WebPage', 'BreadcrumbList']);
      const products = (seo.jsonLd as Array<Record<string, unknown>>).filter(
        (o) => o['@type'] === 'Product',
      );
      expect(products).toHaveLength(99);
      expect(types.filter((t) => t === 'Product')).toHaveLength(99);
      products.forEach((p, i) => {
        const product = STORE_PRODUCTS[i];
        expect(p['name']).toBe(product.nameEn);
        expect(p['description']).toBe(lang === 'bn' ? product.lineBn : product.lineEn);
        expect(p['url']).toBe(`${SITE_URL}/${lang}/store/${STORE_LANDING[product.id].slug}`);
        // Merchant listings (5 Dec 2026, GSC live test): every
        // Product needs an image (the one required field), a
        // brand and a sku. No per-product images exist — the
        // cards are text-only — so all 29 use the site og-image.
        expect(p['image']).toBe(OG_IMAGE_URL);
        expect(p['brand']).toEqual({ '@type': 'Brand', name: 'Eduvelto' });
        expect(p['sku']).toBe(product.id);
        if (product.id === 'p46') {
          // Withdrawn 22 Dec 2026: no offer, no InStock, no price.
          expect(p['offers']).toBeUndefined();
        } else {
          const offer = p['offers'] as Record<string, unknown>;
          expect(offer['@type']).toBe('Offer');
          expect(offer['priceCurrency']).toBe('BDT');
          expect(offer['price']).toBe(STORE_BDT[product.id]);
          expect(offer['availability']).toBe('https://schema.org/InStock');
          expect(offer['url']).toBe(`${SITE_URL}/${lang}/store/${STORE_LANDING[product.id].slug}`);
        }
      });
      // Spot-check the listed prices: the older products keep
      // their own prices; every bank is ৳150.
      const byId = Object.fromEntries(products.map((p) => [String(p['sku']), p]));
      expect((byId['p3']['offers'] as Record<string, unknown>)['price']).toBe(149);
      expect((byId['p5']['offers'] as Record<string, unknown>)['price']).toBe(79);
      expect((byId['p7']['offers'] as Record<string, unknown>)['price']).toBe(49);
      expect((byId['p9']['offers'] as Record<string, unknown>)['price']).toBe(90);
      expect((byId['p11']['offers'] as Record<string, unknown>)['price']).toBe(90);
    }
  });

  it('medical note landing page resolves bn+en withdrawn: Product p46, no offer/price, FAQ says no longer sold', () => {
    for (const lang of ['bn', 'en'] as const) {
      const seo = resolveRouteSeo(`/${lang}/store/medical-last-minute-note`, lang)!;
      expect(seo.title.length).toBeLessThanOrEqual(60);
      expect(seo.description.length).toBeLessThanOrEqual(160);
      expect(seo.canonical).toBe(`${SITE_URL}/${lang}/store/medical-last-minute-note`);
      expect(seo.robots).toBeUndefined();
      const products = (seo.jsonLd as Array<Record<string, unknown>>).filter(
        (o) => o['@type'] === 'Product',
      );
      expect(products).toHaveLength(1);
      expect(products[0]['sku']).toBe('p46');
      expect(products[0]['url']).toBe(seo.canonical);
      // Withdrawn 22 Dec 2026 (18 Dec test held): URL stays live,
      // but no offer/InStock/price in markup, title or description.
      expect(products[0]['offers']).toBeUndefined();
      expect(seo.title).not.toContain('150');
      expect(seo.title).not.toContain('১৫০');
      expect(seo.description).not.toContain('150');
      expect(seo.description).not.toContain('১৫০');
      expect(JSON.stringify(seo.jsonLd)).not.toContain('InStock');
      expect(JSON.stringify(seo.jsonLd)).toContain(
        lang === 'bn' ? 'আর বিক্রি হয় না' : 'no longer sold',
      );
      expect(jsonLdTypes(seo)).toContain('FAQPage');
    }
    expect(STORE_LANDING.p46.slug).toBe('medical-last-minute-note');
  });

  it('every product landing page (15 Dec 2026) resolves bn+en with one Product + FAQ; unknown slug is null', () => {
    for (const product of STORE_PRODUCTS) {
      const slug = STORE_LANDING[product.id].slug;
      for (const lang of ['bn', 'en'] as const) {
        const seo = resolveRouteSeo(`/${lang}/store/${slug}`, lang)!;
        expect(seo, `${product.id} ${lang}`).not.toBeNull();
        expect(seo.title.length, `${product.id} ${lang} title`).toBeLessThanOrEqual(60);
        expect(seo.description.length, `${product.id} ${lang} description`).toBeLessThanOrEqual(160);
        expect(seo.canonical).toBe(`${SITE_URL}/${lang}/store/${slug}`);
        expect(seo.robots).toBeUndefined();
        const products = (seo.jsonLd as Array<Record<string, unknown>>).filter(
          (o) => o['@type'] === 'Product',
        );
        expect(products).toHaveLength(1);
        expect(products[0]['sku']).toBe(product.id);
        expect(products[0]['url']).toBe(seo.canonical);
        if (product.id === 'p46') {
          expect(products[0]['offers']).toBeUndefined();
        } else {
          const offer = products[0]['offers'] as Record<string, unknown>;
          expect(offer['price']).toBe(STORE_BDT[product.id]);
          expect(offer['priceCurrency']).toBe('BDT');
        }
        expect(jsonLdTypes(seo)).toContain('FAQPage');
      }
    }
    expect(resolveRouteSeo('/bn/store/no-such-product', 'bn')).toBeNull();
    expect(resolveRouteSeo('/en/store/no-such-product', 'en')).toBeNull();
  });
});

describe('resolveRouteSeo — locale noindex + Spanish privacy policy (5 Dec 2026, owner order 16:11)', () => {
  it('Bangla-only QPG pages are noindexed in English but indexable in Bangla', () => {
    for (const path of [
      '/custom-paper',
      '/pricing',
      '/question-paper-generator',
      '/question-maker',
      '/omr-evaluator',
    ]) {
      expect(resolveRouteSeo(`/en${path}`)!.robots, path).toBe('noindex, nofollow');
      expect(resolveRouteSeo(`/bn${path}`)!.robots, path).toBeUndefined();
    }
  });

  it('real English pages stay indexable in English', () => {
    for (const path of [
      '/store',
      '/support',
      '/about',
      '/contact',
      '/free-quiz',
      '/tools',
      '/tools/printable-paper-generator',
      '/privacy-policy',
    ]) {
      expect(resolveRouteSeo(`/en${path}`)!.robots, path).toBeUndefined();
    }
  });

  it('/es/privacy-policy and /es/tools are indexable with Spanish titles; every other /es/ page is noindexed', () => {
    const es = resolveRouteSeo('/es/privacy-policy')!;
    expect(es.robots).toBeUndefined();
    expect(es.title).toBe('Política de privacidad — Eduvelto');
    expect(es.canonical).toBe(`${SITE_URL}/es/privacy-policy`);
    const esTools = resolveRouteSeo('/es/tools')!;
    expect(esTools.robots).toBeUndefined();
    expect(esTools.title).toContain('Herramientas gratis');
    expect(esTools.description).not.toContain('141');
    expect(esTools.canonical).toBe(`${SITE_URL}/es/tools`);
    for (const path of ['/tools/printable-paper-generator', '/', '/about', '/support', '/terms']) {
      expect(resolveRouteSeo(`/es${path}`)!.robots, path).toBe('noindex, nofollow');
    }
  });

  it('the other phased languages have no complete page yet — all noindexed', () => {
    for (const lang of ['hi', 'ar', 'pt', 'fr', 'id']) {
      expect(resolveRouteSeo(`/${lang}/privacy-policy`)!.robots, lang).toBe('noindex, nofollow');
      expect(resolveRouteSeo(`/${lang}/tools/printable-paper-generator`)!.robots, lang).toBe(
        'noindex, nofollow',
      );
    }
  });

  it('every practice chapter page is noindexed (login-gated shell); subject hub noindexed too (audit Part B), practice hub indexable', () => {
    expect(THIN_PRACTICE_MIN_QUESTIONS).toBe(3);
    // acad-class-9-eng-1st-topic-18 holds exactly 2 questions.
    const thin = resolveRouteSeo(
      '/bn/learn/practice/class-9/english-1st/acad-class-9-eng-1st-topic-18',
    )!;
    expect(thin.robots).toBe('noindex, nofollow');
    expect(thin.title).toContain('Reading — Sports');
    // 19 Dec 2026 (AdSense P0): even a full chapter (6 questions) is
    // noindexed — its public static HTML is only title + login wall.
    const full = resolveRouteSeo(
      '/bn/learn/practice/class-9/english-1st/acad-class-9-eng-1st-topic-2',
    )!;
    expect(full.robots).toBe('noindex, nofollow');
    // The subject hub is a chapter list + login prompt (108-184
    // main words) — noindexed 19 Dec 2026 (AdSense audit Part B
    // blocker 4); the practice hub itself stays indexable.
    expect(resolveRouteSeo('/bn/learn/practice/class-9/english-1st')!.robots).toBe(
      'noindex, follow',
    );
    expect(resolveRouteSeo('/bn/learn/practice')!.robots).toBeUndefined();
  });

  it('isIndexableLocale agrees with the prerender sitemap alternates on every sampled path', () => {
    const paths = [
      '/',
 '/privacy-policy', '/terms', '/custom-paper', '/pricing',
      '/question-paper-generator', '/question-maker', '/omr-evaluator',
      '/store', '/tools', '/tools/printable-paper-generator', '/free-quiz',
      '/about', '/support', '/contact', '/jobs/bcs', '/books',
    ];
    const langs = ['bn', 'en', 'hi', 'ar', 'es', 'pt', 'fr', 'id'] as const;
    for (const path of paths) {
      const sitemapLangs = indexableLangsForPath(path);
      for (const lang of langs) {
        expect(
          isIndexableLocale(path, lang),
          `${path} in ${lang}`,
        ).toBe(sitemapLangs.includes(lang));
      }
      // The prerender still renders the page in every locale it
      // serves users in — noindex only removes the sitemap alternate.
      expect(langsForPath('/privacy-policy')).toContain('es');
    }
  });
});

describe('resolveRouteSeo — thin dictionary words are noindexed but stay in the sitemap (item H, 7 Dec 2026)', () => {
  it('a thin word page carries noindex in both languages', () => {
    // 'aah' has none of the 6 enrichment fields (IPA /
    // synonyms / CEFR / Bangla example / word family / collocations),
    // so it is thin.
    // (The previous example, 'abandon', left the thin set on
    // 7 Dec 2026 when Bangla-examples batch-02 gave it its 4th field.)
    for (const path of ['/bn/dictionary/aah', '/en/dictionary/aah']) {
      const seo = resolveRouteSeo(path);
      expect(seo, `no SEO for ${path}`).not.toBeNull();
      expect(seo!.robots, path).toBe('noindex, follow'); // owner cut 19 Dec 2026
    }
  });

  it('word pages below depth floor noindex in bn+en (21 Dec 2026)', () => {
    // 'ability' is below the 150-word rendered-depth floor (21 Dec 2026).
    expect(resolveRouteSeo('/bn/dictionary/ability')!.robots).toBe('noindex, follow');
    expect(resolveRouteSeo('/en/dictionary/ability')!.robots).toBe('noindex, follow');
  });

  it('all word pages below depth floor leave the sitemap (21 Dec 2026)', () => {
    const xml = readFileSync(
      fileURLToPath(new URL('../../../public/sitemap.xml', import.meta.url)),
      'utf8',
    );
    expect(xml).not.toContain('<loc>https://eduvelto.com/bn/dictionary/abandon</loc>');
    expect(xml).not.toContain('<loc>https://eduvelto.com/bn/dictionary/aah</loc>');
    expect(xml).not.toContain('<loc>https://eduvelto.com/bn/dictionary/ability</loc>');
    // 19 Dec 2026: no en dictionary entry URL anywhere in the sitemap
    // (neither loc nor hreflang alternate); hub en alternate stays.
    expect(xml).not.toContain('https://eduvelto.com/en/dictionary/ability');
    expect(xml).not.toContain('https://eduvelto.com/en/dictionary/ability');
    expect(xml).toContain('hreflang="en" href="https://eduvelto.com/en/dictionary"');
  });

  it('the generated thin set matches a fresh recomputation from the data (drift guard)', () => {
    // Recompute thinness independently from the word list + the four
    // overlay lookups — the committed set must agree exactly. After
    // any enrichment batch lands, regenerate with
    // node scripts/generate-dictionary-thin-words.mjs and update the
    // pinned count below.
    const recomputed = new Set<string>();
    for (const w of DICTIONARY_WORDS) {
      let present = 0;
      if (typeof w.ipa === 'string' && w.ipa.trim() !== '') present += 1;
      if (synonymRecordFor(w.w)) present += 1;
      if (cefrRecordFor(w.w)?.level) present += 1;
      if (bnExampleRecordFor(w.w)) present += 1;
      if (wordFamilyRecordFor(w.w)) present += 1;
      if (collocationRecordFor(w.w)) present += 1;
      // Complete definition v2 (14 Dec 2026): present >= 4 of 6.
      if (present <= 3) recomputed.add(w.w.toLowerCase());
    }
    expect([...THIN_DICTIONARY_WORDS].sort()).toEqual([...recomputed].sort());
    expect(THIN_DICTIONARY_WORD_COUNT).toBe(THIN_DICTIONARY_WORDS.size);
    // Pinned at the 7 Dec 2026 audit (6,748 thin of 6,795) — update
    // this number whenever an enrichment batch lands.
    // 6,205 after the synonyms batch-02 landing (543 words gained
    // their 4th field: IPA + CEFR + synonyms + word family).
    // 6,186 after the 7 Dec 2026 cap-raise batches: IPA +309 and
    // Bangla-examples batch-02 (+25) lifted 19 words out of thin.
    // 6,161 after the 7 Dec 2026 ranking-push Bangla-examples
    // batch-03 (+25) lifted 25 words out of thin.
    // 6,136 after the 7 Dec 2026 ranking-push Bangla-examples
    // batch-04 (+25) lifted 25 more words out of thin.
    // 6,111 after the 7 Dec 2026 ranking-push Bangla-examples
    // batch-05 (+25) lifted 25 more words out of thin.
    // 6,086 after the 7 Dec 2026 ranking-push Bangla-examples
    // batch-06 (+25) lifted 25 more words out of thin.
    // 6,061 after the 7 Dec 2026 ranking-push Bangla-examples
    // batch-07 (+25) lifted 25 more words out of thin.
    // 6,036 after the 7 Dec 2026 ranking-push Bangla-examples
    // batch-08 (+25) lifted 25 more words out of thin.
    // 6,011 after the 7 Dec 2026 ranking-push Bangla-examples
    // batch-09 (+25) lifted 25 more words out of thin.
    // 5,986 after the 7 Dec 2026 ranking-push Bangla-examples
    // batch-10 (+25) lifted 25 more words out of thin.
    // 5,961 after the 7 Dec 2026 ranking-push Bangla-examples
    // batch-11 (+25) lifted 25 more words out of thin.
    // 5,936 after the 7 Dec 2026 ranking-push Bangla-examples
    // batch-12 (+25) lifted 25 more words out of thin.
    // 5,911 after the 7 Dec 2026 ranking-push Bangla-examples
    // batch-13 (+25) lifted 25 more words out of thin.
    // 5,886 after the 7 Dec 2026 ranking-push Bangla-examples
    // batch-14 (+25) lifted 25 more words out of thin.
    // 5,861 after the 7 Dec 2026 ranking-push Bangla-examples
    // batch-15 (+25) lifted 25 more words out of thin.
    // 5,836 after the 7 Dec 2026 ranking-push Bangla-examples
    // batch-16 (+25) lifted 25 more words out of thin.
    // 5,811 after the 7 Dec 2026 ranking-push Bangla-examples
    // batch-17 (+25) lifted 25 more words out of thin.
    // 5,786 after the 7 Dec 2026 ranking-push Bangla-examples
    // batch-18 (+25) lifted 25 more words out of thin.
    // 5,761 after the 7 Dec 2026 ranking-push Bangla-examples
    // batch-19 (+25) lifted 25 more words out of thin.
    // 5,736 after the 7 Dec 2026 ranking-push Bangla-examples
    // batch-20 (+25) lifted 25 more words out of thin.
    // 5,711 after the 7 Dec 2026 ranking-push Bangla-examples
    // batch-21 (+25) lifted 25 more words out of thin.
    // 5,686 after the 7 Dec 2026 ranking-push Bangla-examples
    // batch-22 (+25) lifted 25 more words out of thin.
    // 5,661 after the 7 Dec 2026 ranking-push Bangla-examples
    // batch-23 (+25) lifted 25 more words out of thin.
    // 5,636 after the 7 Dec 2026 ranking-push Bangla-examples
    // batch-24 (+25) lifted 25 more words out of thin.
    // 5,611 after the 7 Dec 2026 ranking-push Bangla-examples
    // batch-25 (+25) lifted 25 more words out of thin.
    // 5,586 after the 7 Dec 2026 ranking-push Bangla-examples
    // batch-26 (+25) lifted 25 more words out of thin.
    // 5,561 after the 7 Dec 2026 ranking-push Bangla-examples
    // batch-27 (+25) lifted 25 more words out of thin.
    // 5,536 after the 7 Dec 2026 ranking-push Bangla-examples
    // batch-28 (+25) lifted 25 more words out of thin.
    // 5,511 after the 7 Dec 2026 ranking-push Bangla-examples
    // batch-29 (+25) lifted 25 more words out of thin.
    // 5,436 after the 8 Dec 2026 ranking-push Bangla-examples
    // batch-32 (+25) lifted 25 more words out of thin.
    // 5,411 after the 8 Dec 2026 ranking-push Bangla-examples
    // batch-33 (+25) lifted 25 more words out of thin.
    // 5,386 after the 8 Dec 2026 ranking-push Bangla-examples
    // batch-34 (+25) lifted 25 more words out of thin.
    // 5,361 after the 8 Dec 2026 ranking-push Bangla-examples
    // batch-35 (+25) lifted 25 more words out of thin.
    // 5,336 after the 8 Dec 2026 ranking-push Bangla-examples
    // batch-36 (+25) lifted 25 more words out of thin.
    // 5,311 after the 8 Dec 2026 ranking-push Bangla-examples
    // batch-37 (+25) lifted 25 more words out of thin.
    // 5,286 after the 8 Dec 2026 ranking-push Bangla-examples
    // batch-38 (+25) lifted 25 more words out of thin.
    // 5,261 after the 8 Dec 2026 ranking-push Bangla-examples
    // batch-39 (+25) lifted 25 more words out of thin.
    // 5,236 after the 8 Dec 2026 ranking-push Bangla-examples
    // batch-40 (+25) lifted 25 more words out of thin.
    // 5,211 after the 8 Dec 2026 ranking-push Bangla-examples
    // batch-41 (+25) lifted 25 more words out of thin.
    // 5,186 after the 8 Dec 2026 ranking-push Bangla-examples
    // batch-42 (+25) lifted 25 more words out of thin.
    // 5,161 after the 8 Dec 2026 ranking-push Bangla-examples
    // batch-43 (+25) lifted 25 more words out of thin.
    // 5,136 after the 8 Dec 2026 ranking-push Bangla-examples
    // batch-44 (+25) lifted 25 more words out of thin.
    // 5,111 after the 8 Dec 2026 ranking-push Bangla-examples
    // batch-46 (+25) lifted 25 more words out of thin.
    // 5,086 after the 8 Dec 2026 ranking-push Bangla-examples
    // batch-47 (+25) lifted 25 more words out of thin.
    // 5,061 after the 8 Dec 2026 ranking-push Bangla-examples
    // batch-48 (+25) lifted 25 more words out of thin.
    // 5,036 after the 8 Dec 2026 ranking-push Bangla-examples
    // batch-49 (+25) lifted 25 more words out of thin.
    // 4,986 after the 8 Dec 2026 ranking-push Bangla-examples
    // batch-50 (+25) lifted 25 more words out of thin.
    // 4,961 after the 8 Dec 2026 ranking-push Bangla-examples
    // batch-51 (+25) lifted 25 more words out of thin.
    // 4,936 after the 8 Dec 2026 ranking-push Bangla-examples
    // batch-52 (+25) lifted 25 more words out of thin.
    // 4,911 after the 8 Dec 2026 ranking-push Bangla-examples
    // batch-53 (+25) lifted 25 more words out of thin.
    // 4,886 after the 8 Dec 2026 ranking-push Bangla-examples
    // batch-54 (+25) lifted 25 more words out of thin.
    // 4,861 after the 10 Dec 2026 ranking-push Bangla-examples
    // batch-55 (+25) lifted 25 more words out of thin.
    // 4,836 after the 10 Dec 2026 ranking-push Bangla-examples
    // batch-56 (+25) lifted 25 more words out of thin.
    // 4,811 after the 10 Dec 2026 ranking-push Bangla-examples
    // batch-57 (+25) lifted 25 more words out of thin.
    // 4,786 after the 10 Dec 2026 ranking-push Bangla-examples
    // batch-58 (+25) lifted 25 more words out of thin.
    // 4,761 after the 11 Dec 2026 ranking-push Bangla-examples
    // batch-59 (+25) lifted 25 more words out of thin.
    // 4,736 after the 11 Dec 2026 ranking-push Bangla-examples
    // batch-60 (+25) lifted 25 more words out of thin.
    // 4,711 after the 11 Dec 2026 ranking-push Bangla-examples
    // batch-61 (+25) lifted 25 more words out of thin.
    // 4,686 after the 11 Dec 2026 ranking-push Bangla-examples
    // batch-62 (+25) lifted 25 more words out of thin.
    // 4,661 after the 11 Dec 2026 ranking-push Bangla-examples
    // batch-63 (+25) lifted 25 more words out of thin.
    // 4,636 after the 11 Dec 2026 ranking-push Bangla-examples
    // batch-64 (+25) lifted 25 more words out of thin.
    // 4,611 after the 11 Dec 2026 ranking-push Bangla-examples
    // batch-65 (+25) lifted 25 more words out of thin.
    // 4,586 after the 11 Dec 2026 ranking-push Bangla-examples
    // batch-66 (+25) lifted 25 more words out of thin.
    // 4,561 after the 11 Dec 2026 ranking-push Bangla-examples
    // batch-67 (+25) lifted 25 more words out of thin.
    // 4,536 after the 11 Dec 2026 ranking-push Bangla-examples
    // batch-68 (+25) lifted 25 more words out of thin.
    // 4,511 after the 12 Dec 2026 ranking-push Bangla-examples
    // batch-69 (+25) lifted 25 more words out of thin.
    // 4,486 after the 12 Dec 2026 ranking-push Bangla-examples
    // batch-70 (+25) lifted 25 more words out of thin.
    // 4,461 after batch-71 (+25) lifted 25 more words out of thin.
    // 4,436 after batch-72 (+25) lifted 25 more words out of thin.
    // 4,411 after batch-73 (+25) lifted 25 more words out of thin.
    // 4,386 after batch-74 (+25) lifted 25 more words out of thin.
    // 4,361 after batch-75 (+25) lifted 25 more words out of thin.
    // 4,336 after batch-76 (+25) lifted 25 more words out of thin.
    // 4,311 after batch-77 (+25) lifted 25 more words out of thin.
    // 4,286 after batch-78 (+25) lifted 25 more words out of thin.
    // 4,236 after batch-80 (+25) lifted 25 more words out of thin.
    // 4,211 after batch-81 (+25) lifted 25 more words out of thin.
    // 4,186 after batch-82 (+25) lifted 25 more words out of thin.
    // 4,161 after batch-83 (+25) lifted 25 more words out of thin.
    // 4,136 after batch-84 (+25, pool transition) lifted 25 more.
    // 89 after word-family batch-03 (19 Dec 2026) lifted atlantic,
    // olympics, protestant and trillion out of thin.
    // 85 after cefr batch-03 + word-family batch-04 (19 Dec 2026)
    // lifted a, I, its and would out of thin.
    // 83 after whichever/thou verified synonyms (19 Dec 2026).
    expect(THIN_DICTIONARY_WORD_COUNT).toBe(83);
  });
});

describe('NCTB textbook SEO (Dec 2026)', () => {
  const nctbBook = {
    id: 'nctb-c6-bangla-anandapath',
    title: 'আনন্দপাঠ',
    subject: 'বাংলা',
    classLevel: 'Class 6',
    board: 'Board of Intermediate and Secondary Education',
    program: 'বাংলা',
    department: 'বাংলা',
    paperCode: 'NCTB-C6-BANGLA-ANANDAPATH',
    sourceType: 'nctb-official',
  };

  it('buildBookSummary never says "read free in the library" for an NCTB book', () => {
    const bn = buildBookSummary(nctbBook, 'bn');
    expect(bn).toContain('NCTB');
    expect(bn).toContain('NCTB-র ওয়েবসাইট থেকে বিনামূল্যে ডাউনলোড করুন');
    expect(bn).not.toContain('সম্পূর্ণ ফ্রিতে পড়ুন');
    const en = buildBookSummary(nctbBook, 'en');
    expect(en).toContain('cannot be read on Eduvelto');
    expect(en).not.toContain('completely free in the Eduvelto digital library');
  });

  it('bookSeoData description is the NCTB variant', () => {
    const bn = bookSeoData(nctbBook, 'bn');
    expect(bn.description).toContain('NCTB পাঠ্যবই');
    expect(bn.description).not.toContain('সম্পূর্ণ ফ্রি');
    const en = bookSeoData(nctbBook, 'en');
    expect(en.description).toContain('NCTB textbook');
    expect(en.description).not.toContain('completely free');
  });

  it('a question-bank book keeps the existing summary/description', () => {
    const qb = { ...nctbBook, id: 'ssc-x', sourceType: 'original-eduvelto' };
    expect(buildBookSummary(qb, 'bn')).toContain('বিনামূল্যে পড়ুন');
    expect(bookSeoData(qb, 'bn').description).toContain('বিনামূল্যে পড়ুন');
  });
});

describe('SEO items 15 Dec 2026 (translate / math hub / govt guides / VWB)', () => {
  it('translate tool carries the exact English-to-Bangla title', () => {
    const en = resolveRouteSeo('/tools/translate', 'en')!;
    expect(en.title).toBe('English to Bangla Translator – Free Online Translation | Eduvelto');
    const bn = resolveRouteSeo('/tools/translate', 'bn')!;
    expect(bn.title).toContain('ইংরেজি থেকে বাংলা অনুবাদক');
  });

  it('math calculators hub resolves with its own SEO', () => {
    const en = resolveRouteSeo('/tools/math-calculators', 'en')!;
    expect(en.title).toContain('Math Calculators');
    expect(en.title).toContain('LCM & GCF');
    const bn = resolveRouteSeo('/tools/math-calculators', 'bn')!;
    expect(bn.title).toContain('গণিত ক্যালকুলেটর');
    expect(bn.robots).toBeUndefined();
  });

  it('factor and LCM/GCF tools carry keyword titles', () => {
    expect(resolveRouteSeo('/tools/factor-calculator', 'en')!.title).toContain('Factor Calculator');
    expect(resolveRouteSeo('/tools/lcm-hcf-calculator', 'en')!.title).toContain('LCM & GCF Calculator');
  });

  it('government school admission guide resolves', () => {
    const en = resolveRouteSeo('/services/government-school-admission-2027', 'en')!;
    expect(en.title).toContain('Government School Admission 2027');
    expect(en.description).toContain('closed on 11 December 2026');
  });

  it('VWB guide description says applications are open with the deadline', () => {
    const en = resolveRouteSeo('/guides/vwb-application-guide', 'en')!;
    expect(en.description).toContain('31 December 2026');
    const bn = resolveRouteSeo('/guides/vwb-application-guide', 'bn')!;
    expect(bn.description).toContain('আবেদন চলছে');
  });
});
