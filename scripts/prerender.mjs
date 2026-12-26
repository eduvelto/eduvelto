// Eduvelto — static prerender (Phase 1, SSG + bilingual, 25 Nov 2026,
// feature/ssg-bilingual-support).
//
// Builds static HTML for every public page into dist/ so Googlebot
// (and any no-JS visitor) sees real titles, meta, canonicals,
// hreflang and content without waiting for JavaScript.
//
// PIPELINE (run in this order; the `prerender` npm script does it):
//   1. `npm run build`            — client bundle -> dist/
//   2. `vite build --ssr src/entry-server.tsx --outDir dist-ssr`
//                                 — SSR bundle (src/entry-server.tsx)
//   3. `node scripts/prerender.mjs --books-file <fixture> | --live`
//                                 — this script (renders + writes files)
//
// HOW A PAGE IS BUILT:
// - The script imports dist-ssr/entry-server.js and calls render(url)
//   for each public URL. render() runs the REAL App (StaticRouter +
//   HelmetProvider), so the <head> comes from the same <SeoHead />
//   code the browser uses (src/components/SeoHead.tsx via RouteSeo)
//   — no duplicated title/description table to drift.
// - The rendered app HTML is injected into dist/index.html (the
//   client shell), replacing the first-paint loader; the shell's
//   static home SEO tags are replaced by the rendered helmet tags.
// - Internal hrefs in the rendered HTML are rewritten to their
//   /{lang}/... form (the app's own <Link>s still point at legacy
//   paths and rely on the client-side LegacyRedirect — the static
//   HTML must not).
//
// BOOK PAGES (609 books x 2 langs):
// - Book URLs use the Firestore document id — there is NO slug,
//   titleBn or titleEn field in the `books` collection (verified
//   against the 24 Nov 2026 backup: doc `id` + the single `title`
//   field). The canonical book URL is /{lang}/books/{id}.
// - render() cannot fetch Firestore (effects never run in
//   renderToString), so for book pages the script OVERRIDES the
//   head with buildBookHead() — the same formulas as bookSeoData()
//   in src/lib/seo.ts (title, description, canonical, reciprocal
//   hreflang, OG, Book + WebPage JSON-LD) — and PREPENDS a visible
//   summary block (real title / subject / class / counts from the
//   book doc) that crawlers and no-JS visitors see. Once JavaScript
//   loads, the app replaces it with the live BookPage.
// - NO book data is ever invented: every field comes from the
//   fixture or the live REST read; missing counts are omitted.
//
// BOOK DATA MODES (pick one — the script refuses to guess):
// - Fixture (verification while live Firestore is 429-limited):
//     node scripts/prerender.mjs --books-file ~/workspace/eduorbit/backups/eduvelto-backup-20261124-014508.json
//   or PRERENDER_BOOKS_FILE=<path>. Accepts the backup shape
//   {metadata, data:{books:[...]}}, {books:[...]}, or a bare array.
// - Live REST (Spark, no auth — Published rows only, via runQuery):
//     node scripts/prerender.mjs --live [--project eduvelto]
//   Reads the `books` + `chapters` collections via the Firestore
//   REST `documents:runQuery` endpoint with a
//   `reviewStatus == 'Published'` filter (chapters additionally
//   `isPreview == true`, per the gatedContentRead rule), cursor-paged
//   (limit 300, startAfter on __name__ — offset paging billed one read
//   per skipped doc). The plain `documents.list` endpoint 403s unauthenticated: the
//   live rules allow a list only when the query guarantees
//   contentRead() (isPublished OR moderator OR author) for every
//   returned doc, and an unfiltered list cannot prove that (verified
//   25 Nov 2026 — the 14:05 --live run 403'd on the list endpoint;
//   the runQuery probe returned 200). On HTTP 429 it FAILS FAST
//   with a clear message (quota — retry after the reset, or use
//   --books-file); it never writes partial book pages. NEVER run
//   --live while 429s persist (quota warning, 25 Nov 2026).
//
// OUTPUT (dist/):
// - dist/{bn,en}/index.html + dist/{bn,en}/<path>/index.html for
//   every path in PRERENDER_STATIC_PATHS (both langs)
// - dist/{bn,en}/books/<id>/index.html for every book (both langs)
// - dist/index.html — a copy of the /bn home (the root / 301s to
//   /bn in firebase.json; this copy is the belt-and-braces shell)
// - NO dist/404.html (P0-1, 27 Nov 2026): a top-level 404.html
//   disables Pages' native SPA fallback — unknown paths and
//   non-prerendered SPA routes get 200 + the shell + the client
//   NotFoundPage (noindex) instead.
// - dist/robots.txt — Allow /, Disallow /app/ + /login (+ the other
//   login-gated / noindex routes), Sitemap line. NOTE: /books/ is
//   deliberately NOT disallowed — book pages are prerendered but
//   currently noindex, follow (19 Dec 2026 AdSense thin-cluster
//   decision); crawlers must fetch them to see that signal.
// - dist/sitemap.xml — one <loc> per INDEXABLE locale (21 Dec 2026,
//   lane E): every locale URL a page is indexable in (bn, plus en
//   where indexableLangsForPath allows it, plus es on the two real
//   Spanish pages) is its own <url> entry carrying the SAME
//   reciprocal hreflang alternate set, per Google's hreflang-sitemap
//   guidance (each language version listed separately, each listing
//   itself + every alternate). Before this only the /bn URL was a
//   <loc> and /en existed solely as an alternate. Noindexed locales
//   (en dictionary entries, Bangla-only QPG pages, the phased
//   hi/ar/pt/fr/id shells) get neither a <loc> nor an alternate, so
//   expansion cannot submit a noindexed URL. x-default -> en where
//   en is indexable, else bn (default language, owner order
//   17 Dec 2026). One sitemap, not a separate en sitemap: ~4.8k locs
//   is far under the 50k-URL / 50MB sitemap limits, and a second
//   file would need its own robots.txt + Search Console submission
//   and could drift from this one.
// - __INITIAL_DATA__ (Phase 2b, 25 Nov 2026): book pages carry a
//   JSON data block with the book + its public preview chapters;
//   /books + /library carry page 1 (50 books); /class carries the
//   per-level counts; / (home) carries the home aggregates (counts
//   by type, Honours/Masters, total, top-8 popular) — P0-2. The client reads it first and renders with
//   zero Firestore reads. The block is type="application/json"
//   (CSP-safe — see src/lib/initialData.ts); never lesson/question
//   content, never the whole library.
//
// PHASE 2 EXTENSION POINT — PRERENDER_STATIC_PATHS is the ONE list
// to extend: add legal pages and guide detail pages there when
// their routes exist. /support IS in the list since Phase 3
// (25 Nov 2026): it is a real route now (/bn/support) with its SEO
// in src/lib/seo.ts. /founder IS in the list since Phase 2
// (25 Nov 2026): its SEO moved from FounderPage's client-side
// useSeo into src/lib/seo.ts. Guide detail pages ARE covered:
// /learn/<slug> x41 + /guides/<slug> x31 (finish batch A, 28 Nov 2026).)

import { readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const SITE_URL = 'https://eduvelto.com';
export const LANGS = ['bn', 'en'];
/** Phased 8-language rollout (owner order 28 Nov 2026): the phased
 *  pages render in all 8 languages; everything else stays bn/en.
 *  de/ja stay NOT ready; ko stays out entirely. */
export const PHASED_LANGS = ['bn', 'en']; // bn/en only (owner order 22 Dec 2026)
export const DEFAULT_PROJECT_ID = 'eduvelto';

// ---------------------------------------------------------------------------
// THE list. Phase 2 extends this constant (see header). Sourced from
// the committed public/sitemap.xml (136 URLs) + '/books' (the new
// canonical library hub alias; /library keeps rendering as an alias
// and legacy /library 301s to /bn/books). '/founder' IS here since
// Phase 2 (25 Nov 2026) — its SEO moved into src/lib/seo.ts.
// '/ai-teacher' is not here either — it is noindexed +
// robots-disallowed by design.
// ---------------------------------------------------------------------------
export const PRERENDER_STATIC_PATHS = [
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
  // Job prep audit 22 Dec 2026: grade-11-20 hub was missing from
  // prerender + sitemap entirely; circulars/calendar served the
  // homepage shell (bn shell on en too). Circulars/calendar stay
  // noindex (seo.ts) and are sitemap-excluded below.
  '/jobs/grade-11-20',
  '/jobs/circulars',
  '/jobs/calendar',
  '/jobs/bcs/subjects',
  '/jobs/bank/subjects',
  '/jobs/primary-teacher/subjects',
  '/jobs/ntrca/subjects',
  '/jobs/bcs/subjects/english',
  '/jobs/bcs/practice/english',
  '/jobs/bcs/practice/english/grammar',
  '/jobs/bcs/practice/english/vocabulary',
  '/jobs/bcs/practice/english/reading',
  // Phase 3 (29 Nov 2026): the verified-question bundle page and
  // the syllabus-mock pages (hub + one per exam) — real routes
  // that were missing from the sitemap.
  '/jobs/recent-repeated',
  // Practice drafts (owner order 29 Nov 2026, "sob live koro"):
  // the full Job + Admission draft banks as PRACTICE.
  '/jobs/practice-drafts',
  '/admissions/practice-drafts',
  // Nursing (BNMC, owner order 29 Nov 2026, 22:50): the first
  // VERIFIED admission unit pages — real content, so they belong in
  // the sitemap (unlike the unverified medical/DU unit stubs, which
  // stay out until their patterns are verified).
  '/admissions/nursing/bsc',
  '/admissions/nursing/diploma',
  '/admissions/nursing/mock',
  '/jobs/syllabus-mock',
  '/jobs/syllabus-mock/bcs',
  '/jobs/syllabus-mock/bank',
  '/jobs/syllabus-mock/primary-teacher',
  '/jobs/syllabus-mock/ntrca',
  // Digital Store (owner order 29 Nov 2026, 06:32): the 4
  // Gumroad products sold in BDT — public, bn + en.
  '/store',
  // One landing page per store product (medical 14 Dec 2026, all
  // products 15 Dec 2026) — sample preview + buy flow, bn + en.
  // MUST match src/lib/storeLanding.ts slugs.
  '/store/medical-last-minute-note',
  '/store/bcs-english-premium-question-bank',
  '/store/essential-english-words',
  '/store/90-day-study-planner',
  '/store/chatgpt-prompts-for-exam-preparation',
  '/store/bangla-excel-hisab-template-pack',
  '/store/primary-teacher-recruitment-question-bank',
  '/store/cv-template-pack',
  '/store/grade-11-20-recruitment-question-bank',
  '/store/bcs-preliminary-question-bank',
  '/store/bank-recruitment-question-bank',
  '/store/ntrca-teacher-registration-question-bank',
  '/store/ministries-recruitment-question-bank',
  '/store/dhaka-university-admission-question-bank-science',
  '/store/rajshahi-university-admission-question-bank-unit-a',
  '/store/chittagong-university-admission-question-bank-unit-b',
  '/store/jahangirnagar-university-admission-question-bank-unit-b',
  '/store/gst-admission-question-bank-unit-b',
  '/store/kuet-admission-question-bank',
  '/store/medical-admission-question-bank',
  '/store/nursing-admission-question-bank-bsc',
  '/store/national-university-admission-question-bank-honours-science',
  '/store/bcs-written-question-bank',
  '/store/bank-written-question-bank-senior-officer',
  '/store/ntrca-written-question-bank',
  '/store/dhaka-university-written-question-bank-unit-ka',
  '/store/rajshahi-university-written-question-bank-unit-a-english',
  '/store/biam-foundation-teacher-recruitment-note',
  '/store/police-cadet-sub-inspector-note',
  '/store/bangladesh-bank-assistant-director-note',
  '/store/current-recruitment-notes-bundle',
  '/store/acc-constable-office-support-note',
  '/store/sadharan-bima-office-assistant-note',
  '/store/brri-scientific-officer-audit-officer-note',
  '/store/lged-surveyor-accountant-uda-note',
  '/store/ministry-of-land-surveyor-note',
  '/store/brri-circular-02-recruitment-note',
  '/store/prime-ministers-office-directorate-recruitment-note',
  '/store/bepza-recruitment-note',
  '/store/postal-department-central-circle-recruitment-note',
  '/store/acc-recruitment-note-december-2026',
  '/store/bwdb-recruitment-note',
  '/store/bbs-recruitment-note',
  '/store/bwdb-work-assistant-note',
  '/store/dhaka-university-admission-question-bank-arts-law-social-sciences',
  '/store/dhaka-university-admission-question-bank-business-studies',
  '/store/dhaka-university-admission-question-bank-fine-arts',
  '/store/dhaka-university-admission-question-bank-iba',
  '/store/chittagong-university-admission-question-bank-unit-a',
  '/store/chittagong-university-admission-question-bank-unit-b1',
  '/store/chittagong-university-admission-question-bank-unit-b2',
  '/store/chittagong-university-admission-question-bank-unit-c',
  '/store/chittagong-university-admission-question-bank-unit-d',
  '/store/chittagong-university-admission-question-bank-unit-d1',
  '/store/jahangirnagar-university-admission-question-bank-unit-a',
  '/store/jahangirnagar-university-admission-question-bank-unit-c',
  '/store/jahangirnagar-university-admission-question-bank-unit-c1',
  '/store/jahangirnagar-university-admission-question-bank-unit-d',
  '/store/jahangirnagar-university-admission-question-bank-unit-e',
  '/store/jahangirnagar-university-admission-question-bank-iba-ju',
  '/store/rajshahi-university-admission-question-bank-unit-b',
  '/store/rajshahi-university-admission-question-bank-unit-c',
  '/store/khulna-university-admission-question-bank-unit-a',
  '/store/khulna-university-admission-question-bank-unit-b',
  '/store/khulna-university-admission-question-bank-unit-c',
  '/store/khulna-university-admission-question-bank-unit-d',
  '/store/buet-admission-question-bank',
  '/store/ruet-admission-question-bank',
  '/store/cuet-admission-question-bank',
  '/store/duet-admission-question-bank',
  '/store/butex-admission-question-bank',
  '/store/sust-a-unit-admission-question-bank',
  '/store/sust-b-unit-admission-question-bank',
  '/store/agriculture-cluster-admission-question-bank',
  '/store/hstu-a-unit-admission-question-bank',
  '/store/hstu-b-unit-admission-question-bank',
  '/store/hstu-c-unit-admission-question-bank',
  '/store/hstu-d-unit-admission-question-bank',
  '/store/hstu-e-unit-admission-question-bank',
  '/store/gst-unit-a-science-admission-question-bank',
  '/store/gst-unit-c-business-admission-question-bank',
  '/store/jnu-unit-a-science-admission-question-bank',
  '/store/jnu-unit-b-arts-law-admission-question-bank',
  '/store/jnu-unit-c-business-admission-question-bank',
  '/store/jnu-unit-d-social-science-admission-question-bank',
  '/store/jnu-unit-e-fine-arts-admission-question-bank',
  '/store/cou-unit-a-science-admission-question-bank',
  '/store/cou-unit-b-arts-law-admission-question-bank',
  '/store/cou-unit-c-business-admission-question-bank',
  '/store/nu-humanities-arts-admission-question-bank',
  '/store/nu-business-studies-admission-question-bank',
  '/store/bup-fass-admission-question-bank',
  '/store/bup-fsss-admission-question-bank',
  '/store/bup-fbs-admission-question-bank',
  '/store/bup-fst-fet-fms-admission-question-bank',
  '/store/mist-unit-a-admission-question-bank',
  '/store/mist-unit-b-architecture-admission-question-bank',
  '/store/mist-unit-c-admission-question-bank',
  '/store/iut-admission-question-bank',
  '/store/rajshahi-university-unit-b-selected-previous-year-questions',
  '/store/chittagong-university-unit-b-selected-previous-year-questions',
  '/store/cou-unit-b-selected-previous-year-questions',
  '/store/gst-unit-b-selected-previous-year-questions',
  '/store/bmu-feos-admission-question-bank',
  '/store/bmu-fet-admission-question-bank',
  '/store/bmu-fmgp-admission-question-bank',
  '/store/bmu-fsa-admission-question-bank',
  '/store/aaub-admission-question-bank',
  '/store/afmc-army-navy-medical-admission-question-bank',
  '/store/diploma-nursing-midwifery-admission-question-bank',
  '/store/du-technology-unit-admission-question-bank',
  '/store/du-home-economics-unit-admission-question-bank',
  '/store/iht-mats-admission-question-bank',
  '/store/sylhet-engineering-college-admission-question-bank',
  '/store/dcu-science-unit-admission-question-bank',
  '/store/dcu-arts-social-science-unit-admission-question-bank',
  '/store/dcu-business-studies-unit-admission-question-bank',
  '/store/govt-textile-engineering-college-admission-question-bank',
  '/learn/bcs-english-tense',
  '/learn/bcs-english-preposition',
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
  '/learn/revision-strategy',
  '/learn/note-taking-guide',
  '/learn/time-management-students',
  '/learn/english-writing-basics',
  '/learn/online-safety-guide',
  '/learn/bangla-spelling-common-mistakes',
  '/learn/computer-basics-students',
  '/learn/exam-day-strategy',
  '/learn/mcq-answering-techniques',
  '/learn/memory-techniques-students',
  '/learn/study-routine-job-seekers',
  '/learn/healthy-habits-students',
  '/learn/digital-skills-basics',
  '/learn/exam-anxiety-management',
  '/learn/presentation-skills',
  '/learn/group-study-guide',
  '/learn/english-vocabulary-building',
  '/learn/effective-reading-habits',
  '/learn/self-motivation-students',
  '/learn/how-to-use-free-library',
  '/learn/how-to-use-job-practice',
  '/learn/how-to-use-ai-assistant',
  '/learn/how-to-use-opportunity-hub',
  '/learn/how-to-use-life-services',
  '/learn/spoken-english-practice',
  '/learn/goal-setting-students',
  '/learn/staying-focused-studying',
  '/learn/sleep-and-study',
  '/learn/reading-comprehension-strategies',
  '/learn/learning-with-phone',
  '/learn/asking-questions-class',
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
  // Trust/content batch (owner order 28 Nov 2026): 10 new tool-tied
  // Study Guides — same explicit-route pattern as the 15 Phase 2
  // guides above.
  '/guides/ssc-hsc-gpa-calculation-guide',
  '/guides/nu-cgpa-calculation-guide',
  '/guides/land-measurement-bangladesh-guide',
  '/guides/govt-job-age-calculation-guide',
  '/guides/bcs-exam-pattern-strategy-guide',
  // Lane E (22 Dec 2026): BCS written marks distribution guide.
  '/guides/bcs-written-marks-distribution-guide',
  '/guides/safe-pdf-usage-guide',
  '/guides/loan-emi-calculation-guide',
  '/guides/bmi-healthy-weight-guide',
  '/guides/age-calculation-guide',
  '/guides/qr-code-image-tools-guide',
  // Eleventh guide (owner order 28 Nov 2026, 11:44): Negative
  // Sentences — Class 3, general version.
  '/guides/negative-sentences-class-3',
  // Finish batch (28 Nov 2026): 10 more tool-tied Study Guides
  // (guides 1–5: PDF compress, CV freshers, cover letter, typing
  // speed, compound interest; guides 6–10: discount/VAT, image
  // compress+resize, percentage, BMR/TDEE, digital signature) —
  // same explicit-route pattern.
  '/guides/pdf-compress-guide',
  // PDF guides (owner order 6 Dec 2026): PDF merge guide.
  '/guides/pdf-merge-guide',
  // PDF guides (owner order 6 Dec 2026): PDF split guide.
  '/guides/pdf-split-guide',
  // PDF guides (owner order 6 Dec 2026): PDF to Word guide.
  '/guides/pdf-to-word-guide',
  // PDF guides (owner order 6 Dec 2026): Image to PDF guide.
  '/guides/image-to-pdf-guide',
  // PDF guides (owner order 6 Dec 2026): PDF to JPG guide.
  '/guides/pdf-to-jpg-guide',
  // PDF guides tail (owner order 6 Dec 2026): rotate, remove pages,
  // watermark, protect, scan to PDF, sign, OCR.
  '/guides/pdf-rotate-guide',
  '/guides/pdf-remove-pages-guide',
  '/guides/pdf-watermark-guide',
  '/guides/pdf-protect-guide',
  '/guides/scan-to-pdf-guide',
  '/guides/pdf-sign-guide',
  '/guides/pdf-ocr-guide',
  '/guides/vwb-application-guide',
  '/guides/cv-writing-freshers-guide',
  '/guides/cover-letter-writing-guide',
  '/guides/typing-speed-improve-guide',
  '/guides/compound-interest-calculation-guide',
  '/guides/discount-vat-profit-calculation-guide',
  '/guides/image-compress-resize-guide',
  '/guides/percentage-calculation-guide',
  '/guides/bmr-tdee-calorie-guide',
  '/guides/digital-signature-maker-guide',
  '/learn',
  '/study',
  '/admissions',
  '/admissions/national-university',
  '/admissions/national-university/humanities',
  '/admissions/national-university/science',
  '/admissions/national-university/business',
  // Phase 3 (29 Nov 2026): the Admission structure unit pages
  // (ADMISSION_STRUCTURE in src/lib/jobAdmissionPrep.ts) — real
  // routes that were missing from the sitemap. The pages are
  // structure-only (pattern unverified, 0 verified questions)
  // and say so honestly.
  '/admissions/du/ka',
  '/admissions/du/kha',
  '/admissions/du/ga',
  '/admissions/medical/mbbs',
  '/admissions/medical/bds',
  '/admissions/engineering/buet',
  '/admissions/engineering/ruet',
  '/admissions/engineering/cuet',
  '/admissions/engineering/kuet',
  '/admissions/engineering/ckruet',
  '/admissions/gst/a',
  '/admissions/gst/b',
  '/admissions/gst/c',
  '/admissions/agriculture/agriculture',
  '/library',
  '/books',
  // Class pages removed (owner order 22 Dec 2026): /class[...] and
  // /learn/practice[...] are NOT prerendered or sitemapped — the
  // Pages Function 301s them to /{lang}/admissions.
  '/about',
  '/founder',
  '/contact',
  '/support',
  // 7-day sprint, Day 6 (26 Nov 2026): the Suggestion PDF Store —
  // a real public page now (/bn/suggestions) with its SEO in
  // src/lib/seo.ts. Honest coming-soon page: no PDF for sale yet.
  '/suggestions',
  '/privacy-policy',
  '/tools-app-privacy',
  '/terms',
  '/editorial-policy',
  '/content-accuracy',
  '/certificate-policy',
  '/disclaimer',
  '/copyright-policy',
  '/faq',
  // Phase 3.1 (18 Dec 2026): BD government holidays 2026 page.
  '/holidays',
  '/creator',
  '/accessibility',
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
  '/ai-assistant',
  '/opportunities/career-guidance',
  '/opportunities/entrepreneurship',
  '/opportunities/income',
  // Opportunity DETAIL pages are DERIVED in main() from the seed
  // (getOpportunityDetailPaths, 23 Dec 2026) — never hand-listed
  // here. The old hand list froze the original seven: four of them
  // expired in Nov/Dec 2026 yet stayed sitemapped, while the 50
  // newer listings were neither prerendered nor sitemapped.
  '/jobs/viva',
  '/jobs/career',
  '/jobs/cv',
  '/install',
  // Question Paper Generator pages (Day 1 audit fix, 26 Nov 2026):
  // real public pages with SEO entries in src/lib/seo.ts — the live
  // prerendered sitemap was missing them (23:00 check, 25 Nov).
  // /books is already in this list above (library hub alias).
  '/question-maker',
  '/question-paper-generator',
  '/pricing',
  '/omr-evaluator',
  '/custom-paper',
  // 28 Nov 2026 (global batch, item 2 AI tools): the free quiz page
  // is a real public route (/bn/free-quiz, FreeQuizPage) and the
  // committed sitemap already lists it — it belongs in the prerender
  // list too, so the sitemap test's derived set covers it (the
  // committed sitemap had 2629 locs vs 2628 derived without it).
  '/free-quiz',
  // World Dictionary (30 Nov 2026): hub + 12 tabs + submit page.
  // The 1,000 word pages are DERIVED in main() from the word batch
  // JSON (getDictionaryWordPaths) — never hand-listed here.
  '/dictionary',
  '/dictionary/translator',
  '/dictionary/pronunciation',
  '/dictionary/explorer',
  '/dictionary/synonyms',
  '/dictionary/idioms',
  '/dictionary/academic-dictionary',
  '/dictionary/my-vocabulary',
  '/dictionary/my-history',
  '/dictionary/word-of-the-day',
  '/dictionary/voice-search',
  '/dictionary/specialized-dictionaries',
  '/dictionary/submit-word',
  // English Course (Batch 6, 3 Dec 2026): hub + Speak — the Academy
  // (levels 1–2, grammar hub, certificate, picture-description,
  // challenges, exams, lessons) is deleted and NOT prerendered.
  // Levels 3–5 are NOT published (AdSense fix, 1 Dec 2026): they
  // redirect to the hub and are not prerendered.
  '/english-course',
  // Eduvelto Speak — Duolingo-style game course (1 Dec 2026):
  // pilot unit Greetings (unit + 3 lessons + guidebook + review +
  // placement). The bare hub /english-course/speak 301s to
  // /english-course (Batch 6) and is not prerendered.
  // Speak Batch 6 (3 Dec 2026): Unit 1 — Alphabet & Sounds.
  '/english-course/speak/unit/alphabet-sounds',
  '/english-course/speak/lesson/alphabet-sounds-1',
  '/english-course/speak/lesson/alphabet-sounds-2',
  '/english-course/speak/lesson/alphabet-sounds-3',
  '/english-course/speak/guidebook/alphabet-sounds',
  '/english-course/speak/unit/greetings',
  '/english-course/speak/lesson/greetings-1',
  '/english-course/speak/lesson/greetings-2',
  '/english-course/speak/lesson/greetings-3',
  '/english-course/speak/guidebook/greetings',
  // Speak Unit 2 (2 Dec 2026): Introducing Yourself.
  '/english-course/speak/unit/introducing-yourself',
  '/english-course/speak/lesson/introducing-yourself-1',
  '/english-course/speak/lesson/introducing-yourself-2',
  '/english-course/speak/lesson/introducing-yourself-3',
  '/english-course/speak/guidebook/introducing-yourself',
  // Speak Batch 2 (2 Dec 2026): Units 3–5 — Numbers, Time and Days;
  // My Family, My Home; Daily Routine.
  '/english-course/speak/unit/numbers-time-days',
  '/english-course/speak/lesson/numbers-time-days-1',
  '/english-course/speak/lesson/numbers-time-days-2',
  '/english-course/speak/lesson/numbers-time-days-3',
  '/english-course/speak/guidebook/numbers-time-days',
  '/english-course/speak/unit/my-family-my-home',
  '/english-course/speak/lesson/my-family-my-home-1',
  '/english-course/speak/lesson/my-family-my-home-2',
  '/english-course/speak/lesson/my-family-my-home-3',
  '/english-course/speak/guidebook/my-family-my-home',
  '/english-course/speak/unit/daily-routine',
  '/english-course/speak/lesson/daily-routine-1',
  '/english-course/speak/lesson/daily-routine-2',
  '/english-course/speak/lesson/daily-routine-3',
  '/english-course/speak/guidebook/daily-routine',
  // Speak Batch 3 (3 Dec 2026): Units 6–8 — Simple Present;
  // Simple Past; Asking Questions.
  '/english-course/speak/unit/simple-present',
  '/english-course/speak/lesson/simple-present-1',
  '/english-course/speak/lesson/simple-present-2',
  '/english-course/speak/lesson/simple-present-3',
  '/english-course/speak/guidebook/simple-present',
  '/english-course/speak/unit/simple-past',
  '/english-course/speak/lesson/simple-past-1',
  '/english-course/speak/lesson/simple-past-2',
  '/english-course/speak/lesson/simple-past-3',
  '/english-course/speak/guidebook/simple-past',
  '/english-course/speak/unit/asking-questions',
  '/english-course/speak/lesson/asking-questions-1',
  '/english-course/speak/lesson/asking-questions-2',
  '/english-course/speak/lesson/asking-questions-3',
  '/english-course/speak/guidebook/asking-questions',
  // Speak Batch 4 (3 Dec 2026): Units 9–11.
  '/english-course/speak/unit/shopping-market',
  '/english-course/speak/lesson/shopping-market-1',
  '/english-course/speak/lesson/shopping-market-2',
  '/english-course/speak/lesson/shopping-market-3',
  '/english-course/speak/guidebook/shopping-market',
  '/english-course/speak/unit/directions-places',
  '/english-course/speak/lesson/directions-places-1',
  '/english-course/speak/lesson/directions-places-2',
  '/english-course/speak/lesson/directions-places-3',
  '/english-course/speak/guidebook/directions-places',
  '/english-course/speak/unit/picture-description-basics',
  '/english-course/speak/lesson/picture-description-basics-1',
  '/english-course/speak/lesson/picture-description-basics-2',
  '/english-course/speak/lesson/picture-description-basics-3',
  '/english-course/speak/guidebook/picture-description-basics',
  '/english-course/speak/unit/plans-and-future',
  '/english-course/speak/lesson/plans-and-future-1',
  '/english-course/speak/lesson/plans-and-future-2',
  '/english-course/speak/lesson/plans-and-future-3',
  '/english-course/speak/guidebook/plans-and-future',
  '/english-course/speak/unit/polite-requests-opinions',
  '/english-course/speak/lesson/polite-requests-opinions-1',
  '/english-course/speak/lesson/polite-requests-opinions-2',
  '/english-course/speak/lesson/polite-requests-opinions-3',
  '/english-course/speak/guidebook/polite-requests-opinions',
  '/english-course/speak/unit/small-talk-conversations',
  '/english-course/speak/lesson/small-talk-conversations-1',
  '/english-course/speak/lesson/small-talk-conversations-2',
  '/english-course/speak/lesson/small-talk-conversations-3',
  '/english-course/speak/guidebook/small-talk-conversations',
  // Speak Batch 6 (3 Dec 2026): Units 16–25 — Present Continuous;
  // Making Comparisons; Ordering Food; Talking About Travel;
  // Talking About Weather; Everyday Problems; Articles;
  // Prepositions; Past Experiences; Short Story.
  '/english-course/speak/unit/present-continuous',
  '/english-course/speak/lesson/present-continuous-1',
  '/english-course/speak/lesson/present-continuous-2',
  '/english-course/speak/lesson/present-continuous-3',
  '/english-course/speak/guidebook/present-continuous',
  '/english-course/speak/unit/making-comparisons',
  '/english-course/speak/lesson/making-comparisons-1',
  '/english-course/speak/lesson/making-comparisons-2',
  '/english-course/speak/lesson/making-comparisons-3',
  '/english-course/speak/guidebook/making-comparisons',
  '/english-course/speak/unit/ordering-food',
  '/english-course/speak/lesson/ordering-food-1',
  '/english-course/speak/lesson/ordering-food-2',
  '/english-course/speak/lesson/ordering-food-3',
  '/english-course/speak/guidebook/ordering-food',
  '/english-course/speak/unit/talking-about-travel',
  '/english-course/speak/lesson/talking-about-travel-1',
  '/english-course/speak/lesson/talking-about-travel-2',
  '/english-course/speak/lesson/talking-about-travel-3',
  '/english-course/speak/guidebook/talking-about-travel',
  '/english-course/speak/unit/talking-about-weather',
  '/english-course/speak/lesson/talking-about-weather-1',
  '/english-course/speak/lesson/talking-about-weather-2',
  '/english-course/speak/lesson/talking-about-weather-3',
  '/english-course/speak/guidebook/talking-about-weather',
  '/english-course/speak/unit/everyday-problems',
  '/english-course/speak/lesson/everyday-problems-1',
  '/english-course/speak/lesson/everyday-problems-2',
  '/english-course/speak/lesson/everyday-problems-3',
  '/english-course/speak/guidebook/everyday-problems',
  '/english-course/speak/unit/articles',
  '/english-course/speak/lesson/articles-1',
  '/english-course/speak/lesson/articles-2',
  '/english-course/speak/lesson/articles-3',
  '/english-course/speak/guidebook/articles',
  '/english-course/speak/unit/prepositions',
  '/english-course/speak/lesson/prepositions-1',
  '/english-course/speak/lesson/prepositions-2',
  '/english-course/speak/lesson/prepositions-3',
  '/english-course/speak/guidebook/prepositions',
  '/english-course/speak/unit/past-experiences',
  '/english-course/speak/lesson/past-experiences-1',
  '/english-course/speak/lesson/past-experiences-2',
  '/english-course/speak/lesson/past-experiences-3',
  '/english-course/speak/guidebook/past-experiences',
  '/english-course/speak/unit/short-story',
  '/english-course/speak/lesson/short-story-1',
  '/english-course/speak/lesson/short-story-2',
  '/english-course/speak/lesson/short-story-3',
  '/english-course/speak/guidebook/short-story',
  '/english-course/speak/review',
  '/english-course/speak/placement',
  '/english-course/speak/daily',
  '/english-course/speak/roleplay',
  // Spoken certificate (2 Dec 2026): final exam + certificate page.
  '/english-course/speak/exam/greetings',
  '/english-course/speak/exam/introducing-yourself',
  // Speak Batch 2 (2 Dec 2026): Units 3–5 final exams.
  '/english-course/speak/exam/numbers-time-days',
  '/english-course/speak/exam/my-family-my-home',
  '/english-course/speak/exam/daily-routine',
  // Speak Batch 3 (3 Dec 2026): Units 6–8 final exams.
  '/english-course/speak/exam/simple-present',
  '/english-course/speak/exam/simple-past',
  '/english-course/speak/exam/asking-questions',
  // Speak Batch 4 (3 Dec 2026): Units 9–11 final exams.
  '/english-course/speak/exam/shopping-market',
  '/english-course/speak/exam/directions-places',
  '/english-course/speak/exam/picture-description-basics',
  // Speak Batch 5 (3 Dec 2026): Units 12–14 final exams.
  '/english-course/speak/exam/plans-and-future',
  '/english-course/speak/exam/polite-requests-opinions',
  '/english-course/speak/exam/small-talk-conversations',
  // Speak Batch 6 (3 Dec 2026): Units 1 + 16–25 final exams.
  '/english-course/speak/exam/alphabet-sounds',
  '/english-course/speak/exam/present-continuous',
  '/english-course/speak/exam/making-comparisons',
  '/english-course/speak/exam/ordering-food',
  '/english-course/speak/exam/talking-about-travel',
  '/english-course/speak/exam/talking-about-weather',
  '/english-course/speak/exam/everyday-problems',
  '/english-course/speak/exam/articles',
  '/english-course/speak/exam/prepositions',
  '/english-course/speak/exam/past-experiences',
  '/english-course/speak/exam/short-story',
  '/english-course/speak/certificate',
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
  // Verified Answers Hub (Day 4 + Batch 01, 1 Dec 2026): hub + 209
  // answers. Each answer carries its official source link +
  // verification date (src/lib/verifiedAnswers.ts) — the list here
  // must match that file.
  '/answers',
  '/answers/bcs-preliminary-pattern',
  '/answers/bank-job-exam-pattern',
  '/answers/primary-teacher-exam-pattern',
  '/answers/ntrca-preliminary-pattern',
  '/answers/du-ka-unit-pattern',
  '/answers/medical-admission-pattern',
  '/answers/nursing-admission-pattern',
  '/answers/govt-job-age-limit',
  '/answers/ssc-gpa-calculation',
  '/answers/hsc-gpa-calculation',
  '/answers/ip-address',
  '/answers/take-screenshot-windows',
  '/answers/take-screenshot-mac',
  '/answers/delete-instagram-account',
  '/answers/recover-gmail-account-forgot-password',
  '/answers/free-up-storage-space-phone',
  '/answers/phone-battery-draining-so-fast',
  '/answers/fix-wi-fi-connected-but-has-no-internet',
  '/answers/transfer-photos-phone-computer',
  '/answers/update-phone-s-software',
  '/answers/check-sims-registered-nid-bangladesh',
  '/answers/phone-lost-stolen-bangladesh',
  '/answers/check-bkash-balance-mini-statement',
  '/answers/set-up-new-wi-fi-router-home',
  '/answers/speed-up-slow-computer',
  '/answers/remove-virus-phone-computer',
  '/answers/back-up-photos-contacts',
  '/answers/connect-phone-screen-tv-cast-mirror',
  '/answers/change-phone-s-language-bangla',
  '/answers/ai',
  '/answers/chatgpt',
  '/answers/use-chatgpt',
  '/answers/write-good-prompt-chatgpt',
  '/answers/use-chatgpt-write-cv-cover-letter',
  '/answers/use-ai-summarise-text-article',
  '/answers/difference-between-chatgpt-gemini',
  '/answers/use-google-gemini-google-docs-sheets',
  '/answers/chatgpt-free-free-plan-include',
  '/answers/use-ai-generated-content-commercially',
  '/answers/apply-chevening-scholarship-bangladesh',
  '/answers/requirements-commonwealth-scholarship',
  '/answers/prepare-japanese-mext-scholarship',
  '/answers/stipendium-hungaricum-scholarship-apply',
  '/answers/daad-scholarship-germany',
  '/answers/bank-statement-need-show-uk-student-visa',
  '/answers/sudden-large-deposit-bank-statement-cause-visa-refusal',
  '/answers/uncle-aunt-sponsor-study-abroad-instead-parents',
  '/answers/bangladeshi-banks-give-education-loans-studying-abroad',
  '/answers/australian-student-visa-refusal-rate-bangladeshi-students',
  '/answers/write-genuine-student-requirement-australia',
  '/answers/difference-full-scholarship-partial-scholarship',
  '/answers/combine-two-scholarships',
  '/answers/apply-dutch-bangla-bank-scholarship',
  '/answers/apply-pm-education-assistance-trust-scholarship',
  '/answers/documents-needed-student-visa',
  '/answers/check-ssc-hsc-result-online-bangladesh',
  '/answers/when-gst-admission-circular-out',
  '/answers/ielts-band-needed-uk-university',
  '/answers/write-statement-of-purpose-scholarship',
  '/answers/answer-tell-me-about-yourself-interview',
  '/answers/interview-strengths',
  '/answers/interview-weaknesses',
  '/answers/why-should-we-hire-you',
  '/answers/salary-requirements-interview',
  '/answers/where-see-yourself-5-years',
  '/answers/write-cv-first-job',
  '/answers/how-to-write-cover-letter',
  '/answers/how-to-make-money-online',
  '/answers/start-freelancing-fiverr-bangladesh',
  '/answers/explain-employment-gap',
  '/answers/questions-to-ask-interviewer',
  '/answers/negotiate-salary',
  '/answers/resign-from-job-properly',
  '/answers/difference-cv-resume',
  '/answers/find-job-bangladesh-fresher',
  '/answers/prepare-government-job-exam-bangladesh',
  '/answers/handle-difficult-situation-work',
  '/answers/why-leave-current-company',
  '/answers/what-to-wear-job-interview',
  '/answers/apply-bangladeshi-e-passport-online',
  '/answers/documents-needed-bangladeshi-passport',
  '/answers/e-passport-cost-bangladesh',
  '/answers/passport-with-only-birth-certificate',
  '/answers/check-passport-application-status',
  '/answers/renew-bangladeshi-passport',
  '/answers/correct-mistake-nid',
  '/answers/get-birth-certificate-online-bangladesh',
  '/answers/verify-birth-certificate-online',
  '/answers/nvr-seal',
  '/answers/apply-visa-visit-bangladesh',
  '/answers/how-long-e-passport-takes',
  '/answers/get-police-clearance-certificate-bangladesh',
  '/answers/what-is-tin-certificate',
  '/answers/get-trade-licence-online-bangladesh',
  '/answers/apply-driving-licence-bangladesh',
  '/answers/lost-passport-abroad',
  '/answers/apply-uk-student-visa-bangladesh',
  '/answers/apostille-document-bangladesh',
  '/answers/difference-e-passport-mrp',
  '/answers/file-income-tax-return-online-bangladesh',
  '/answers/get-e-tin-certificate-online',
  '/answers/tax-free-income-limit-bangladesh',
  '/answers/pay-land-development-tax-online',
  '/answers/check-land-record-khatian-online',
  '/answers/apply-land-mutation-online',
  '/answers/register-mygov-bangladesh',
  '/answers/pay-government-fees-bkash',
  '/answers/open-nagad-account',
  '/answers/open-bkash-account',
  '/answers/recharge-prepaid-electricity-meter-online',
  '/answers/check-electricity-bill-online-bangladesh',
  '/answers/get-bin-vat-registration-online',
  '/answers/find-government-job-circulars-bangladesh',
  '/answers/check-nid-status-online',
  '/answers/get-duplicate-nid-lost',
  '/answers/book-bangladesh-railway-ticket-online',
  '/answers/last-date-income-tax-return-without-penalty',
  '/answers/send-money-bangladesh-from-abroad',
  '/answers/open-bo-account-bangladesh-online',
  '/answers/tie-a-tie',
  '/answers/boil-an-egg',
  '/answers/lose-weight-fast',
  '/answers/make-pancakes',
  '/answers/make-french-toast',
  '/answers/remove-stains-clothes',
  '/answers/unclog-drain-without-plumber',
  '/answers/clean-washing-machine-musty-smell',
  '/answers/pack-week-long-trip-carry-on',
  '/answers/get-rid-of-fruit-flies-fast',
  '/answers/remove-mould-bathroom',
  '/answers/remove-limescale-showerhead',
  '/answers/open-stuck-jar',
  '/answers/peel-boiled-egg-easily',
  '/answers/store-eggs-last-longer',
  '/answers/check-if-egg-fresh',
  '/answers/make-family-budget',
  '/answers/sleep-better',
  '/answers/stop-nosebleed',
  '/answers/save-money-everyday-expenses',
  '/answers/why-is-sky-blue',
  '/answers/what-causes-rain',
  '/answers/how-are-rainbows-formed',
  '/answers/what-causes-thunder-lightning',
  '/answers/why-is-sea-salty',
  '/answers/why-does-moon-change-shape',
  '/answers/why-do-we-dream',
  '/answers/why-does-ice-float-water',
  '/answers/why-is-ocean-blue',
  '/answers/what-causes-day-night',
  '/answers/what-causes-seasons',
  '/answers/why-is-there-leap-year',
  '/answers/how-is-honey-made',
  '/answers/how-is-glass-made',
  '/answers/how-is-pearl-formed',
  '/answers/how-is-star-born',
  '/answers/why-do-we-yawn',
  '/answers/why-do-cats-purr',
  '/answers/how-many-weeks-in-year',
  '/answers/factorial-of-100',
  '/answers/spot-phishing-email',
  '/answers/clicked-phishing-link',
  '/answers/create-strong-password',
  '/answers/what-is-two-factor-authentication',
  '/answers/how-to-know-website-safe',
  '/answers/recover-hacked-facebook-account',
  '/answers/recover-hacked-gmail-account',
  '/answers/spot-fake-job-offer-freelancing-scam',
  '/answers/stop-spam-calls-messages',
  '/answers/what-is-otp-fraud',
  '/answers/safe-use-public-wi-fi-banking',
  '/answers/check-password-has-leaked',
  '/answers/report-cybercrime-bangladesh',
  '/answers/ransomware-protect-myself',
  '/answers/protect-children-online',
  '/answers/spot-fake-bkash-nagad-agent-scam',
  '/answers/money-stolen-bkash-nagad',
  '/answers/turn-login-alerts-facebook-google',
  '/answers/vpn-should-i-use-one',
  '/answers/delete-personal-data-website-app',
  '/answers/write-job-application-bangla',
  '/answers/calculate-percentage',
  '/answers/change-car-tyre',
  '/answers/convert-pdf-word',
  '/answers/plan-trip-budget',
  '/answers/learn-spoken-english-home',
  '/answers/write-leave-application-school-office',
  '/answers/check-time-another-country',
  '/answers/calculate-number-days-between-two-dates',
  '/answers/convert-units-kg-pounds-km-miles',
  '/answers/make-study-timetable',
  '/answers/start-small-business-bangladesh',
  '/answers/open-bank-account-bangladesh',
  '/answers/receive-remittance-bangladesh',
  '/answers/check-weather',
  '/answers/find-qibla-direction',
  '/answers/convert-bangla-date-english-date',
  '/answers/write-cover-letter-scholarship-application',
  '/answers/improve-handwriting',
  '/answers/send-money-abroad-bangladesh',
  '/answers/check-whether-ai-answer-correct',
  '/answers/use-ai-learn-english',
  '/answers/make-videos-ai',
  '/answers/write-excel-formulas-ai',
  '/answers/write-professional-email-ai',
  '/answers/translate-ai',
  '/answers/protect-personal-data-using-ai',
  '/answers/claude-different-chatgpt',
  '/answers/use-ai-studying-exam-preparation',
  '/answers/perplexity-use-research',
  // Eduvelto News (2 Dec 2026, +7 stories 11 Dec 2026): hub +
  // 23 stories. Each story
  // carries its source link + verification date (src/lib/news.ts)
  // — the list here must match that file.
  '/news',
  '/news/hsc-supplementary-exams-begin-2026',
  '/news/hsc-reassessment-results-2026',
  '/news/medical-admission-test-18-december-2026',
  '/news/buet-admission-circular-2026-27',
  '/news/dhaka-university-admission-tests-december-2026',
  '/news/government-school-admission-2027',
  '/news/stipend-programme-nearly-one-crore-students',
  '/news/pisa-2025-east-asia-leads-global-scores-fall',
  '/news/medical-admission-no-deadline-extension',
  '/news/university-applications-open-december-2026',
  '/news/hsc-girls-lead-pass-rate-trail-gpa5',
  '/news/ntrca-ninth-teacher-recruitment-exam-december',
  '/news/junior-scholarship-exams-8-december-2026',
  '/news/non-government-school-admissions-december-2026',
  '/news/commonwealth-shared-scholarships-deadline-8-december',
  '/news/ssc-2027-routine-14-march',
  '/news/du-science-unit-test-12-december-2026',
  '/news/gst-cluster-application-dates-changed-2026',
  '/news/ntrca-teacher-circular-target-31-december-2026',
  '/news/primary-teacher-vacancies-promotions-2026',
  '/news/biam-foundation-teacher-recruitment-2026',
  '/news/bangladesh-police-si-recruitment-2026',
  '/news/acc-constable-office-support-recruitment-2026',
  '/news/brri-scientific-officer-recruitment-2026',
  '/news/brri-recruitment-circular-02-2026',
  '/news/sadharan-bima-corporation-recruitment-2026',
  '/news/lged-recruitment-263-posts-2026',
  '/news/land-ministry-surveyor-recruitment-2026',
  '/news/pmo-directorate-recruitment-746-posts-2026',
  '/news/bangladesh-bank-assistant-director-recruitment-2026',
  '/news/bwdb-recruitment-879-posts-2026',
  '/news/bbs-recruitment-196-posts-2026',
  '/news/acc-recruitment-159-posts-2026',
  '/news/bepza-recruitment-332-posts-2026',
  '/news/postal-central-circle-recruitment-490-posts-2026',
  '/news/chattogram-port-recruitment-closed-2026',
  '/news/current-government-circulars-december-2026',
  '/news/epfl-excellence-fellowship-deadline-15-december-2026',
  '/news/ens-paris-international-selection-deadline-15-december-2026',
  '/news/national-taiwan-university-admissions-september-2027',
  '/news/erasmus-mundus-joint-masters-applications-2027',
  '/news/eiffel-excellence-scholarship-france-2027',
  '/news/swedish-institute-scholarships-2027-bangladesh',
  '/news/gates-cambridge-scholarship-january-2027',
  '/news/kaist-fall-2027-graduate-admission-scholarship',
  '/news/medical-admit-card-download-14-december-2026',
  '/news/du-iba-bba-first-phase-result-communication-assessment-2026',
  '/news/stipendium-hungaricum-scholarship-2027-bangladesh',
  '/news/queen-elizabeth-commonwealth-scholarships-2027',
  '/news/american-university-emerging-global-leader-scholarship-2027',
  '/news/mopga-fellowship-france-deadline-15-december-2026',
  '/news/university-of-sydney-rtp-scholarships-deadline-18-december-2026',
  '/news/kth-scholarship-sweden-2027',
  '/news/ku-leuven-inspiring-outstanding-scholarship-2027',
  '/news/unsw-international-scholarships-term-2-2027',
  '/news/bitac-recruitment-69-posts-2026',
  '/news/dc-office-shariatpur-recruitment-26-posts-2026',
  '/news/bangladesh-admission-deadlines-15-december-2026',
  '/news/queens-university-belfast-qs-ranking-174-2026',
  '/news/macquarie-medibank-scholarship-deadline-18-december-2026',
  '/news/astar-graduate-scholarship-singapore-2027',
  '/news/chinese-government-scholarship-2027-bangladesh',
  '/news/global-ugrad-exchange-2027-bangladesh',
  '/news/biwta-recruitment-138-posts-2026',
  '/news/50th-bcs-final-result-2026',
  '/news/medical-du-admission-tests-17-19-december-2026',
  '/news/tampere-university-masters-applications-2027',
  '/news/finland-joint-application-january-2027',
  '/news/ucas-equal-consideration-deadline-13-january-2027',
  '/news/turkiye-scholarships-2027-window',
  '/news/joint-japan-world-bank-scholarship-2027',
  '/news/manchester-presidents-doctoral-scholar-deadline-18-december-2026',
  '/news/sfu-entrance-scholarships-deadline-20-december-2026',
  '/news/jahangirnagar-admission-deadline-extended-18-december-2026',
  '/news/comilla-university-admission-2026-27',
  '/news/civil-surgeon-jashore-recruitment-199-posts-2026',
  '/news/government-circulars-mid-december-2026-roundup',
  '/news/sciences-po-emile-boutmy-scholarship-2027',
  '/news/university-of-amsterdam-llams-scholarship-2027',
  '/news/uppsala-university-global-scholarship-2027',
  '/news/university-of-gothenburg-axel-adler-scholarship-2027',
  '/news/chittagong-university-admission-2026-27',
  '/news/bangladesh-education-holiday-list-academic-calendar-2027',
  '/news/ideal-school-motijheel-admission-result-2027-classes-4-5-6',
  '/news/diploma-engineering-3rd-4th-semester-final-list-2026',
  '/news/50th-bcs-non-cadre-result-2026',
  '/news/bangladesh-free-textbook-distribution-festival-2027',
  '/news/erasmus-mundus-floodrisk-scholarship-2027',
  '/news/erasmus-mundus-groundwatch-scholarship-2027',
  '/news/erasmus-mundus-each-analytical-chemistry-2027',
  '/news/forest-department-recruitment-345-posts-2026',
  '/news/government-textile-engineering-colleges-admission-2026-27',
  '/news/dls-recruitment-221-posts-deadline-23-december-2026',
  '/news/chittagong-university-ward-quota-permanently-cancelled-2026',
  '/news/nu-degree-pass-first-release-slip-2025-26',
  '/news/waseda-gsaps-mext-scholarship-september-2027',
  '/news/iit-delhi-queensland-joint-phd-july-2027',
  '/news/waseda-ips-mext-scholarship-deadline-24-december-2026',
  '/news/ntu-nanyang-presidents-graduate-scholarship-2027',
  '/news/mist-admission-applications-2026-27',
  '/news/islamic-foundation-project-recruitment-53-posts-2026',
  '/news/mpo-teachers-ninth-pay-scale-finance-approval-2026',
  '/news/national-vitamin-a-plus-campaign-29-december-2026',
  '/news/cuet-admission-test-23-january-2027',
  '/news/nu-masters-professional-merit-list-22-december-2026',
  '/news/hstu-admission-applications-open-23-december-2026',
  '/news/kaust-fall-2027-application-deadline-3-january',
  '/news/qut-new-colombo-plan-scholarships-2027-record-400',
  '/news/marshall-scholarships-2027-cohort-56-announced',
  '/news/bpsc-non-cadre-circulars-97-156-2026',
  '/news/university-admission-test-dates-2026-27',
  '/news/mora-recruitment-10-posts-2026',
  '/news/mbbs-bds-result-within-two-days-2026',
  '/news/ciid-recruitment-108-posts-2026',
  '/news/nl-scholarship-netherlands-2027',
  '/news/aalto-university-excellence-scholarship-2027',
  '/news/university-of-helsinki-masters-scholarship-2027',
  '/news/bristol-think-big-scholarship-2027',
  '/news/sust-admission-2026-27',
  '/news/minnesota-global-excellence-scholarship-2027',
  '/news/paris-cite-smarts-up-scholarship-2027',
  '/news/ubc-international-entrance-scholarships-2027',
  '/news/unesco-education-internship-pool-2026',
  '/news/bangladesh-bank-assistant-director-research-2026',
  '/news/bank-cyber-threat-online-services-limited-december-2026',
  '/news/unesco-273-million-out-of-school-2024',
  '/news/mbbs-first-taskia-nusrat-ishra-2026',
  '/news/police-clearance-certificate-fee-1725-vat-december-2026',
  '/news/imperial-presidents-phd-scholarships-2027',
  '/news/oxford-clarendon-scholarships-2027-entry',
  '/news/sweden-university-admissions-autumn-2027',
  '/news/leicester-great-scholarship-bangladesh-2027',
  '/news/mbbs-bds-admission-schedule-rescrutiny-2026-27',
  '/news/anso-cas-twas-unesco-phd-scholarship-2027',
  // Eduvelto Sports (2 Dec 2026): live-score hub only. Match pages
  // are dynamic (TheSportsDB event ids) — not prerendered, the SPA
  // renders them client-side; the Pages Function matcher knows them.
  '/sports',
  // Bangladesh Services hub ("সেবা", 3 Dec 2026): hub + 18 guides.
  // Each guide carries its official links + verification date
  // (src/lib/services.ts) — the list here must match that file.
  '/services',
  '/services/khatian-namjari',
  '/services/nid-correction',
  '/services/e-passport-guide',
  '/services/government-school-admission-2027',
  '/tools/math-calculators',
  // Tool category hubs (17 Dec 2026): one landing page per category;
  // must match TOOL_CATEGORY_HUB_SLUGS in src/lib/toolCategoryHubSlugs.ts
  // (asserted in toolCategoryHubs.test.ts).
  '/tools/pdf-tools',
  '/tools/image-tools',
  '/tools/finance-calculators',
  '/tools/health-calculators',
  '/tools/education-tools',
  '/tools/job-tools',
  '/tools/teacher-tools',
  '/tools/text-tools',
  '/tools/developer-tools',
  '/tools/data-conversion-tools',
  '/tools/design-tools',
  '/tools/business-tools',
  '/tools/privacy-security-tools',
  '/tools/social-media-tools',
  '/tools/daily-life-tools',
  '/tools/video-audio-tools',
  '/services/birth-registration',
  '/services/train-ticket',
  '/services/driving-licence-guide',
  '/services/land-tax-guide',
  '/services/police-clearance',
  '/services/trade-licence',
  '/services/mygov-guide',
  '/services/germany-student-visa',
  '/services/flight-ticket',
  '/services/online-shopping',
  '/services/utility-bills',
  '/services/doctor-hospital',
  '/services/bhata-allowance',
  '/services/visa-check',
  '/services/mouza-map-deed',
  // Eduvelto Games (2 Dec 2026): hub + Wordle + Life Sim
  // (visual idle tycoon) + 2048 + Sudoku + Reaction + Math Duel +
  // Perfect Circle (AI variance scoring) + Infinite Alchemy +
  // Human Benchmark + Spend $100 Billion.
  // All are static pages; the Pages Function matcher knows them.
  // The duplicate old /games/circle was removed 7 Dec 2026
  // (coordinator #8) — it 301s to /games/perfect-circle.
  '/games',
  '/games/wordle',
  '/games/amar-jibon',
  '/games/amar-jibon-3d',
  '/games/2048',
  '/games/sudoku',
  '/games/reaction',
  '/games/math-duel',
  '/games/perfect-circle',
  '/games/infinite-alchemy',
  '/games/human-benchmark',
  '/games/spend-billionaire-money',
  '/games/suika',
  '/games/password-game',
  '/games/higher-or-lower',
  '/games/map-pin',
  '/games/runner',
  '/games/color-blind',
  '/games/drive-3d',
  '/games/number-memory',
  '/games/word-scramble',
];

// ---------------------------------------------------------------------------
// PHASED 8-LANGUAGE RENDERING (owner order 28 Nov 2026).
// Only these bare paths render in all 8 PHASED_LANGS: the homepage,
// the tools hub, /free-quiz, and /about, /support, /contact — the
// last three ONLY if they exist in PRERENDER_STATIC_PATHS (checked
// below; all three do) — plus the top-20 tool pages. '/tools' is not
// in PRERENDER_STATIC_PATHS (it comes from getToolPaths), so it is
// special-cased in the filter. Everything else stays bn/en.
// ---------------------------------------------------------------------------
export const TOP_20_TOOL_SLUGS = [
  'pdf-merger',
  'pdf-splitter',
  'pdf-compressor',
  'pdf-to-jpg',
  'pdf-to-word',
  'pdf-page-reorder',
  'pdf-watermark',
  'image-to-pdf',
  'text-to-pdf',
  'image-resizer',
  'image-cropper',
  'jpg-to-png',
  'png-to-jpg',
  'webp-converter',
  'heic-to-jpg',
  'image-compressor',
  'bmi-calculator',
  'qr-code-generator',
  'word-counter',
  'age-calculator',
];

const PHASED_CORE_PATHS = ['/', '/tools', '/free-quiz', '/about', '/support', '/contact'];

export const PHASED_BARE_PATHS = [
  ...PHASED_CORE_PATHS.filter(
    (p) => p === '/tools' || PRERENDER_STATIC_PATHS.includes(p),
  ),
  ...TOP_20_TOOL_SLUGS.map((slug) => `/tools/${slug}`),
];

/** Whether a bare path renders in all 8 phased languages. */
export function isPhasedPath(barePath) {
  return PHASED_BARE_PATHS.includes(barePath);
}

/** Extra prerender languages for individual paths (5 Dec 2026,
 *  locale-noindex build): /privacy-policy renders in Spanish too —
 *  it has a real Spanish translation (PrivacyPage). Nothing else
 *  gains a language here: a path renders in a language only when
 *  its body is genuinely written in it. */
export const EXTRA_LANGS_FOR_PATH = {
  // Empty since 22 Dec 2026 (owner order: Bangla + English only).
  // The old es/ar/pt extras are removed; those URLs 301 to /en in
  // functions/[[path]].js, so no phased page is prerendered.
};

/** Languages a bare path renders in: all 8 when phased, else bn/en,
 *  plus any per-path extras above. */
export function langsForPath(barePath) {
  const base = isPhasedPath(barePath) ? PHASED_LANGS : LANGS;
  const extra = EXTRA_LANGS_FOR_PATH[barePath] ?? [];
  return [...new Set([...base, ...extra])];
}

/** Languages a bare path is INDEXABLE in (5 Dec 2026,
 *  locale-noindex build) — MUST match isIndexableLocale() in
 *  src/lib/seo.ts, which puts the matching robots noindex meta on
 *  the page itself; the sitemap must not advertise a noindexed
 *  alternate. A vitest test asserts the two agree
 *  (src/lib/__tests__/seo.test.ts). bn: every path. en: every path
 *  except the Bangla-only QPG pages. es: /privacy-policy and the
 *  /tools hub (owner order 15 Dec 2026).
 *  hi/ar/pt/fr/id: no path yet. */
const SITEMAP_BANGLA_ONLY_PATHS = new Set([
  '/custom-paper',
  '/pricing',
  '/question-paper-generator',
  '/question-maker',
  '/omr-evaluator',
]);
// Personal/noindex static pages leave the sitemap (12 Dec 2026):
// mirrors NOINDEX_STATIC personal entries in src/lib/seo.ts.
export const SITEMAP_EXCLUDE_PATHS = new Set([
  '/dictionary/my-vocabulary',
  '/dictionary/my-history',
  // Practice-drafts hubs (AdSense Low Value audit Part B blocker 1,
  // 19 Dec 2026): noindex, follow in src/lib/seo.ts — a noindexed
  // page must not be submitted. Group detail pages are excluded via
  // practiceGroupPathSet in the sitemap loop below. Pages stay live.
  '/jobs/practice-drafts',
  '/admissions/practice-drafts',
  // Noindex in seo.ts — prerendered for users since 22 Dec 2026,
  // never submitted. Circulars re-checked 23 Dec 2026: 3 published
  // docs exist, but the static HTML carries no listing (Firestore
  // loads client-side) and their officialUrl values are aggregator
  // domains, so the exclusion stays until both are fixed (see the
  // NOINDEX_STATIC note in src/lib/seo.ts).
  '/jobs/circulars',
  '/jobs/calendar',
  // Composite news noindexed 20 Dec 2026 (AdSense Low Value):
  // mirrors NOINDEX_COMPOSITE_NEWS_PATHS in src/lib/seo.ts.
  '/news/government-circulars-mid-december-2026-roundup',
  '/news/bangladesh-admission-deadlines-15-december-2026',
  // Thin/weak-source answers noindexed 21 Dec 2026 (lane 4):
  // mirrors NOINDEX_THIN_ANSWER_PATHS in src/lib/seo.ts.
  '/answers/answer-tell-me-about-yourself-interview',
  '/answers/apply-visa-visit-bangladesh',
  '/answers/store-eggs-last-longer',
  '/answers/bank-statement-need-show-uk-student-visa',
  '/answers/find-job-bangladesh-fresher',
  '/answers/open-bo-account-bangladesh-online',
  // + 35 from the lane D full-corpus audit (21 Dec 2026):
  // clearly thin + non-authoritative source; see
  // NOINDEX_THIN_ANSWER_PATHS in src/lib/seo.ts for criteria.
  '/answers/passport-with-only-birth-certificate',
  '/answers/check-passport-application-status',
  '/answers/find-government-job-circulars-bangladesh',
  '/answers/difference-cv-resume',
  '/answers/difference-between-chatgpt-gemini',
  '/answers/verify-birth-certificate-online',
  '/answers/calculate-percentage',
  '/answers/peel-boiled-egg-easily',
  '/answers/send-money-bangladesh-from-abroad',
  '/answers/clean-washing-machine-musty-smell',
  '/answers/where-see-yourself-5-years',
  '/answers/why-should-we-hire-you',
  '/answers/explain-employment-gap',
  '/answers/difference-full-scholarship-partial-scholarship',
  '/answers/unclog-drain-without-plumber',
  '/answers/remove-limescale-showerhead',
  '/answers/questions-to-ask-interviewer',
  '/answers/handle-difficult-situation-work',
  '/answers/remove-virus-phone-computer',
  '/answers/sudden-large-deposit-bank-statement-cause-visa-refusal',
  '/answers/open-nagad-account',
  '/answers/australian-student-visa-refusal-rate-bangladeshi-students',
  '/answers/lost-passport-abroad',
  '/answers/what-to-wear-job-interview',
  '/answers/open-stuck-jar',
  '/answers/why-leave-current-company',
  '/answers/get-rid-of-fruit-flies-fast',
  '/answers/apply-chevening-scholarship-bangladesh',
  '/answers/spot-fake-bkash-nagad-agent-scam',
  '/answers/stipendium-hungaricum-scholarship-apply',
  '/answers/documents-needed-bangladeshi-passport',
  '/answers/renew-bangladeshi-passport',
  '/answers/ielts-band-needed-uk-university',
  '/answers/how-to-make-money-online',
  '/answers/get-trade-licence-online-bangladesh',
]);
/** Risky tools (owner decision 20 Dec 2026, AdSense Step 1
 *  section M) — plain-JS mirror of src/lib/riskyTools.ts (parity
 *  asserted in src/lib/__tests__/riskyToolsNoindex.test.ts). The
 *  13 stay in the registry, noindex, follow + self-canonical, no
 *  hreflang, delinked from menu/home/footer/tools hub, and out
 *  of the sitemap. The last 3 are unpublished (see
 *  PRERENDER_EXCLUDED_TOOL_SLUGS below). */
export const RISKY_TOOL_SLUGS = [
  'daily-horoscope',
  'love-compatibility-calculator',
  'friendship-calculator',
  'numerology-calculator',
  'lucky-number-calculator',
  'destiny-number-calculator',
  'chinese-zodiac-calculator',
  'zodiac-sign-calculator',
  'zalgo-text-generator',
  'invisible-character-generator',
  'ai-text-humanizer',
  'medicine-dosage-calculator',
  'lab-test-result-checker',
  'blood-alcohol-calculator',
];
export const UNPUBLISHED_TOOL_SLUGS = [
  'medicine-dosage-calculator',
  'lab-test-result-checker',
  'blood-alcohol-calculator',
];
const RISKY_TOOL_SLUG_SET = new Set(RISKY_TOOL_SLUGS);
/** Measured <150-unique-word non-dictionary pages (mirror of
 *  UNDER_150_WORD_NOINDEX_PATHS in src/lib/riskyTools.ts). Step 1
 *  audit 20 Dec 2026: non-dictionary 0/61 sampled and local dist
 *  0/1,502 below 150 raw words, so this list is evidence-based
 *  EMPTY; known thin classes are excluded by the patterns below. */
export const UNDER_150_WORD_NOINDEX_PATHS = [];

/** Thin interactive clusters excluded from the sitemap 19 Dec 2026
 *  (AdSense Low Value final audit, Part B blockers 2/4): learn
 *  practice subject hubs, english-course lessons/placement/game
 *  detail, and book detail pages carry robots 'noindex, follow'
 *  (src/lib/seo.ts isNoindexThinClusterPath + bookSeoData) and a
 *  noindexed page must not be submitted. Pages stay live.
 *  Superseded in part 21 Dec 2026: speak unit/*, exam/*, daily,
 *  review, roleplay and shop joined the exclusion below — units/
 *  exams no longer stay in the sitemap; only the course hub,
 *  guidebooks (real static body) and the games hub do.
 *  /learn/practice[...] was retired 22 Dec 2026 (301 to
 *  admissions) — its pattern below is defence-in-depth only.
 *  Mirrors src/lib/seo.ts isNoindexThinClusterPath.
 *  + 20 Dec 2026: the 13 risky tools and any measured
 *  <150-word page join the exclusion (same robots signal). */
export function isSitemapExcludedThinPath(barePath) {
  const toolMatch = barePath.match(/^\/tools\/([^/]+)$/);
  return (
    /^\/learn\/practice\/[^/]+\/[^/]+$/.test(barePath) ||
    /^\/english-course\/speak\/(lesson\/[^/]+|unit\/[^/]+|exam\/[^/]+|placement|daily|review|roleplay|shop|games\/[^/]+)$/.test(barePath) ||
    /^\/books\/[^/]+$/.test(barePath) ||
    (toolMatch !== null && RISKY_TOOL_SLUG_SET.has(toolMatch[1])) ||
    UNDER_150_WORD_NOINDEX_PATHS.includes(barePath) ||
    // Explicit noindex paths (personal pages, practice-drafts,
    // composite news, thin/weak-source answers — lane D audit
    // 21 Dec 2026) are sitemap-excluded by the same rule.
    SITEMAP_EXCLUDE_PATHS.has(barePath)
  );
}
const SITEMAP_DICTIONARY_TAB_PATHS = new Set([
  '/dictionary/translator', '/dictionary/pronunciation',
  '/dictionary/explorer', '/dictionary/synonyms', '/dictionary/idioms',
  '/dictionary/academic-dictionary', '/dictionary/my-vocabulary',
  '/dictionary/my-history', '/dictionary/word-of-the-day',
  '/dictionary/voice-search', '/dictionary/specialized-dictionaries',
  '/dictionary/submit-word',
]);

export function indexableLangsForPath(barePath) {
  const langs = ['bn'];
  // Owner decision 19 Dec 2026: English dictionary ENTRIES are
  // noindex, follow — the sitemap must not advertise them as en
  // alternates (x-default then falls back to bn). Hub/tab pages
  // keep bn/en. Mirrors langsForBarePath in src/lib/langRouting.ts.
  const isDictionaryEntry =
    /^\/dictionary\/[^/]+$/.test(barePath) &&
    !SITEMAP_DICTIONARY_TAB_PATHS.has(barePath);
  const isLearnArticle = /^\/learn\/(?!practice$)[^/]+$/.test(barePath); // en body Bangla duplicate
  if (!SITEMAP_BANGLA_ONLY_PATHS.has(barePath) && !isDictionaryEntry && !isLearnArticle) langs.push('en');
  return langs;
}

/** Top-level segments whose bare hrefs get rewritten to /{lang}/...
 *  in prerendered HTML (public routes + legacy aliases). Asset
 *  paths (/manifest.webmanifest, /favicon.svg, /og-image.jpg, …)
 *  are NOT in this list and are never rewritten. */
export const LINK_REWRITE_SEGMENTS = [
  // 'class' removed 22 Dec 2026: a stray bare /class href must stay
  // bare so the Function 301s it to admissions, never /{lang}/class.
  'skills',
  'admissions',
  'jobs',
  'learn',
  'study',
  'opportunities',
  'library',
  'books',
  'lessons',
  'health',
  'life',
  'tools',
  'search',
  'about',
  'why-eduvelto',
  'founder',
  'contact',
  'privacy',
  'privacy-policy',
  'tools-app-privacy',
  'terms',
  'editorial-policy',
  'content-accuracy',
  'certificate-policy',
  'disclaimer',
  'install',
  'ai-teacher',
  'ai-assistant',
  'bcs',
  'bank',
  'primary',
  'ntrca',
  'admission',
  'guides',
  'support',
  'suggestions',
  // Phase 1 links fix (15 Dec 2026): segments missing here stayed bare
  // in prerendered HTML (54/196 homepage hrefs) and bounced to /bn.
  'question-maker', 'question-paper-generator', 'pricing', 'omr-evaluator',
  'custom-paper', 'dictionary', 'english-course', 'answers',
  'store', 'news', 'games', 'faq', 'accessibility', 'copyright-policy',
  'convert', 'services', 'sports', 'sheet-builder', 'smartboard',
  'contribute', 'my-orders', 'whatsapp', 'exam', 'progress', 'routine', 'holidays',
  'social', 'free-quiz', 'mock-exam', 'live-exam',
];

// ---------------------------------------------------------------------------
// Pure helpers (exported for tests).
// ---------------------------------------------------------------------------

/** Strip React renderToString's Suspense-fallback diagnostic
 *  template (data-msg/data-stck carrying build-machine stack paths,
 *  incl. dist-ssr chunk hashes that 404 as /assets/*). The client
 *  uses createRoot, so the markers are not needed for hydration;
 *  the visible fallback element after the template stays. */
export function stripSuspenseDiagnosticTemplates(html) {
  // Any React diagnostic template carrying data-stck (Suspense
  // fallback OR a render error such as "window is not defined",
  // 19 Dec 2026) leaks build-machine stack paths — strip them all;
  // the visible fallback element after the template stays.
  return html.replace(/<template data-msg="[^"]*" data-stck="[\s\S]*?<\/template>/g, '');
}

export function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Guide slugs from the PUBLIC_GUIDES source text. Correction (c):
 *  the regex reader returns m[1] — the slug string — never the
 *  whole match array. Used to verify PRERENDER_STATIC_PATHS covers
 *  every /learn/<slug> guide (warn on mismatch, never invent). */
export function getGuideSlugs(source) {
  const slugs = [];
  const re = /slug:\s*'([^']+)'/g;
  let m;
  while ((m = re.exec(source)) !== null) {
    slugs.push(m[1]);
  }
  return slugs;
}

/** Guide paths from the PUBLIC_GUIDES source text. Phase 2 (25 Nov
 *  2026): the 15 Study Guides live at /guides/<slug>, not
 *  /learn/<slug> — the coverage check must use each guide's own
 *  path, never assume /learn/. */
export function getGuidePaths(source) {
  const paths = [];
  const re = /path:\s*'([^']+)'/g;
  let m;
  while ((m = re.exec(source)) !== null) {
    paths.push(m[1]);
  }
  return paths;
}

/** Academic practice paths from the PUBLIC_ACADEMIC_* pool sources
 *  (Education Hub, 26 Nov 2026). Extracts the distinct
 *  (classId, subjectId, chapterId) triples in file order and builds
 *  the hub + subject + chapter paths. A future verified batch adds
 *  its paths here automatically — no prerender-list edit per batch.
 *  Never invents a path: only triples actually present in the pool. */
export function getAcademicPracticePaths(source) {
  const paths = ['/learn/practice'];
  const seen = new Set(paths);
  const re = /classId:\s*"([^"]+)",\s*subjectId:\s*"([^"]+)",\s*chapterId:\s*"([^"]+)"/g;
  let m;
  while ((m = re.exec(source)) !== null) {
    const [, classId, subjectId, chapterId] = m;
    const subjectPath = `/learn/practice/${classId}/${subjectId}`;
    const chapterPath = `${subjectPath}/${chapterId}`;
    if (!seen.has(subjectPath)) {
      seen.add(subjectPath);
      paths.push(subjectPath);
    }
    if (!seen.has(chapterPath)) {
      seen.add(chapterPath);
      paths.push(chapterPath);
    }
    // Class 10 shares the Class 9 pool (same combined class-9-10 draft
    // set — there is NO separate Class 10 set): every class-9 subject /
    // chapter path also exists under class-10.
    if (classId === 'class-9') {
      const subjectPath10 = `/learn/practice/class-10/${subjectId}`;
      const chapterPath10 = `${subjectPath10}/${chapterId}`;
      if (!seen.has(subjectPath10)) {
        seen.add(subjectPath10);
        paths.push(subjectPath10);
      }
      if (!seen.has(chapterPath10)) {
        seen.add(chapterPath10);
        paths.push(chapterPath10);
      }
    }
    // Class 12 shares the Class 11 pool (same combined class-11-12
    // draft set — there is NO separate Class 12 set): every class-11
    // subject / chapter path also exists under class-12.
    if (classId === 'class-11') {
      const subjectPath12 = `/learn/practice/class-12/${subjectId}`;
      const chapterPath12 = `${subjectPath12}/${chapterId}`;
      if (!seen.has(subjectPath12)) {
        seen.add(subjectPath12);
        paths.push(subjectPath12);
      }
      if (!seen.has(chapterPath12)) {
        seen.add(chapterPath12);
        paths.push(chapterPath12);
      }
    }
  }
  return paths;
}

/** Tools whose pages exist in toolsMeta.ts but must NOT be prerendered
 *  or sitemapped yet — they are built but not live. Remove a slug from
 *  this set at its deploy time (its page then prerenders + sitemaps
 *  automatically, like every other tool).
 *  - 'lab-test-result-checker': WAS excluded (27 Nov 2026) pending
 *    MBBS review — owner LIFTED the review gate 27 Nov 12:13
 *    ("doctor reviews ar dorkar nai") and ordered everything live,
 *    so the exclusion is removed at this deploy. Ranges were verified
 *    against ADA / Mayo / MedlinePlus / NHLBI / StatPearls and the 5
 *    disagreements are surfaced in-tool with doctor-to-confirm notes.
 *  - 20 Dec 2026 (owner decision, AdSense Step 1 section M): the
 *    3 unpublished health tools (medicine-dosage, lab-test-result,
 *    blood-alcohol) are excluded again until safe wording/sources
 *    exist — no prerendered HTML, no sitemap entry; the Function
 *    302s their URLs to /{lang}/tools/health-calculators. The
 *    other 10 risky tools still prerender (live, noindex, follow,
 *    self-canonical, no hreflang) but leave the sitemap via
 *    isSitemapExcludedThinPath. */
export const PRERENDER_EXCLUDED_TOOL_SLUGS = new Set(UNPUBLISHED_TOOL_SLUGS);

/** Tool paths from the toolsMeta.ts source text (100-tools project,
 *  26 Nov 2026). Extracts every `slug: '...'` in TOOLS_META in file
 *  order and builds the hub + one path per tool. The regex only
 *  matches `slug: '...'` — the interface's `slug: string` has no
 *  quotes and relatedSlugs entries carry no `slug:` prefix, so
 *  neither leaks in. A future tool adds its path automatically —
 *  no prerender-list edit per tool. Never invents a path: only
 *  slugs actually present in the source. Slugs in
 *  PRERENDER_EXCLUDED_TOOL_SLUGS are skipped (built but not live). */
export function getToolPaths(source) {
  const paths = ['/tools'];
  const seen = new Set(paths);
  const re = /slug:\s*'([^']+)'/g;
  let m;
  while ((m = re.exec(source)) !== null) {
    if (PRERENDER_EXCLUDED_TOOL_SLUGS.has(m[1])) continue;
    const toolPath = `/tools/${m[1]}`;
    if (!seen.has(toolPath)) {
      seen.add(toolPath);
      paths.push(toolPath);
    }
  }
  return paths;
}

/** Practice-group page paths (Question SEO Phase B, 4 Dec 2026):
 *  one `/jobs/practice-drafts/<slug>` per job group and one
 *  `/admissions/practice-drafts/<slug>` per admission group, parsed
 *  from the COMMITTED src/lib/practiceGroupSeo.ts source (the
 *  `slug: "...", bank: "..."` pair at the head of each generated
 *  table entry). Parse the TS source — do NOT read the uncommitted
 *  manifest; the sitemap-drift test derives the same set from the
 *  same committed file. A future group adds its pages automatically
 *  — no prerender-list edit per group. Never invents a path: only
 *  slugs actually present in the source. The hubs themselves live in
 *  PRERENDER_STATIC_PATHS; this returns the group pages only. */
export function getPracticeGroupPaths(source) {
  const paths = [];
  const seen = new Set();
  const re = /\{\s*slug:\s*"([^"]+)",\s*bank:\s*"(job|admission)"/g;
  let m;
  while ((m = re.exec(source)) !== null) {
    const groupPath = m[2] === 'job' ? `/jobs/practice-drafts/${m[1]}` : `/admissions/practice-drafts/${m[1]}`;
    if (!seen.has(groupPath)) {
      seen.add(groupPath);
      paths.push(groupPath);
    }
  }
  return paths;
}

/** Opportunity detail paths (23 Dec 2026): derived from the
 * COMMITTED seed source (src/lib/opportunitySeed.ts) + the two
 * guide sources that carry page-specific sections for detail
 * pages. Mirrors opportunityIndexability() in opportunitySeed.ts
 * exactly — the tests pin the two derivations together, so a
 * future listing or guide section joins automatically and an
 * expired listing leaves at the first build after its deadline.
 * Indexable = Published + verified + https source + open/rolling
 * at `nowMs` + guide-enriched (a bare detail page is ~180-235
 * main words, under the 300-word floor). Closed, unknown-deadline
 * (no single official date — never invent one) and thin listings
 * stay live on the hub but are neither prerendered nor sitemapped.
 * Returns { paths, excluded: [{ docId, reason }] } in seed order.
 * Never invents a path: only docIds actually present in the seed. */
export function getOpportunityDetailPaths(seedSource, guideSources, nowMs = Date.now()) {
  const guideIds = new Set();
  for (const [source, marker] of guideSources) {
    const start = source.indexOf(marker);
    const end = start === -1 ? -1 : source.indexOf('\n};', start);
    if (start === -1 || end === -1) throw new Error(`opportunity guides: could not find ${marker} block.`);
    for (const m of source.slice(start, end).matchAll(/^ {2}'?([a-z0-9-]+)'?: \{/gm)) guideIds.add(m[1]);
  }
  const paths = [];
  const excluded = [];
  // One chunk per seed row, split on the docId key (both the
  // expanded and the compact daily-update row shapes carry it).
  const rows = seedSource.split(/\n {2}\{\n {4}docId: '/).slice(1);
  for (const row of rows) {
    const docId = row.split("'", 1)[0];
    const deadline = row.match(/deadlineMillis: (null|Date\.UTC\(([^)]+)\))/);
    const precision = (row.match(/deadlinePrecision: '(\w+)'/) || [])[1];
    const isPlatform = /isPlatform: true/.test(row);
    const published = /reviewStatus: 'Published'/.test(row);
    const verified = /verifiedBy: (SEED_AUTHOR|'[^']+')/.test(row);
    const httpsSource = /sourceUrl:\s*\n?\s*'https:\/\//.test(row);
    let status = 'unknown';
    if (isPlatform) status = 'rolling';
    else if (deadline && deadline[2]) {
      const parts = deadline[2].split(',').map((n) => Number(n.trim()));
      let effective = Date.UTC(...parts);
      if (precision === 'date_only') {
        // End of the deadline day, Asia/Dhaka — mirrors
        // endOfDhakaDayMillis in src/lib/dhakaDate.ts.
        const key = new Intl.DateTimeFormat('en-CA', {
          timeZone: 'Asia/Dhaka', year: 'numeric', month: '2-digit', day: '2-digit',
        }).format(new Date(effective));
        effective = Date.parse(`${key}T23:59:59.999+06:00`);
      }
      status = nowMs > effective ? 'closed' : 'open';
    }
    const reason = !published
      ? 'unpublished'
      : !verified || !httpsSource
        ? 'unverified'
        : status === 'closed'
          ? 'closed'
          : status === 'unknown'
            ? 'unknown-deadline'
            : !guideIds.has(docId)
              ? 'thin'
              : null;
    if (reason === null) paths.push(`/opportunities/${docId}`);
    else excluded.push({ docId, reason });
  }
  return { paths, excluded };
}

/** Prerender cap for dictionary word pages (owner decision, 7 Dec 2026
 *  — top-rank push: cap raised from 5,000 to 6,795, i.e. ALL words):
 *  every word page in data-file order gets a SITEMAP entry. What gets
 *  prerendered HTML is narrower since coordinator #13 (7 Dec 2026):
 *  only COMPLETE words (not in the thin set — see getThinDictionarySlugs)
 *  are rendered, because prerendering all 6,795 words costs 13,590
 *  files and pushed dist to 21,387 files — over Cloudflare Pages'
 *  20,000-file free-plan limit — and the 3,398-word prerender slices
 *  OOM-killed the Cloudflare build (deployment 8519c301). Thin word
 *  pages stay live + sitemapped with robots noindex and render
 *  client-side (Functions matcher serves the shell for any
 *  /dictionary/<word>). Keep in sync with DICTIONARY_PRERENDER_LIMIT in
 *  src/lib/dictionary.ts — the sitemap-drift test asserts the two agree. */
export const DICTIONARY_PRERENDER_LIMIT = 6865;

/** Dictionary word-page paths (World Dictionary, 30 Nov 2026):
 *  one `/dictionary/<slug>` per entry in the word batch JSON
 *  (src/lib/dictionary/words-batch-01.json). The slug formula
 *  mirrors `dictionarySlug` in src/lib/dictionary.ts exactly
 *  (lowercase, spaces → hyphens, drop anything not a–z/0–9/hyphen,
 *  collapse hyphens) — a future batch adds its pages automatically,
 *  no prerender-list edit per word. Never invents a path: only
 *  words actually present in the data file. The hub + tab paths
 *  live in PRERENDER_STATIC_PATHS; this returns the word pages
 *  only, so the sitemap-drift tests derive the same set from the
 *  same JSON. Takes the PARSED JSON (array, or an object with a
 *  `words` array) — unlike the regex-based getters above, which
 *  take source text. */
export function getDictionaryWordPaths(wordsJson) {
  const words = Array.isArray(wordsJson) ? wordsJson : wordsJson.words;
  const seen = new Set();
  const paths = [];
  for (const entry of words) {
    const slug = String(entry.w ?? '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
    if (!slug || seen.has(slug)) continue;
    seen.add(slug);
    paths.push(`/dictionary/${slug}`);
  }
  return paths;
}

/** Thin dictionary slugs (coordinator #13, 7 Dec 2026): the URL slugs
 *  of the words in src/lib/dictionaryThinWords.ts (generated — never
 *  hand-edit; present <= 3 of 6 fields IPA / synonyms / CEFR / Bangla
 *  example / word family / collocations, complete definition v2). Takes the GENERATED TS SOURCE and parses only the
 *  `new Set([...])` block — the header comment carries quoted numbers
 *  (by-missing counts) that must NOT be read as words. The slug formula
 *  is identical to getDictionaryWordPaths above (the thin set stores
 *  lowercase words, e.g. "ice cream", while paths carry slugs, e.g.
 *  "ice-cream"), so a thin slug here matches exactly the slug a word
 *  page renders under. The client (isThinDictionaryWord in
 *  src/lib/seo.ts) reads the same set, so the two can never disagree
 *  about which words are thin. */
export function getThinDictionarySlugs(thinWordsSource) {
  const start = thinWordsSource.indexOf('new Set([');
  const end = start === -1 ? -1 : thinWordsSource.indexOf(']);', start);
  if (start === -1 || end === -1) throw new Error('dictionaryThinWords.ts: could not find the THIN_DICTIONARY_WORDS Set block.');
  const block = thinWordsSource.slice(start, end);
  const slugs = new Set();
  for (const m of block.matchAll(/"([^"]+)"/g)) {
    const slug = String(m[1])
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
    if (slug) slugs.add(slug);
  }
  return slugs;
}

/** Indexable-core dictionary slugs (owner cut, 19 Dec 2026): parse the
 *  INDEXABLE_DICTIONARY_WORDS Set block from the generated source.
 *  Only these word pages stay in the sitemap; every other word page
 *  stays live, self-canonical, robots noindex, follow (Function flag
 *  in dictionary-words.json + seo.ts mirror). */
export function getIndexableDictionarySlugs(thinWordsSource) {
  const marker = thinWordsSource.indexOf('INDEXABLE_DICTIONARY_WORDS');
  const start = marker === -1 ? -1 : thinWordsSource.indexOf('new Set([', marker);
  const end = start === -1 ? -1 : thinWordsSource.indexOf(']);', start);
  if (start === -1 || end === -1) throw new Error('dictionaryThinWords.ts: could not find the INDEXABLE_DICTIONARY_WORDS Set block.');
  const block = thinWordsSource.slice(start, end);
  const slugs = new Set();
  for (const m of block.matchAll(/"([^"]+)"/g)) {
    const slug = String(m[1])
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
    if (slug) slugs.add(slug);
  }
  return slugs;
}

/** Converter pair URLs (28 Nov 2026, owner safety rule 4;
 *  prerendered since Phase 3.1, 18 Dec 2026): one dynamic
 *  client-side route (/convert/:pair) renders every registry
 *  pair, and this function returns only the genuinely
 *  useful pairs for the sitemap: pairs starting from a commonly-used
 *  unit (SITEMAP_FROM_UNITS in lifeConverters.ts, 152 paths).
 *  Currency is deliberately NOT here: the site has no live
 *  exchange-rate source, so no currency pair page is ever derived.
 *  Never invents a path: only unit ids actually present in the
 *  source. The runtime list in src/lib/convertPairs.ts
 *  (SITEMAP_PAIRS) enumerates the same subset from the same registry
 *  — the test asserts the two agree exactly. */
export function getConvertPairPaths(source, { all = false } = {}) {
  // 21 Dec 2026 hybrid: sitemap = 74 enriched pairs in
  // src/lib/convertEnrichment.json (same source as convertPairs.ts);
  // the other 170 prerender noindex. `all` still returns 244.
  let keepSlugs = null;
  if (!all) {
    try {
      const enrichPath = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'lib', 'convertEnrichment.json');
      keepSlugs = new Set(JSON.parse(readFileSync(enrichPath, 'utf8')).map((e) => e.slug));
    } catch { keepSlugs = null; }
  }
  const paths = [];
  const seen = new Set();
  const collectIds = (block) => [...block.matchAll(/id:\s*'([^']+)'/g)].map((m) => m[1]);
  // Sitemap subset: pairs starting from a commonly-used unit
  // (SITEMAP_FROM_UNITS, one line per category in the source).
  const tierStart = source.indexOf('SITEMAP_FROM_UNITS');
  const tierEnd = tierStart === -1 ? -1 : source.indexOf('\n};', tierStart);
  const tierFrom = {};
  if (tierStart !== -1 && tierEnd !== -1) {
    const tierBlock = source.slice(tierStart, tierEnd);
    for (const m of tierBlock.matchAll(/^  (\w+): \[([^\]]*)\],?$/gm)) {
      tierFrom[m[1]] = [...m[2].matchAll(/'([^']+)'/g)].map((q) => q[1]);
    }
  }
  const addPairs = (category, ids) => {
    const fromUnits = tierFrom[category] ?? [];
    for (const from of ids) {
      if (!all && !keepSlugs && !fromUnits.includes(from)) continue;
      for (const to of ids) {
        if (from === to) continue;
        if (!all && keepSlugs && !keepSlugs.has(`${from}-to-${to}`)) continue;
        const pairPath = `/convert/${from}-to-${to}`;
        if (!seen.has(pairPath)) {
          seen.add(pairPath);
          paths.push(pairPath);
        }
      }
    }
  };
  // UNIT_CATEGORIES blocks, in file order (category = block key).
  const catsStart = source.indexOf('UNIT_CATEGORIES');
  const catsEnd = catsStart === -1 ? -1 : source.indexOf('\n};', catsStart);
  if (catsStart !== -1 && catsEnd !== -1) {
    const catsBlock = source.slice(catsStart, catsEnd);
    const blockRe = /^  (\w+): \[$/gm;
    let bm;
    while ((bm = blockRe.exec(catsBlock)) !== null) {
      const start = bm.index + bm[0].length;
      const end = catsBlock.indexOf('\n  ],', start);
      if (end === -1) continue;
      addPairs(bm[1], collectIds(catsBlock.slice(start, end)));
    }
  }
  // TEMPERATURE_UNITS array.
  const tempStart = source.indexOf('TEMPERATURE_UNITS');
  const tempEnd = tempStart === -1 ? -1 : source.indexOf('\n];', tempStart);
  if (tempStart !== -1 && tempEnd !== -1) {
    addPairs('temperature', collectIds(source.slice(tempStart, tempEnd)));
  }
  return paths;
}

/** ALL 244 registry pair paths (20 Dec 2026, accel-v7 lane2): every
 *  pair is PRERENDERED so no pair URL serves the /bn home shell;
 *  only the 74 sitemap-subset paths (getConvertPairPaths) join the
 *  sitemap — the other 92 carry robots 'noindex, follow' from
 *  src/lib/seo.ts isNoindexConvertPairPath and are excluded from
 *  the sitemap loop in main(). */
export function getAllConvertPairPaths(source) {
  return getConvertPairPaths(source, { all: true });
}

export function withLangPrefix(path, lang) {
  const bare = path.replace(/\/+$/, '') || '/';
  const stripped = bare.replace(/^\/(bn|en)(?=\/|$)/, '') || '/';
  return stripped === '/' ? `/${lang}` : `/${lang}${stripped}`;
}

export function canonicalUrl(path, lang) {
  return `${SITE_URL}${withLangPrefix(path, lang)}`;
}

/** Normalise book docs from a fixture file. Accepts the 24 Nov
 *  backup shape {metadata, data:{books:[...]}}, {books:[...]}, or
 *  a bare array. Only doc `id` + the single `title` field exist —
 *  no slug/titleBn/titleEn. Docs without id or title are SKIPPED
 *  (counted, never invented). Returns { books, skipped }. */
export function normalizeBooksFixture(data) {
  const raw = Array.isArray(data) ? data : (data?.data?.books ?? data?.books ?? []);
  const books = [];
  let skipped = 0;
  for (const doc of raw) {
    if (!doc || typeof doc.id !== 'string' || !doc.id || typeof doc.title !== 'string' || !doc.title) {
      skipped += 1;
      continue;
    }
    books.push({
      id: doc.id,
      title: doc.title,
      subject: typeof doc.subject === 'string' ? doc.subject : undefined,
      classLevel: typeof doc.classLevel === 'string' ? doc.classLevel : undefined,
      board: typeof doc.board === 'string' ? doc.board : undefined,
      program: typeof doc.program === 'string' ? doc.program : undefined,
      department: typeof doc.department === 'string' ? doc.department : undefined,
      paperCode: typeof doc.paperCode === 'string' ? doc.paperCode : undefined,
      chapterCount: typeof doc.chapterCount === 'number' ? doc.chapterCount : undefined,
      questionCount: typeof doc.questionCount === 'number' ? doc.questionCount : undefined,
      // Phase 2b (25 Nov 2026): the __INITIAL_DATA__ payload carries
      // the fields the public pages render (bilingual flag, education
      // type, credit/marks chips) — the book summary never needed them.
      bilingual: typeof doc.bilingual === 'boolean' ? doc.bilingual : undefined,
      educationType: typeof doc.educationType === 'string' ? doc.educationType : undefined,
      credit: typeof doc.credit === 'number' ? doc.credit : undefined,
      marks: typeof doc.marks === 'number' ? doc.marks : undefined,
      // 5 Dec 2026 (library rollout): the book PDF viewer mounts only
      // when the book carries hasPdf — the payload must carry it, or
      // direct loads never show the viewer (client-side nav worked
      // because the live fetch path picks it up in content.ts toBook).
      hasPdf: typeof doc.hasPdf === 'boolean' ? doc.hasPdf : undefined,
      // Dec 2026 (NCTB listing): the official-download card needs
      // sourceType/sourceUrl on direct loads too — same trap as hasPdf.
      sourceType: typeof doc.sourceType === 'string' ? doc.sourceType : undefined,
      sourceUrl: typeof doc.sourceUrl === 'string' ? doc.sourceUrl : undefined,
    });
  }
  books.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  return { books, skipped };
}

function restString(fields, key) {
  const v = fields?.[key];
  return v && typeof v.stringValue === 'string' ? v.stringValue : undefined;
}

function restInt(fields, key) {
  const v = fields?.[key];
  if (!v || typeof v.integerValue !== 'string') return undefined;
  const n = Number.parseInt(v.integerValue, 10);
  return Number.isFinite(n) ? n : undefined;
}

function restBool(fields, key) {
  const v = fields?.[key];
  return v && typeof v.booleanValue === 'boolean' ? v.booleanValue : undefined;
}

/** One Firestore REST document -> BookDoc (same shape as the
 *  fixture normaliser). Throws on a doc without id/title. */
export function parseFirestoreRestDoc(doc) {
  const id = typeof doc?.name === 'string' ? doc.name.split('/').pop() : '';
  const fields = doc?.fields ?? {};
  const title = restString(fields, 'title');
  if (!id || !title) throw new Error(`REST book doc without id/title: ${doc?.name ?? '(no name)'}`);
  return {
    id,
    title,
    subject: restString(fields, 'subject'),
    classLevel: restString(fields, 'classLevel'),
    board: restString(fields, 'board'),
    program: restString(fields, 'program'),
    department: restString(fields, 'department'),
    paperCode: restString(fields, 'paperCode'),
    chapterCount: restInt(fields, 'chapterCount'),
    questionCount: restInt(fields, 'questionCount'),
    bilingual: restBool(fields, 'bilingual'),
    educationType: restString(fields, 'educationType'),
    credit: restInt(fields, 'credit'),
    marks: restInt(fields, 'marks'),
    // 5 Dec 2026 (library rollout): see normalizeBooksFixture — the
    // REST loader must also carry hasPdf or toPayloadBook can never
    // see it on the production (Firestore) path.
    hasPdf: restBool(fields, 'hasPdf'),
    // Dec 2026 (NCTB listing): same trap as hasPdf — the official-
    // download card needs sourceType/sourceUrl on the live path too.
    sourceType: restString(fields, 'sourceType'),
    sourceUrl: restString(fields, 'sourceUrl'),
  };
}

/** Normalise chapter docs from a fixture file. Accepts the 24 Nov
 *  backup shape {data:{chapters:[...]}}, {chapters:[...]}, or a bare
 *  array. Docs without id/bookId/title are SKIPPED (counted, never
 *  invented). Sorted by (bookId, order, title) — the same order
 *  listPublishedChapters() renders per book. */
export function normalizeChaptersFixture(data) {
  const raw = Array.isArray(data) ? data : (data?.data?.chapters ?? data?.chapters ?? []);
  const chapters = [];
  let skipped = 0;
  for (const doc of raw) {
    if (!doc || typeof doc.id !== 'string' || !doc.id || typeof doc.bookId !== 'string' || !doc.bookId || typeof doc.title !== 'string' || !doc.title) {
      skipped += 1;
      continue;
    }
    chapters.push({
      id: doc.id,
      bookId: doc.bookId,
      title: doc.title,
      part: typeof doc.part === 'string' ? doc.part : undefined,
      set: typeof doc.set === 'number' ? doc.set : undefined,
      order: typeof doc.order === 'number' ? doc.order : undefined,
      questionCount: typeof doc.questionCount === 'number' ? doc.questionCount : undefined,
      reviewStatus: typeof doc.reviewStatus === 'string' ? doc.reviewStatus : undefined,
      isPreview: doc.isPreview === true,
    });
  }
  chapters.sort((a, b) => (a.bookId < b.bookId ? -1 : a.bookId > b.bookId ? 1 : a.order - b.order || a.title.localeCompare(b.title)));
  return { chapters, skipped };
}

/** One Firestore REST document -> ChapterDoc. Throws on a doc
 *  without id/bookId/title. */
export function parseChapterRestDoc(doc) {
  const id = typeof doc?.name === 'string' ? doc.name.split('/').pop() : '';
  const fields = doc?.fields ?? {};
  const bookId = restString(fields, 'bookId');
  const title = restString(fields, 'title');
  if (!id || !bookId || !title) throw new Error(`REST chapter doc without id/bookId/title: ${doc?.name ?? '(no name)'}`);
  return {
    id,
    bookId,
    title,
    part: restString(fields, 'part'),
    set: restInt(fields, 'set'),
    order: restInt(fields, 'order'),
    questionCount: restInt(fields, 'questionCount'),
    reviewStatus: restString(fields, 'reviewStatus'),
    isPreview: restBool(fields, 'isPreview') === true,
  };
}

/** Class-level book counts from the fixture books (Phase 2b).
 *
 *  MIRROR of CLASS_LEVELS in src/lib/classLevels.ts — the (slug,
 *  educationType, classLevels) mapping that booksForClass() /
 *  subjectsForClass() use. Update BOTH together; the test asserts
 *  this builder agrees with the TS functions on the fixture, so a
 *  drift fails the suite instead of shipping wrong counts.
 *
 *  Why book-derived, not loader stats: the loader writes only 5 of
 *  7 classStats docs (verified 25 Nov 2026 — Technical with 72
 *  books and Madrasa with 35 have NO stats doc), so a stats-based
 *  payload would show 0 for two levels that have 107 books. Counts
 *  computed from the same fixture books the prerender renders are
 *  always self-consistent — and they are exactly what the page's
 *  fallback (booksForClass over the live list) would compute. */
export const CLASS_LEVEL_BOOK_FILTERS = [
  { slug: 'class-1-5', educationType: 'Primary', classLevels: ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5'] },
  // 19 Dec 2026 (AdSense class-detail prerender): mirror the current
  // classLevels.ts mapping — Class 6–8 spans 'Class 6'/'Class 7'/
  // 'Class 8' rows whose educationType varies by source (NCTB
  // textbooks vs Class 8 question banks), so it matches on
  // classLevel alone (levelMatchesRow). The old filter (educationType
  // 'Class 8' + ['Class 8']) silently missed live Class 6/7 books.
  { slug: 'class-6-8', educationType: 'Class 8', classLevels: ['Class 6', 'Class 7', 'Class 8'] },
  { slug: 'class-9-10', educationType: 'SSC', classLevels: ['SSC'] },
  { slug: 'hsc', educationType: 'HSC', classLevels: ['HSC'] },
  { slug: 'technical', educationType: 'Technical', classLevels: ['Ssc Vocational', 'Hsc Vocational', 'Bmt'] },
  { slug: 'madrasa', educationType: 'Madrasa', classLevels: ['Alim', 'Dakhil', 'Fazil', 'Kamil'] },
];

/** Per-level {slug, bookCount, subjectCount} from a book list —
 *  the booksForClass / subjectsForClass formulas (distinct sorted
 *  departments). Levels with no educationType have no books (0/0). */
/** Books belonging to one level — mirror of levelMatchesRow() in
 *  src/lib/classLevels.ts (Class 6–8 matches on classLevel alone;
 *  every other level also requires its educationType). */
export function booksForClassLevel(books, slug) {
  const filter = CLASS_LEVEL_BOOK_FILTERS.find((f) => f.slug === slug);
  if (!filter || !filter.educationType) return [];
  return books.filter(
    (b) =>
      filter.classLevels.includes(b.classLevel) &&
      (slug === 'class-6-8' || slug === 'class-1-5' || b.educationType === filter.educationType),
  );
}

export function buildClassLevelCounts(books) {
  return CLASS_LEVEL_BOOK_FILTERS.map(({ slug }) => {
    const levelBooks = booksForClassLevel(books, slug);
    const subjects = [...new Set(levelBooks.map((b) => b.department).filter(Boolean))].sort();
    return { slug, bookCount: levelBooks.length, subjectCount: subjects.length };
  });
}

/** Live REST read of one collection (Spark, public read). Published
 *  rows only, via `documents:runQuery` with a
 *  `reviewStatus == 'Published'` filter — the plain `documents.list`
 *  endpoint 403s unauthenticated, because the live rules allow a
 *  list only when the query guarantees contentRead() (isPublished
 *  OR moderator OR author) for every returned doc, and an
 *  unfiltered list cannot prove that (25 Nov 2026: the --live run
 *  403'd on the list endpoint; the runQuery probe returned 200).
 *  `extraFieldFilters` (optional) adds further fieldFilters ANDed
 *  with the Published filter — chapters pass `isPreview == true`,
 *  because their rule is gatedContentRead() (contentRead AND
 *  (signedIn OR isPreview)), so an unauthenticated chapters list
 *  must guarantee isPreview too. Cursor-paged (limit 300, startAfter
 *  on __name__ — offset paging billed one read per skipped doc, 900
 *  wasted reads per books fetch; see fetchCollectionFromRest). 429
 *  fails fast — quota, retry later or use --books-file; it never
 *  writes partial pages. */
export async function fetchCollectionFromRest(projectId, collection, parseDoc, fetchImpl = fetch, extraFieldFilters = []) {
  const docs = [];
  // Cursor paging on __name__ (the query orders by it ASC): unlike
  // `offset`, a startAfter cursor bills ZERO reads for skipped docs.
  // Offset paging paid 900 wasted reads per books fetch (offsets
  // 0+300+600); cursor paging pays exactly the returned docs.
  let lastName = null;
  const filters = [
    {
      fieldFilter: {
        field: { fieldPath: 'reviewStatus' },
        op: 'EQUAL',
        value: { stringValue: 'Published' },
      },
    },
    ...extraFieldFilters.map((f) => ({
      fieldFilter: { field: { fieldPath: f.fieldPath }, op: f.op, value: f.value },
    })),
  ];
  const where = filters.length === 1 ? filters[0] : { compositeFilter: { op: 'AND', filters } };
  for (;;) {
    const structuredQuery = {
      from: [{ collectionId: collection }],
      where,
      orderBy: [{ field: { fieldPath: '__name__' }, direction: 'ASCENDING' }],
      limit: 300,
    };
    if (lastName !== null) {
      // startAfter a document reference: the value is the full resource
      // name `projects/{project}/databases/(default)/documents/{collection}/{id}`.
      structuredQuery.startAfter = {
        values: [{ referenceValue: lastName }],
      };
    }
    const res = await fetchImpl(
      `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents:runQuery`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ structuredQuery }),
      },
    );
    if (res.status === 429) {
      throw new Error(
        'Firestore REST returned 429 (quota exhausted — Spark 50k/day). ' +
          'Do NOT retry in a loop. Use --books-file with the 24 Nov backup, or retry after the quota reset (~14:00 Dhaka).',
      );
    }
    if (!res.ok) {
      throw new Error(`Firestore REST ${res.status} reading ${collection} (project ${projectId}). Check the read rule / project id.`);
    }
    // runQuery returns a JSON array of {document, readTime} elements
    // (a trailing readTime-only element is possible — skip it).
    const body = await res.json();
    const page = Array.isArray(body) ? body : [];
    let count = 0;
    for (const el of page) {
      if (el.document) {
        docs.push(parseDoc(el.document));
        lastName = el.document.name;
        count += 1;
      }
    }
    if (count < 300) break;
  }
  return docs;
}

/** Live REST read of the `books` collection (Spark, public read).
 *  Published rows only, via runQuery (see fetchCollectionFromRest).
 *  Cursor-paged (limit 300, startAfter on __name__). 429 fails fast — quota, retry later or
 *  use --books-file. Returns books sorted by id. */
export async function fetchBooksFromRest(projectId, fetchImpl = fetch) {
  const books = await fetchCollectionFromRest(projectId, 'books', parseFirestoreRestDoc, fetchImpl);
  books.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  return books;
}

/** Live REST read of the `chapters` collection. Same runQuery +
 *  429 fail-fast, PLUS an `isPreview == true` filter: chapters are
 *  gated by gatedContentRead() (contentRead AND (signedIn OR
 *  isPreview)), so an unauthenticated list must guarantee isPreview
 *  as well. That is exactly what the script uses — only Published +
 *  preview chapters go into book payloads. Returns chapters sorted
 *  by (bookId, order, title). */
export async function fetchChaptersFromRest(projectId, fetchImpl = fetch) {
  const chapters = await fetchCollectionFromRest(projectId, 'chapters', parseChapterRestDoc, fetchImpl, [
    { fieldPath: 'isPreview', op: 'EQUAL', value: { booleanValue: true } },
  ]);
  chapters.sort((a, b) => (a.bookId < b.bookId ? -1 : a.bookId > b.bookId ? 1 : a.order - b.order || a.title.localeCompare(b.title)));
  return chapters;
}

// ---------------------------------------------------------------------------
// Book head + summary (mirrors bookSeoData() in src/lib/seo.ts).
// ---------------------------------------------------------------------------

const ORGANIZATION_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': 'https://eduvelto.com#organization',
  name: 'Eduvelto',
  alternateName: 'এডুভেল্টো',
  url: SITE_URL,
  logo: 'https://eduvelto.com/logo.png',
  slogan: 'Learn Without Limits, Grow Beyond Horizons',
  description:
    'A Smarter World of Learning — a free platform from Bangladesh with online tools for everyone (PDF, image, text, calculator and developer tools in English and Bangla) and digital education and life services: a digital library, job and admission preparation with MCQ practice, career guidance and everyday life services, for students from Class 9 to HSC (SSC and HSC, plus Madrasa and Technical streams).',
  foundingDate: '2026',
  founder: { '@type': 'Person', '@id': 'https://eduvelto.com/founder#person', name: 'Ali Hasan Mohammed Mizan', jobTitle: 'Founder & CEO' },
  areaServed: { '@type': 'Country', name: 'Bangladesh' },
  knowsAbout: [
    'Free online tools',
    'PDF tools',
    'Image tools',
    'Bangla Bijoy and Unicode conversion',
    'Free education in Bangladesh',
    'BCS preparation',
    'Bank job preparation',
    'Primary teacher recruitment preparation',
    'NTRCA teacher registration preparation',
    'National University admission preparation',
  ],
  sameAs: [
    'https://www.youtube.com/@EduveltoBD',
    'https://www.linkedin.com/company/eduvelto',
    'https://www.facebook.com/EduveltoBD',
  ],
};

const WEBSITE_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': 'https://eduvelto.com#website',
  name: 'Eduvelto',
  alternateName: 'এডুভেল্টো',
  url: SITE_URL,
  inLanguage: ['bn', 'en'],
  publisher: { '@id': 'https://eduvelto.com#organization' },
};

/** Head-tag HTML for a book page (title, description, canonical,
 *  reciprocal hreflang, OG, Twitter, Book + WebPage JSON-LD).
 *  Same formulas as bookSeoData() — the test asserts the two agree
 *  on the fixture's first book. */
export function buildBookHead(book, lang) {
  const path = `/books/${book.id}`;
  const canonical = canonicalUrl(path, lang);
  const title = `${book.title} | Eduvelto`;
  const parts = [];
  if (book.subject) parts.push(book.subject);
  if (book.classLevel) parts.push(book.classLevel);
  if (book.board) parts.push(book.board);
  if (book.program) parts.push(book.program);
  if (book.paperCode) parts.push(`Code ${book.paperCode}`);
  // Mirror of bookSeoData() in src/lib/seo.ts, including the NCTB
  // branch (22 Dec 2026 Lane 2: this head previously had no NCTB
  // branch, so an NCTB listing's prerendered meta claimed a free
  // Eduvelto library book).
  const description =
    book.sourceType === 'nctb-official'
      ? lang === 'bn'
        ? `${book.title} — ${parts.length > 0 ? `${parts.join(' · ')}। ` : ''}NCTB পাঠ্যবই — Eduvelto-তেই বিনামূল্যে পড়ুন, কৃতিত্ব: জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (NCTB)।`
        : `${book.title} — ${parts.length > 0 ? `${parts.join(' · ')}. ` : ''}An NCTB textbook — read it free on Eduvelto, credit: National Curriculum and Textbook Board (NCTB).`
      : lang === 'bn'
        ? `${book.title} — ${parts.length > 0 ? `${parts.join(' · ')}। ` : ''}Eduvelto ডিজিটাল লাইব্রেরির বই — বিনামূল্যে পড়ুন (সম্পূর্ণ বই ফ্রি লগইনে)।`
        : `${book.title} — ${parts.length > 0 ? `${parts.join(' · ')}. ` : ''}A book in the Eduvelto digital library — free to read (full book with a free sign-in).`;
  const ogLocale = lang === 'bn' ? 'bn_BD' : 'en_US';
  const ogAlt = lang === 'bn' ? 'en_US' : 'bn_BD';
  const jsonLd = [
    ORGANIZATION_JSON_LD,
    WEBSITE_JSON_LD,
    {
      '@context': 'https://schema.org',
      '@type': 'Book',
      '@id': `${canonical}#book`,
      url: canonical,
      name: book.title,
      inLanguage: ['bn', 'en'],
      isAccessibleForFree: true,
      isPartOf: { '@id': 'https://eduvelto.com#website' },
      ...(book.subject ? { about: book.subject } : {}),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${canonical}#webpage`,
      url: canonical,
      name: title,
      description,
      inLanguage: [lang],
      isPartOf: { '@id': 'https://eduvelto.com#website' },
    },
  ];
  const e = escapeHtml;
  return [
    `<title>${e(title)}</title>`,
    `<meta name="description" content="${e(description)}" />`,
    // Noindex, follow + self-canonical, no hreflang (AdSense audit
    // Part B blocker 2, 19 Dec 2026; mirrors bookSeoData robots).
    `<meta name="robots" content="noindex, follow" />`,
    `<link rel="canonical" href="${canonical}" />`,
    `<meta property="og:title" content="${e(title)}" />`,
    `<meta property="og:description" content="${e(description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:url" content="${canonical}" />`,
    `<meta property="og:locale" content="${ogLocale}" />`,
    `<meta property="og:locale:alternate" content="${ogAlt}" />`,
    `<meta property="og:image" content="https://eduvelto.com/og-image.jpg" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${e(title)}" />`,
    `<meta name="twitter:description" content="${e(description)}" />`,
    `<meta name="twitter:image" content="https://eduvelto.com/og-image.jpg" />`,
    ...jsonLd.map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`),
  ].join('\n    ');
}

/** Rich book summary paragraph (Phase 2, 25 Nov 2026) — the plain-JS
 *  mirror of buildBookSummary() in src/lib/seo.ts. The client-side
 *  BookPage renders the TS version in the book Card; this version
 *  goes into the prerendered HTML. Same formula, same text: only
 *  fields present on the doc are used. No chapter/question counts
 *  (owner no-numbers rule, 1 Dec 2026). The book's own title is
 *  never translated. */
export function buildBookSummary(book, lang) {
  const facts = [];
  if (book.subject) facts.push(book.subject);
  if (book.classLevel) facts.push(book.classLevel);
  if (book.board) facts.push(book.board);
  if (book.program) facts.push(book.program);
  if (book.department && book.department !== book.subject) facts.push(book.department);
  if (book.paperCode) facts.push(lang === 'bn' ? `কোড ${book.paperCode}` : `Code ${book.paperCode}`);
  // Dec 2026 (NCTB listing): mirror of the TS branch in src/lib/seo.ts
  // buildBookSummary — keep both in sync. Never "read free in the
  // library" for an NCTB book: the official PDF is downloaded free
  // from NCTB's website.
  if (book.sourceType === 'nctb-official') {
    if (lang === 'bn') {
      const lead = facts.length > 0 ? `${book.title} — ${facts.join(' · ')}। ` : `${book.title}। `;
      return `${lead}এই NCTB পাঠ্যবইটি Eduvelto-তেই পড়ুন — কৃতিত্ব: জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (NCTB)।`;
    }
    const lead = facts.length > 0 ? `${book.title} — ${facts.join(' · ')}. ` : `${book.title}. `;
    return `${lead}Read this NCTB textbook on Eduvelto — credit: National Curriculum and Textbook Board (NCTB).`;
  }
  if (lang === 'bn') {
    const lead = facts.length > 0 ? `${book.title} — ${facts.join(' · ')}। ` : `${book.title}। `;
    return `${lead}এই বইটি Eduvelto ডিজিটাল লাইব্রেরিতে বিনামূল্যে পড়ুন — অতিথি প্রাকদর্শন, সম্পূর্ণ বই ফ্রি লগইনে।`;
  }
  const lead = facts.length > 0 ? `${book.title} — ${facts.join(' · ')}. ` : `${book.title}. `;
  return `${lead}Read this book free in the Eduvelto digital library — guest preview, full book with a free sign-in.`;
}

/** Visible book summary prepended to the prerendered book page
 *  (crawlers + no-JS visitors see real content; the app replaces
 *  it once JavaScript loads). Only real doc fields are shown. */
export function buildBookSummaryHtml(book, lang, chapters = []) {
  const e = escapeHtml;
  const facts = [];
  if (book.subject) facts.push(e(book.subject));
  if (book.classLevel) facts.push(e(book.classLevel));
  if (book.board) facts.push(e(book.board));
  if (book.program) facts.push(e(book.program));
  if (book.department && book.department !== book.subject) facts.push(e(book.department));
  if (book.paperCode) facts.push(lang === 'bn' ? `কোড ${e(book.paperCode)}` : `Code ${e(book.paperCode)}`);
  // No <h1> here (23 Dec 2026): PageShell already renders the
  // book title as the page's single h1 in SSR — a second h1 in
  // this prepend was a duplicate-heading defect. Preview chapter
  // TITLES (metadata only, no lesson/question content, no counts)
  // give the static page real unique body.
  const chapterList = (chapters ?? []).filter((c) => c && typeof c.title === 'string' && c.title);
  return (
    `<section data-prerender="book-summary" style="max-width:720px;margin:0 auto;padding:24px 16px;font-family:system-ui,sans-serif">` +
    (facts.length > 0 ? `<p>${facts.join(' · ')}</p>` : '') +
    `<p>${e(buildBookSummary(book, lang))}</p>` +
    (chapterList.length > 0
      ? `<h2>${lang === 'bn' ? 'পাঠসমূহ' : 'Lessons'}</h2><ul>` +
        chapterList.map((c) => `<li>${e(c.title)}</li>`).join('') +
        `</ul>`
      : '') +
    `<p><a href="/${lang}/books">${lang === 'bn' ? '← লাইব্রেরি' : '← Library'}</a></p>` +
    `</section>`
  );
}

/** Crawlable hub link blocks (12 Dec 2026, SEO audit). The hub
 *  pages' SSR render is shell-only (lazy routes), so their static
 *  HTML carried NO links to the tool/word/sub pages they hub —
 *  crawlers' first pass saw only header/footer links. Like the
 *  book summary above, a small visible link section is prepended
 *  inside #root; createRoot replaces it once JS loads. Curated,
 *  contextual links only (no stuffing): each hub links its own
 *  main sub-pages plus the sibling hubs a visitor would want next.
 *  Every target is a real prerendered/sitemapped route. */
const HUB_LINKS = {
  '/tools': {
    bn: [
      ['/tools/pdf-merger', 'পিডিএফ মার্জার'],
      ['/tools/pdf-splitter', 'পিডিএফ স্প্লিটার'],
      ['/tools/pdf-compressor', 'পিডিএফ কম্প্রেসর'],
      ['/tools/image-compressor', 'ছবি কম্প্রেসর'],
      ['/tools/bmi-calculator', 'বিএমআই ক্যালকুলেটর'],
      ['/dictionary', 'ইংরেজি–বাংলা অভিধান'],
      ['/question-maker', 'প্রশ্নপত্র তৈরি'],
      ['/library', 'ডিজিটাল লাইব্রেরি'],
    ],
    en: [
      ['/tools/pdf-merger', 'PDF Merger'],
      ['/tools/pdf-splitter', 'PDF Splitter'],
      ['/tools/pdf-compressor', 'PDF Compressor'],
      ['/tools/image-compressor', 'Image Compressor'],
      ['/tools/bmi-calculator', 'BMI Calculator'],
      ['/dictionary', 'English–Bangla Dictionary'],
      ['/question-maker', 'Question Maker'],
      ['/library', 'Digital Library'],
    ],
  },
  '/dictionary': {
    bn: [
      ['/dictionary/translator', 'অনুবাদক'],
      ['/dictionary/pronunciation', 'উচ্চারণ'],
      ['/dictionary/synonyms', 'সমার্থক শব্দ'],
      ['/dictionary/idioms', 'ইংরেজি বাগধারা'],
      ['/dictionary/word-of-the-day', 'আজকের শব্দ'],
      ['/english-course', 'ইংরেজি কোর্স'],
      ['/tools', 'ফ্রি টুলস'],
      ['/library', 'ডিজিটাল লাইব্রেরি'],
    ],
    en: [
      ['/dictionary/translator', 'Translator'],
      ['/dictionary/pronunciation', 'Pronunciation'],
      ['/dictionary/synonyms', 'Synonyms'],
      ['/dictionary/idioms', 'Idioms'],
      ['/dictionary/word-of-the-day', 'Word of the Day'],
      ['/english-course', 'English Course'],
      ['/tools', 'Free Tools'],
      ['/library', 'Digital Library'],
    ],
  },
  '/jobs': {
    bn: [
      ['/jobs/bcs', 'বিসিএস প্রস্তুতি'],
      ['/jobs/practice-drafts', 'অনুশীলন প্রশ্ন'],
      ['/jobs/bank', 'ব্যাংক চাকরি প্রস্তুতি'],
      ['/answers', 'প্রশ্নোত্তর'],
      ['/news', 'শিক্ষার খবর'],
      ['/admissions', 'ভর্তি প্রস্তুতি'],
      ['/question-maker', 'প্রশ্নপত্র তৈরি'],
      ['/tools', 'ফ্রি টুলস'],
    ],
    en: [
      ['/jobs/bcs', 'BCS Preparation'],
      ['/jobs/practice-drafts', 'Practice Questions'],
      ['/jobs/bank', 'Bank Job Preparation'],
      ['/answers', 'Question Answers'],
      ['/news', 'Education News'],
      ['/admissions', 'Admission Preparation'],
      ['/question-maker', 'Question Maker'],
      ['/tools', 'Free Tools'],
    ],
  },
  '/admissions': {
    bn: [
      ['/admissions/national-university', 'জাতীয় বিশ্ববিদ্যালয়'],
      ['/admissions/du/ka', 'ঢাকা বিশ্ববিদ্যালয় ক ইউনিট'],
      ['/admissions/medical/mbbs', 'মেডিকেল ভর্তি (MBBS)'],
      ['/admissions/engineering/buet', 'বুয়েট ভর্তি'],
      ['/news', 'শিক্ষার খবর'],
      ['/jobs', 'চাকরি প্রস্তুতি'],
      ['/library', 'ডিজিটাল লাইব্রেরি'],
      ['/question-maker', 'প্রশ্নপত্র তৈরি'],
    ],
    en: [
      ['/admissions/national-university', 'National University'],
      ['/admissions/du/ka', 'Dhaka University Ka Unit'],
      ['/admissions/medical/mbbs', 'Medical Admission (MBBS)'],
      ['/admissions/engineering/buet', 'BUET Admission'],
      ['/news', 'Education News'],
      ['/jobs', 'Job Preparation'],
      ['/library', 'Digital Library'],
      ['/question-maker', 'Question Maker'],
    ],
  },
  '/news': {
    bn: [
      ['/admissions', 'ভর্তি প্রস্তুতি'],
      ['/jobs', 'চাকরি প্রস্তুতি'],
      ['/jobs/bcs', 'বিসিএস প্রস্তুতি'],
      ['/answers', 'প্রশ্নোত্তর'],
      ['/library', 'ডিজিটাল লাইব্রেরি'],
      ['/dictionary', 'ইংরেজি–বাংলা অভিধান'],
      ['/tools', 'ফ্রি টুলস'],
    ],
    en: [
      ['/admissions', 'Admission Preparation'],
      ['/jobs', 'Job Preparation'],
      ['/jobs/bcs', 'BCS Preparation'],
      ['/answers', 'Question Answers'],
      ['/library', 'Digital Library'],
      ['/dictionary', 'English–Bangla Dictionary'],
      ['/tools', 'Free Tools'],
    ],
  },
  '/question-maker': {
    bn: [
      ['/library', 'ডিজিটাল লাইব্রেরি'],
      ['/learn', 'পড়াশোনা ও অনুশীলন'],
      ['/tools', 'ফ্রি টুলস'],
      ['/dictionary', 'ইংরেজি–বাংলা অভিধান'],
      ['/jobs', 'চাকরি প্রস্তুতি'],
      ['/admissions', 'ভর্তি প্রস্তুতি'],
    ],
    en: [
      ['/library', 'Digital Library'],
      ['/learn', 'Learn & Practice'],
      ['/tools', 'Free Tools'],
      ['/dictionary', 'English–Bangla Dictionary'],
      ['/jobs', 'Job Preparation'],
      ['/admissions', 'Admission Preparation'],
    ],
  },
  '/library': {
    bn: [
      ['/books', 'বই'],
      ['/admissions', 'ভর্তি প্রস্তুতি'],
      ['/question-maker', 'প্রশ্নপত্র তৈরি'],
      ['/learn', 'পড়াশোনা ও অনুশীলন'],
      ['/dictionary', 'ইংরেজি–বাংলা অভিধান'],
      ['/tools', 'ফ্রি টুলস'],
    ],
    en: [
      ['/books', 'Books'],
      ['/admissions', 'Admission Preparation'],
      ['/question-maker', 'Question Maker'],
      ['/learn', 'Learn & Practice'],
      ['/dictionary', 'English–Bangla Dictionary'],
      ['/tools', 'Free Tools'],
    ],
  },
};

export function buildHubLinksHtml(barePath, lang) {
  const hub = HUB_LINKS[barePath];
  if (!hub) return undefined;
  const links = hub[lang === 'bn' ? 'bn' : 'en'];
  const heading = lang === 'bn' ? 'আরও দেখুন' : 'Explore more';
  const items = links
    .map(([href, label]) => `<li><a href="/${lang}${href}">${escapeHtml(label)}</a></li>`)
    .join('');
  return (
    `<nav data-prerender="hub-links" aria-label="${heading}" style="max-width:720px;margin:0 auto;padding:24px 16px;font-family:system-ui,sans-serif">` +
    `<h2>${heading}</h2><ul>${items}</ul></nav>`
  );
}

/** Rewrite bare internal hrefs in rendered HTML to /{lang}/... .
 *  Only the segments in LINK_REWRITE_SEGMENTS are rewritten; asset
 *  paths and already-prefixed hrefs are untouched. (The function
 *  itself lives below the __INITIAL_DATA__ block.) */

// ---------------------------------------------------------------------------
// __INITIAL_DATA__ payload (Phase 2b, Firebase Spark Optimization,
// 25 Nov 2026). The prerender embeds per-page data so the client
// renders with ZERO Firestore reads when the payload is present.
// The payload shape is defined in src/lib/initialData.ts — these
// builders MUST stay in sync with it (initialData.test.ts feeds a
// real prerender-built payload through the TS reader).
//
// CARRIER (CSP): firebase.json script-src is 'self' + ONE SHA-256
// hash — NO 'unsafe-inline' — so a classic inline script
// `window.__INITIAL_DATA__ = {...}` would be BLOCKED in production.
// The payload is carried as a JSON data block
// (<script id="__INITIAL_DATA__" type="application/json">), which
// the browser never executes and CSP does not govern (same exemption
// as the application/ld+json blocks). The client reader parses the
// block (and also accepts a real window.__INITIAL_DATA__).
//
// PRIVACY: only data the page already renders publicly goes in.
// Book pages carry the book + its PUBLIC preview chapters only
// (Published + isPreview) — never the full chapter list, never
// lesson/question content. Hub pages carry their first page only —
// never the whole library.
// ---------------------------------------------------------------------------

/** JSON for an inline <script> block: escape anything that could
 *  break out of the block (</script>, U+2028/2029). */
export function safeJsonForInlineScript(value) {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

/** The <script> data block carrying one page's payload. The HTML
 *  comment names the global it feeds (window.__INITIAL_DATA__) so a
 *  grep for the name finds the carrier. */
export function buildInitialDataScriptTag(payload) {
  return (
    `<!-- window.__INITIAL_DATA__ (JSON data block; CSP-safe — a classic inline script would be blocked by the hash-only script-src) -->` +
    `<script id="__INITIAL_DATA__" type="application/json">${safeJsonForInlineScript(payload)}</script>`
  );
}

/** Insert the payload tag into a rendered page: right after the
 *  #root close, before the theme script / bundle script. Returns
 *  the HTML unchanged when the template shape is unexpected — the
 *  payload is an optimisation, never a reason to fail the build. */
export function insertInitialDataScript(html, tag) {
  const rootMarker = '<div id="root">';
  const rootIdx = html.indexOf(rootMarker);
  if (rootIdx === -1) return html;
  const marker = '</div>\n    <script>';
  const idx = html.indexOf(marker, rootIdx);
  if (idx === -1) return html;
  const afterRootClose = idx + '</div>'.length;
  return `${html.slice(0, afterRootClose)}\n    ${tag}${html.slice(afterRootClose)}`;
}

/** A book as carried in the payload: the fields the public pages
 *  render. Undefined fields are dropped by JSON.stringify. */
export function toPayloadBook(book) {
  return {
    id: book.id,
    title: book.title,
    subject: book.subject,
    classLevel: book.classLevel,
    board: book.board,
    program: book.program,
    department: book.department,
    paperCode: book.paperCode,
    // No chapter/question counts in public payloads (owner
    // no-count rule, 23 Dec 2026). hasMoreChapters is set by
    // buildBookPayload only.
    bilingual: book.bilingual,
    educationType: book.educationType,
    credit: book.credit,
    marks: book.marks,
    // 5 Dec 2026 (library rollout): the book PDF viewer mounts only
    // when book.hasPdf — without this, direct loads never show the
    // viewer on any of the 170 books (client-side nav worked because
    // the live fetch path carries it via content.ts toBook).
    hasPdf: book.hasPdf ?? false,
    // Dec 2026 (NCTB listing): the official-download card needs these
    // on direct loads too — same trap as hasPdf.
    sourceType: book.sourceType,
    sourceUrl: book.sourceUrl,
  };
}

export function toPayloadChapter(chapter) {
  return {
    id: chapter.id,
    bookId: chapter.bookId,
    title: chapter.title,
    part: chapter.part,
    set: chapter.set,
    order: chapter.order,
    reviewStatus: chapter.reviewStatus,
    isPreview: chapter.isPreview,
  };
}

/** Book-page payload: the book + its PUBLIC preview chapters only. */
export function buildBookPayload(path, book, previewChapters) {
  const chapters = previewChapters ?? [];
  return {
    kind: 'book',
    path,
    book: {
      ...toPayloadBook(book),
      // Boolean only — never the count itself (no-count rule).
      hasMoreChapters:
        typeof book.chapterCount === 'number' ? book.chapterCount > chapters.length : chapters.length > 0,
    },
    chapters: chapters.map(toPayloadChapter),
  };
}

/** Preview chapters per book for payloads + summary HTML.
 *  Published + isPreview rows win; a book with NO flagged preview
 *  (the fixture/live rows carry no isPreview flags — verified
 *  23 Dec 2026, payloads shipped chapters:[]) falls back to its
 *  FIRST published chapter, title metadata only. That matches the
 *  guest promise on BookPage ("the first lesson can be read as a
 *  guest") and never carries lesson/question content or counts. */
export function previewChaptersByBook(chapters) {
  const byBook = new Map();
  const firstPublished = new Map();
  for (const ch of chapters ?? []) {
    if (!ch || ch.reviewStatus !== 'Published') continue;
    if (!firstPublished.has(ch.bookId)) firstPublished.set(ch.bookId, ch);
    if (ch.isPreview === true) {
      if (!byBook.has(ch.bookId)) byBook.set(ch.bookId, []);
      byBook.get(ch.bookId).push(ch);
    }
  }
  for (const [bookId, ch] of firstPublished) {
    if (!byBook.has(bookId)) byBook.set(bookId, [{ ...ch, isPreview: true }]);
  }
  return byBook;
}

const LIBRARY_GUIDE_CLASS_LEVELS = new Set([
  'Class 1', 'Class 2', 'Class 3', 'Class 4',
  'Class 5', 'Class 6', 'Class 7', 'Class 8', 'SSC', 'HSC',
]);
const LIBRARY_CLASS_ORDER = {
  'Class 1': 1, 'Class 2': 2, 'Class 3': 3, 'Class 4': 4,
  'Class 5': 5, 'Class 6': 6, 'Class 7': 7, 'Class 8': 8,
  SSC: 9, HSC: 10,
};
function librarySectionRank(book) {
  if (book.sourceType === 'nctb-official') return 0;
  if (LIBRARY_GUIDE_CLASS_LEVELS.has(book.classLevel)) return 1;
  return 2;
}

/** Library-hub payload: the FIRST 50 books in app order — NCTB
 *  textbooks first, Eduvelto Guide Book below, other books last;
 *  class 1→8, SSC, HSC inside each section (owner order
 *  26 Dec 2026). Mirrors src/lib/librarySections.ts. */
export function buildLibraryPayload(path, books) {
  const ordered = [...books].sort(
    (a, b) =>
      librarySectionRank(a) - librarySectionRank(b) ||
      (LIBRARY_CLASS_ORDER[a.classLevel] ?? 99) - (LIBRARY_CLASS_ORDER[b.classLevel] ?? 99) ||
      String(a.classLevel).localeCompare(String(b.classLevel)) ||
      String(a.subject ?? '').localeCompare(String(b.subject ?? '')) ||
      String(a.title ?? '').localeCompare(String(b.title ?? '')),
  );
  const page = ordered.slice(0, 50);
  return {
    kind: 'library',
    path,
    books: page.map(toPayloadBook),
    lastDocId: page.length > 0 ? page[page.length - 1].id : null,
    hasMore: books.length > 50,
  };
}

/** Class-index payload: per-level book/subject counts computed
 *  from the same books the prerender renders (see
 *  buildClassLevelCounts — the loader stats cover only 5 of 7
 *  levels, so they are not used here). Always all seven levels. */
export function buildClassIndexPayload(path, books) {
  return { kind: 'class-index', path, levels: buildClassLevelCounts(books) };
}

/** Class-detail payload (AdSense Low Value fix, 19 Dec 2026): the
 *  five /class/<slug> dashboards are indexable but prerendered as
 *  ~230-word loading shells — their books/stats load from Firestore
 *  client-side, so crawlers never saw the real body. This payload
 *  carries the level's first page of books (20, document-ID order —
 *  the same page size the dashboard fetches live) plus book-side
 *  aggregates computed from the same books list, so SSR renders the
 *  real dashboard (book cards + subject links) and hydration starts
 *  from it before the live stats fetch replaces it. Quiz aggregates
 *  are NOT carried (the prerender has no quiz source; the home tab
 *  displays no quiz count) — the client seeds quizCount 0 only until
 *  the live stats doc lands. Returns null for an unknown slug. */
export function buildClassDetailPayload(path, slug, books) {
  const filter = CLASS_LEVEL_BOOK_FILTERS.find((f) => f.slug === slug);
  if (!filter) return null;
  const levelBooks = booksForClassLevel(books, slug);
  const subjects = new Map();
  for (const b of levelBooks) {
    const name = b.department || b.subject || '';
    if (!name) continue;
    const s = subjects.get(name) ?? { name, bookCount: 0 };
    s.bookCount += 1;
    subjects.set(name, s);
  }
  return {
    kind: 'class-detail',
    path,
    slug,
    books: levelBooks.slice(0, 20).map(toPayloadBook),
    bookCount: levelBooks.length,
    // totalQuestions/totalChapters omitted: no counts in public
    // payloads (owner no-count rule, 23 Dec 2026); the reader
    // defaults them to 0 until live stats land.
    subjects: [...subjects.values()].sort((a, b) => a.name.localeCompare(b.name)),
  };
}

// Home payload (P0-2, 27 Nov 2026): the aggregates the homepage
// renders — counts by educationType, Honours/Masters counts, total,
// global top-8 by questionCount. Built from the SAME books list the
// prerender already loads (fixture or --live): zero extra Firestore
// reads at build time, zero reads per homepage visit. Counts are
// fresh per deploy, not live.
// NOTE (rebase fix vs the P0-2 draft): the draft filtered on
// `reviewStatus === 'Published'`, but neither normaliser carries
// reviewStatus (normalizeBooksFixture and parseFirestoreRestDoc both
// drop it) — that filter would have yielded 0 books on BOTH paths.
// The input list is published-only by construction (the --live query
// filters reviewStatus == Published; the fixture is the published
// backup), so rows are kept unless explicitly non-Published.
// Popular rows also carry the subtitle/meta fields the homepage
// renders (classLevel/department/subject/chapterCount) — never full
// Book rows.
export function buildHomePayload(path, books) {
  const published = books.filter((b) => b.reviewStatus === undefined || b.reviewStatus === 'Published');
  const countsByType = {};
  for (const b of published) {
    const t = b.educationType ?? '';
    countsByType[t] = (countsByType[t] ?? 0) + 1;
  }
  const popular = [...published]
    .sort((a, b) => (b.questionCount ?? 0) - (a.questionCount ?? 0))
    .slice(0, 8)
    .map((b) => ({
      id: b.id,
      title: b.title,
      classLevel: b.classLevel,
      department: b.department,
      subject: b.subject,
    }));
  return {
    kind: 'home',
    path,
    countsByType,
    honoursCount: published.filter((b) => b.educationType === 'Higher' && b.program === 'Honours').length,
    mastersCount: published.filter((b) => /master/i.test(b.program ?? '')).length,
    totalCount: published.length,
    popular,
  };
}
/** Rewrite bare internal hrefs in rendered HTML to /{lang}/... .
 *  Only the segments in LINK_REWRITE_SEGMENTS are rewritten; asset
 *  paths and already-prefixed hrefs are untouched. */
export function rewriteInternalHrefs(html, lang) {
  const seg = LINK_REWRITE_SEGMENTS.join('|');
  return html
    .replace(new RegExp(`href="/(${seg})(?=/|"|\\?|#)`, 'g'), `href="/${lang}/$1`)
    .replace(/href="\/"/g, `href="/${lang}"`);
}

/** Sitemap: one <loc> per indexable locale, with reciprocal
 *  hreflang (21 Dec 2026, lane E — see buildSitemapXml). */
/** Parse slug -> verifiedDate pairs from a TS data file's text. Each
 *  entry's date is searched only inside its own object segment (from
 *  its slug to the next entry's slug), so a missing date can never
 *  borrow the next entry's. Returns a Map; malformed dates are dropped. */
export function parseSlugVerifiedDates(text) {
  const out = new Map();
  const slugRe = /\bslug:\s*'([^']+)'/g;
  const slugs = [...text.matchAll(slugRe)];
  for (let i = 0; i < slugs.length; i += 1) {
    const start = slugs[i].index;
    const end = i + 1 < slugs.length ? slugs[i + 1].index : text.length;
    const m = /\bverifiedDate:\s*'(\d{4}-\d{2}-\d{2})'/.exec(text.slice(start, end));
    if (m) out.set(slugs[i][1], m[1]);
  }
  return out;
}

/** Real per-URL <lastmod> dates, only where the data carries one:
 *  news items and answers each store a verifiedDate (the date the
 *  content was last checked against its source). Dictionary, tools
 *  and convert pages share bulk data files with no per-page date, so
 *  they get NO lastmod — never the build date (F7, 8 Dec 2026: stamping
 *  every URL "today" on each build is a false freshness signal).
 *  Keys are bare paths (/news/<slug>, /answers/<slug>). */
export function loadSitemapLastmods(root) {
  const out = new Map();
  const libDir = join(root, 'src', 'lib');
  const newsFile = join(libDir, 'news.ts');
  if (existsSync(newsFile)) {
    for (const [slug, date] of parseSlugVerifiedDates(readFileSync(newsFile, 'utf8'))) {
      out.set(`/news/${slug}`, date);
    }
  }
  if (existsSync(libDir)) {
    for (const name of readdirSync(libDir)) {
      if (!/^verifiedAnswers.*\.ts$/.test(name)) continue;
      for (const [slug, date] of parseSlugVerifiedDates(readFileSync(join(libDir, name), 'utf8'))) {
        out.set(`/answers/${slug}`, date);
      }
    }
  }
  return out;
}

/** Expand one entry per bare path ({ loc: bnUrl, bn, en?, es?,
 *  lastmod? } — locale keys present ONLY for locales the page is
 *  indexable in, see indexableLangsForPath) into one entry per
 *  indexable locale (21 Dec 2026, lane E). Google's hreflang-sitemap
 *  guidance lists EACH language version as its own <url>, every one
 *  carrying the full alternate set including itself; listing only
 *  the /bn version as <loc> left /en discoverable only as an
 *  alternate annotation. This is not duplicate submission: the en
 *  URL is already indexable, self-canonical and advertised as the
 *  hreflang alternate + x-default — the <loc> only makes its
 *  discovery explicit. Noindexed locales never reach this function
 *  (no locale key), so they gain neither a <loc> nor an alternate.
 *  Locs are deduped across the whole sitemap, so a caller passing
 *  an already-expanded or duplicated entry cannot emit a URL twice.
 *  Entries stay grouped by bare path (bn, en, es adjacent). */
export function expandSitemapEntries(urls) {
  const seenLocs = new Set();
  const expanded = [];
  for (const u of urls) {
    const langs = PHASED_LANGS.filter((l) => typeof u[l] === 'string' && u[l]);
    // No locale keys (defensive; main() always sets at least bn):
    // fall back to the entry's own loc as the sole version.
    const versions = langs.length > 0 ? langs.map((l) => u[l]) : [u.loc];
    for (const loc of versions) {
      if (!loc || seenLocs.has(loc)) continue;
      seenLocs.add(loc);
      expanded.push({ ...u, loc });
    }
  }
  return expanded;
}

export function buildSitemapXml(urls) {
  // F7 (8 Dec 2026), refined 21 Dec 2026: <lastmod> is emitted ONLY
  // for entries carrying a real verifiedDate from the data (news +
  // answers, see loadSitemapLastmods). Every other URL omits it
  // rather than claiming the build date as a freshness signal. The
  // same verifiedDate rides on every locale version of the page —
  // it dates the content, not the translation.
  const escapeXml = (s) =>
    String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const entries = expandSitemapEntries(urls)
    .map((u) => {
      const langs = PHASED_LANGS.filter((l) => typeof u[l] === 'string' && u[l]);
      const alternates = langs
        .map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${escapeXml(u[l])}" />\n`)
        .join('');
      const lastmod = /^\d{4}-\d{2}-\d{2}$/.test(u.lastmod ?? '')
        ? `    <lastmod>${u.lastmod}</lastmod>\n`
        : '';
      return (
        `  <url>\n    <loc>${escapeXml(u.loc)}</loc>\n` +
        lastmod +
        alternates +
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(u.en ?? u.bn ?? u.loc)}" />\n  </url>`
      );
    })
    .join('\n');
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
    `${entries}\n</urlset>\n`
  );
}

/** Hybrid silo sitemaps (22 Dec 2026; deduped 23 Dec 2026):
 *  sitemap-tools.xml carries every tool entry and sitemap-bd.xml
 *  every non-tool entry (both locales, hreflang intact in each —
 *  "bd" is the Bangladesh/content silo, not bn-only; filtering it
 *  to bn locs would drop the en twins from submission). The two
 *  partition the full set with no overlap, so sitemap-index.xml
 *  lists ONLY those two: listing the union sitemap.xml as well
 *  submitted every URL twice. sitemap.xml is still generated
 *  (main() writes it) so any legacy Search Console submission of
 *  it keeps working, but nothing advertises it any more. */
export function splitSitemapUrls(urls) {
  const isTool = (u) => /\/(?:bn|en)\/tools(?:\/|$)/.test(u.loc ?? '');
  return {
    tools: urls.filter(isTool),
    bd: urls.filter((u) => !isTool(u)),
  };
}

export function buildSitemapIndexXml() {
  const names = ['sitemap-tools.xml', 'sitemap-bd.xml'];
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    names.map((n) => `  <sitemap>\n    <loc>https://eduvelto.com/${n}</loc>\n  </sitemap>`).join('\n') +
    `\n</sitemapindex>\n`
  );
}

export function buildRobotsTxt() {
  return (
    `# Eduvelto robots.txt — GENERATED by scripts/prerender.mjs (Phase 1, 25 Nov 2026).\n` +
    `# Public pages are crawlable under /bn/ and /en/ only (owner order\n` +
    `# 22 Dec 2026); removed-locale URLs 301 to English. /books/ is deliberately\n` +
    `# NOT disallowed — book pages are prerendered but currently carry\n` +
    `# noindex, follow (AdSense thin-cluster decision, 19 Dec 2026), so\n` +
    `# crawlers must be able to fetch them to see that signal.\n` +
    `# Login-gated, admin and noindex routes stay disallowed — EXCEPT\n` +
    `# /login and /register (Slice D, 18 Dec 2026): they are crawlable\n` +
    `# so crawlers can SEE their noindex header/meta (a disallowed URL\n` +
    `# can still be indexed URL-only; the noindex is never read).\n` +
    `\nUser-agent: *\nAllow: /\n` +
    `Disallow: /app/\nDisallow: /admin\nDisallow: /ceo\n` +
    `Disallow: /profile\nDisallow: /dashboard\nDisallow: /student\nDisallow: /teacher\nDisallow: /guardian\n` +
    `Disallow: /jobs/dashboard\nDisallow: /admissions/dashboard\nDisallow: /social\nDisallow: /skills\n` +
    `Disallow: /exam\nDisallow: /routine\nDisallow: /progress\nDisallow: /directory\nDisallow: /quiz/\n` +
    `Disallow: /lessons/\nDisallow: /subjects/\nDisallow: /search\nDisallow: /bn/search\nDisallow: /en/search\n` +
    `Disallow: /ai-teacher\nDisallow: /bn/ai-teacher\nDisallow: /en/ai-teacher\n` +
    `Disallow: /offline\nDisallow: /my-orders\nDisallow: /bn/my-orders\nDisallow: /en/my-orders\n` +
    // 16 Dec 2026: bare disallows do not match /{bn,en}/... (robots
    // is prefix-from-root), so the lang-prefixed login-gated routes
    // relied on client noindex only. None is in the sitemap.
    `Disallow: /bn/exam\nDisallow: /en/exam\nDisallow: /bn/progress\nDisallow: /en/progress\n` +
    `Disallow: /bn/quiz/\nDisallow: /en/quiz/\nDisallow: /bn/lessons/\nDisallow: /en/lessons/\n` +
    `Disallow: /bn/subjects/\nDisallow: /en/subjects/\nDisallow: /bn/profile\nDisallow: /en/profile\n` +
    `Disallow: /bn/dashboard\nDisallow: /en/dashboard\nDisallow: /bn/student\nDisallow: /en/student\n` +
    `Disallow: /bn/teacher\nDisallow: /en/teacher\nDisallow: /bn/guardian\nDisallow: /en/guardian\n` +
    `Disallow: /bn/social\nDisallow: /en/social\nDisallow: /bn/skills\nDisallow: /en/skills\n` +
    `Disallow: /bn/routine\nDisallow: /en/routine\nDisallow: /bn/directory\nDisallow: /en/directory\n` +
    // /{bn,en}/login + /{bn,en}/register intentionally NOT disallowed
    // (Slice D) — crawlable + noindex, same as the bare forms above.
    `Disallow: /bn/offline\nDisallow: /en/offline\nDisallow: /bn/jobs/dashboard\nDisallow: /en/jobs/dashboard\n` +
    `Disallow: /bn/admissions/dashboard\nDisallow: /en/admissions/dashboard\n` +
    // Only the index is advertised (23 Dec 2026): it already lists
    // tools + bd, and naming the children (or the union
    // sitemap.xml) here submitted every URL twice.
    `\nSitemap: https://eduvelto.com/sitemap-index.xml\n`
  );
}

// ---------------------------------------------------------------------------
// Rendering.
// ---------------------------------------------------------------------------

/** Strip the shell's static SEO tags from <head> so the rendered
 *  helmet tags are the only title/meta/canonical/hreflang/OG tags.
 *  Static tags that are NOT SEO (charset, viewport, icons, fonts,
 *  theme-color, adsense-account, inline style) are kept. */
export function stripShellSeo(headInner) {
  return headInner
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/<meta name="description"[^>]*>/, '')
    .replace(/<meta property="og:[^>]*>/g, '')
    .replace(/<meta name="twitter:[^>]*>/g, '')
    .replace(/<link rel="canonical"[^>]*>/, '')
    .replace(/<link rel="alternate" hreflang="[^"]*"[^>]*>/g, '');
}

/** Dictionary word pages are served by the Pages Function, not as
 *  prerendered files (15 Dec 2026): complete words passed ~6,100, so
 *  bn+en word HTML alone was 12,244 files and dist crossed
 *  Cloudflare Pages' 20,000-file deployment limit — every build
 *  from dictionary batch 207 on failed validation and production
 *  silently stayed on batch 206. The prerender now writes ONE
 *  dist/dictionary-words.json (slug -> [word, pos, def, bn, example,
 *  ipa, thinFlag]) plus ONE dist/dictionary-shell.html with
 *  <!--DICT_HEAD--> / <!--DICT_BODY--> markers; functions/[[path]].js
 *  injects the same title/meta/canonical/hreflang/JSON-LD the SSR
 *  helmet produced, plus a visible meaning block, per request.
 *  Sitemap membership is unchanged (complete words only). */
export function dictionarySlugOf(word) {
  return String(word ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function buildDictionaryWordsData(words, noindexSlugs, enrichment = null) {
  const data = {};
  for (const entry of words) {
    const slug = dictionarySlugOf(entry.w);
    if (!slug || data[slug]) continue;
    const noindex = noindexSlugs.has(slug);
    data[slug] = [
      String(entry.w ?? ''),
      String(entry.pos ?? ''),
      String(entry.def ?? ''),
      String(entry.bn ?? ''),
      String(entry.ex ?? ''),
      String(entry.ipa ?? ''),
      // entry[6] = noindex flag: 1 for every non-core word (thin +
      // weak/incomplete, owner cut 19 Dec 2026), 0 for core words.
      noindex ? 1 : 0,
      // entry[7] = static enrichment for CORE words only (AdSense
      // audit Part B blocker 3, 19 Dec 2026): the CEFR level,
      // synonyms/antonyms, Bangla example translation, word family
      // and collocations that already exist in the dictionary data
      // files rendered only after JS, so crawlers saw a ~58-word
      // template. The Function now renders them into the static
      // body. Shape: [cefr, [[syn, bnSense], ...], [[ant, bnSense],
      // ...], bnExample, [familyForm, ...], [collocation, ...],
      // ex2, ex2Bn, usageBn, [[related, bnSense], ...]] — ex2..usageBn
      // are the Stage A
      // second example + Bangla translation + usage note from
      // enrichment-batch-*.json (quality-v7, 20 Dec 2026; before
      // this they rendered only in the React card, so no-JS
      // crawlers never saw them).
      // Null for non-core words (noindex tail; keeps the JSON lean).
      !noindex && enrichment ? (enrichment.get(slug) ?? null) : null,
    ];
  }
  return data;
}

/** Load dictionary enrichment records (synonyms, Bangla examples,
 *  CEFR, word family, collocations) from the batch JSONs under
 *  src/lib/dictionary/ and build the per-slug enrichment tuples
 *  buildDictionaryWordsData embeds for core words. First record
 *  per word wins (same rule as the client loaders). Synonym /
 *  antonym Bangla senses come from the seed entries themselves -
 *  nothing is invented; a synonym with no seed entry carries an
 *  empty sense. */
export function buildDictionaryEnrichment(root, words) {
  const dictDir = join(root, 'src/lib/dictionary');
  const load = (prefix, lastWins = false) => {
    const map = new Map();
    // Numeric batch order, NOT lexicographic: 'synonyms-batch-156.json'
    // sorts before 'synonyms-batch-16.json' as a string, so with
    // last-wins the old empty records in batches 16-99 overwrote the
    // batch-156 depth overlay for 114 core words in static HTML
    // (21 Dec 2026 lane1 audit; client + thin-words generator were
    // already numeric, so only prerendered HTML was wrong).
    const batchNo = (f) => Number(f.match(/-batch-(\d+)\.json$/)?.[1] ?? 0);
    const files = readdirSync(dictDir)
      .filter((f) => f.startsWith(`${prefix}-batch-`) && f.endsWith('.json'))
      .sort((a, b) => batchNo(a) - batchNo(b));
    for (const file of files) {
      for (const row of JSON.parse(readFileSync(join(dictDir, file), 'utf8'))) {
        const key = String(row?.w ?? '').toLowerCase();
        // Synonyms are last-wins (batch 156 depth overlay overrides
        // the 337 empty core records, 21 Dec 2026) — mirrors the
        // client Map in src/lib/dictionarySynonyms.ts so static
        // HTML and the JS page agree. Other overlays stay
        // first-wins (no duplicate records exist there).
        if (key && (lastWins || !map.has(key))) map.set(key, row);
      }
    }
    return map;
  };
  const syn = load('synonyms', true);
  const bnEx = load('bn-examples');
  const cefr = load('cefr');
  const fam = load('word-family');
  const col = load('collocations');
  const stageA = load('enrichment');
  const bnSenseOf = new Map();
  for (const entry of words) {
    const sense = (String(entry.bn ?? '').split(/[;,]/)[0] || '').trim();
    if (sense) bnSenseOf.set(String(entry.w ?? '').toLowerCase(), sense);
  }
  const withSense = (list) =>
    (Array.isArray(list) ? list : [])
      .map((w) => String(w).trim())
      .filter(Boolean)
      .slice(0, 6)
      .map((w) => [w, bnSenseOf.get(w.toLowerCase()) ?? '']);
  const enrichment = new Map();
  for (const entry of words) {
    const key = String(entry.w ?? '').toLowerCase();
    const slug = dictionarySlugOf(entry.w);
    if (!slug || enrichment.has(slug)) continue;
    const tuple = [
      typeof cefr.get(key)?.level === 'string' ? cefr.get(key).level : '',
      withSense(syn.get(key)?.synonyms),
      withSense(syn.get(key)?.antonyms),
      typeof bnEx.get(key)?.bn === 'string' ? bnEx.get(key).bn : '',
      (Array.isArray(fam.get(key)?.forms) ? fam.get(key).forms : []).map(String).slice(0, 6),
      (Array.isArray(col.get(key)?.collocations) ? col.get(key).collocations : []).map(String).slice(0, 6),
      typeof stageA.get(key)?.ex2 === 'string' ? stageA.get(key).ex2 : '',
      typeof stageA.get(key)?.ex2Bn === 'string' ? stageA.get(key).ex2Bn : '',
      typeof stageA.get(key)?.usageBn === 'string' ? stageA.get(key).usageBn : '',
      // tuple[9] = curated related words (synonyms batch 156,
      // 21 Dec 2026) for core words with no true synonym.
      withSense(syn.get(key)?.related),
    ];
    if (tuple[0] || tuple[1].length || tuple[2].length || tuple[3] || tuple[4].length || tuple[5].length || tuple[6] || tuple[8] || tuple[9].length) {
      enrichment.set(slug, tuple);
    }
  }
  return enrichment;
}

/** The dictionary shell: the pristine vite template with its static
 *  home SEO stripped and markers where the Function injects the
 *  per-word head + body. The first-paint loader inside #root is
 *  replaced by the body marker (React replaces #root on boot, as
 *  with every prerendered page). */
export function buildDictionaryShell(template) {
  const headStart = template.indexOf('<head>');
  const headEnd = template.indexOf('</head>');
  const rootMarker = '<div id="root">';
  const rootStart = template.indexOf(rootMarker);
  const rootCloseMarker = '</div>\n    <script>';
  const rootClose = template.indexOf(rootCloseMarker, rootStart);
  if (headStart === -1 || headEnd === -1 || rootStart === -1 || rootClose === -1) {
    throw new Error('dictionary shell: template shape changed');
  }
  const headInner = stripShellSeo(template.slice(headStart + '<head>'.length, headEnd));
  let out =
    template.slice(0, headStart + '<head>'.length) +
    headInner +
    '\n    <!--DICT_HEAD-->\n  ' +
    template.slice(headEnd);
  const outRootStart = out.indexOf(rootMarker);
  const outRootClose = out.indexOf(rootCloseMarker, outRootStart);
  out =
    out.slice(0, outRootStart + rootMarker.length) +
    '\n<!--DICT_BODY-->\n    ' +
    out.slice(outRootClose);
  return out;
}

/** The clean not-found shell (Phase 3.1, 18 Dec 2026):
 *  dist/not-found-shell.html — the vite template with ALL home SEO
 *  stripped (no canonical, no hreflang, no Open Graph/Twitter, no
 *  JSON-LD, no description) plus a not-found title and robots
 *  noindex. The Pages Function serves it with HTTP 404 for
 *  unknown routes and unknown dictionary words, so a junk URL
 *  never carries the homepage's canonical/OG identity. The body
 *  and scripts stay, so the SPA still boots and renders the
 *  branded NotFoundPage. Head comments are stripped too — several
 *  mention canonical/hreflang and would read as leftover SEO. */
export function buildNotFoundShell(template) {
  const headStart = template.indexOf('<head>');
  const headEnd = template.indexOf('</head>');
  if (headStart === -1 || headEnd === -1) {
    throw new Error('not-found shell: template shape changed');
  }
  const headInner = stripShellSeo(template.slice(headStart + '<head>'.length, headEnd))
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '')
    .replace(/<meta name="robots"[^>]*>/g, '');
  return (
    template.slice(0, headStart + '<head>'.length) +
    headInner +
    '\n    <title>Page not found — Eduvelto</title>' +
    '\n    <meta name="robots" content="noindex, nofollow" />\n  ' +
    template.slice(headEnd)
  );
}

function writeFile(outDir, relPath, content) {
  const full = join(outDir, relPath);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content, 'utf8');
}

function parseArgs(argv) {
  const args = { booksFile: process.env.PRERENDER_BOOKS_FILE ?? null, live: false, project: DEFAULT_PROJECT_ID, dist: 'dist', distSsr: 'dist-ssr' };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--books-file') args.booksFile = argv[++i];
    else if (argv[i] === '--live') args.live = true;
    else if (argv[i] === '--project') args.project = argv[++i];
    else if (argv[i] === '--dist') args.dist = argv[++i];
    else if (argv[i] === '--dist-ssr') args.distSsr = argv[++i];
  }
  return args;
}

/**
 * Memory workaround (1 Dec 2026): the SSR render loop's heap grows
 * ~7 MB per rendered page, so a full run needs ~3.5 GB of V8 heap —
 * more than the 6 GB sandbox cell holds alongside a 2.7 GB Whisper
 * transcription running at the same time (three kernel-OOM kills on
 * 1 Dec evening, plus one JS-heap OOM at a 2 GB cap). PRERENDER_SLICE
 * ("0/2" / "1/2") renders only that slice of the pages per run; the
 * sitemap, robots.txt, index.html and book-search-index are still
 * written IN FULL by every run (they derive from the path lists, not
 * from renders), so two slice runs produce exactly the dist/ a full
 * run would. Unset = today's behaviour, unchanged.
 */
function parseSlice(raw) {
  if (!raw) return null;
  const m = /^(\d+)\/(\d+)$/.exec(raw.trim());
  if (!m) throw new Error(`PRERENDER_SLICE must look like "0/2", got ${JSON.stringify(raw)}`);
  const at = Number(m[1]);
  const of = Number(m[2]);
  if (of < 1 || at >= of) throw new Error(`PRERENDER_SLICE out of range: ${JSON.stringify(raw)}`);
  return { at, of };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const root = process.cwd();
  const distDir = join(root, args.dist);
  const distSsrDir = join(root, args.distSsr);
  const templatePath = join(distDir, 'index.html');
  const ssrEntryPath = join(distSsrDir, 'entry-server.js');
  if (!existsSync(templatePath)) throw new Error(`dist template missing: ${templatePath} — run 'npm run build' first.`);
  if (!existsSync(ssrEntryPath)) throw new Error(`SSR bundle missing: ${ssrEntryPath} — run 'vite build --ssr src/entry-server.tsx --outDir dist-ssr' first.`);

  // --- Book data (exactly one source; the script refuses to guess) ---
  let books;
  let booksSource;
  let fixtureRaw = null;
  if (args.booksFile) {
    fixtureRaw = JSON.parse(readFileSync(args.booksFile, 'utf8'));
    const { books: list, skipped } = normalizeBooksFixture(fixtureRaw);
    books = list;
    booksSource = `fixture ${args.booksFile} (skipped ${skipped} docs without id/title)`;
  } else if (args.live) {
    books = await fetchBooksFromRest(args.project);
    booksSource = `live Firestore REST (project ${args.project})`;
  } else {
    throw new Error(
      'No book source given. Use --books-file <path> (local fixture — required while live Firestore is 429-limited) or --live (Firestore REST).',
    );
  }
  console.log(`Books: ${books.length} (${booksSource})`);
  // P0-2 guard: an empty book list would prerender an empty home
  // payload ("0 books" rendered as fact) and empty book pages — fail
  // loudly instead, per the script's never-write-partial-pages rule.
  if (books.length === 0) {
    throw new Error('No books loaded — refusing to prerender with an empty book list (check the fixture path or the --live quota).');
  }

  // --- Chapters (Phase 2b: __INITIAL_DATA__ book payloads, same
  // source as the books — never a second source of truth) ---
  let chapters = [];
  if (fixtureRaw) {
    const { chapters: list, skipped: chSkipped } = normalizeChaptersFixture(fixtureRaw);
    chapters = list;
    console.log(`Chapters: ${chapters.length} (skipped ${chSkipped} docs without id/bookId/title)`);
  } else if (args.live) {
    chapters = await fetchChaptersFromRest(args.project);
    console.log(`Chapters: ${chapters.length} (live REST)`);
  }

  // Preview chapters per book (Published + isPreview only — the only
  // chapters a signed-out visitor may see, so the only ones a book
  // payload may carry). The 24 Nov fixture carries NO isPreview
  // flags (verified 25 Nov 2026), so guest payloads honestly carry
  // zero chapters until the loader sets isPreview on live rows.
  const previewByBook = previewChaptersByBook(chapters);
  const previewTotal = [...previewByBook.values()].reduce((s, l) => s + l.length, 0);
  console.log(`Preview chapters in payloads: ${previewTotal}`);

  // --- Guide coverage check (warn, never fail the build on it) ---
  // The guide slugs/paths live in src/lib/publicGuideMeta.ts since
  // the 25 Nov 2026 entry-chunk split (publicGuides.ts is only the
  // join now — reading it here would find 0 paths).
  try {
    const guideSource = readFileSync(join(root, 'src/lib/publicGuideMeta.ts'), 'utf8');
    const guidePaths = getGuidePaths(guideSource);
    const missing = guidePaths.filter((p) => !PRERENDER_STATIC_PATHS.includes(p));
    if (missing.length > 0) console.warn(`WARN: ${missing.length} guide(s) not in PRERENDER_STATIC_PATHS: ${missing.join(', ')}`);
    else console.log(`Guides: ${guidePaths.length} paths, all covered by PRERENDER_STATIC_PATHS`);
  } catch (err) {
    console.warn(`WARN: could not verify guide coverage: ${err.message}`);
  }

  // --- Academic practice paths (Education Hub, 26 Nov 2026) ---
  // Derived from the verified Academic pool (the per-subject pool
  // files in src/lib/publicAcademic*.ts) — hub + subject + chapter
  // paths. They join the static-pages loop below, so they are
  // prerendered + sitemapped like every other public page. The file
  // list is SCANNED, never hardcoded: the six Class 6 subject files
  // (BanglaGrammar, MathDepth, ScienceDepth, Ict, Agriculture,
  // HomeScience) were silently missed by the old hardcoded 6-file
  // list, so their 68 paths were neither prerendered nor sitemapped.
  // A future verified batch adds its paths automatically.
  // publicAcademic.ts itself is skipped — it is the combined
  // re-export, and its triples are already in the per-subject files.
  // The CQ pool files (publicAcademicCq*.ts) are skipped too —
  // Education Hub chapter practice is MCQ-only; CQ practice is a
  // separate future task, so CQ-only chapters get no Hub path.
  let academicPracticePaths = [];
  try {
    const academicFiles = readdirSync(join(root, 'src/lib'))
      .filter(
        (f) =>
          f.startsWith('publicAcademic') &&
          !f.startsWith('publicAcademicCq') &&
          f.endsWith('.ts') &&
          f !== 'publicAcademic.ts' &&
          // Derived chapters lookup (6 Dec 2026, performance split) —
          // not a pool file; its chapters are already in the files above.
          f !== 'publicAcademicChaptersSlim.ts',
      )
      .sort();
    const academicSource = academicFiles
      .map((f) => readFileSync(join(root, 'src/lib', f), 'utf8'))
      .join('\n');
    academicPracticePaths = getAcademicPracticePaths(academicSource);
    console.log(`Academic practice: ${academicPracticePaths.length} paths (hub + subjects + chapters)`);
  } catch (err) {
    console.warn(`WARN: could not derive Academic practice paths: ${err.message}`);
  }

  // F1 (8 Dec 2026) + AdSense P0 (19 Dec 2026): ALL learn-practice
  // CHAPTER pages leave the sitemap (mirrors the noindex in
  // src/lib/seo.ts). The questions are login-gated, so the public
  // static HTML is a ~30-word title + login wall — hundreds of
  // near-identical thin pages. Hub + subject listing pages stay.
  // Path shape mirrors getAcademicPracticePaths, including its class
  // mirrors (class-9 -> class-10, class-11 -> class-12).
  const thinPracticePaths = new Set();
  try {
    const slimSource = readFileSync(join(root, 'src/lib/publicAcademicChaptersSlim.ts'), 'utf8');
    for (const m of slimSource.matchAll(/id:\s*'([^']+)',\s*classId:\s*'([^']+)',\s*subjectId:\s*'([^']+)'[\s\S]*?questionCount:\s*(\d+)/g)) {
      const [, chapterId, classId, subjectId] = m;
      thinPracticePaths.add(`/learn/practice/${classId}/${subjectId}/${chapterId}`);
      if (classId === 'class-9') thinPracticePaths.add(`/learn/practice/class-10/${subjectId}/${chapterId}`);
      if (classId === 'class-11') thinPracticePaths.add(`/learn/practice/class-12/${subjectId}/${chapterId}`);
    }
    console.log(`Practice chapter pages (sitemap-excluded, noindex): ${thinPracticePaths.size} paths`);
  } catch (err) {
    console.warn(`WARN: could not derive thin practice paths: ${err.message}`);
  }

  // --- Tool paths (100-tools project, 26 Nov 2026) ---
  // Derived from the toolsMeta source of truth (src/lib/toolsMeta.ts)
  // — hub + one path per tool. They join the static-pages loop below,
  // so they are prerendered + sitemapped like every other public page.
  // A future tool adds its path automatically — no prerender-list
  // edit per tool.
  let toolPaths = [];
  try {
    const toolsSource = readFileSync(join(root, 'src/lib/toolsMeta.ts'), 'utf8');
    toolPaths = getToolPaths(toolsSource);
    console.log(`Tools: ${toolPaths.length} paths (hub + tools)`);
  } catch (err) {
    console.warn(`WARN: could not derive tool paths: ${err.message}`);
  }
  // --- Practice-group paths (Question SEO Phase B, 4 Dec 2026) ---
  // Derived from the committed practice-group table
  // (src/lib/practiceGroupSeo.ts) — one page per group. They join
  // the static-pages loop below, so they are prerendered + sitemapped
  // like every other public page. A future group adds its pages
  // automatically — no prerender-list edit per group. No question
  // content goes into __INITIAL_DATA__ (standing rule in the header
  // above: never lesson/question content) — the questions still load
  // client-side via chunk fetch, as today.
  let practiceGroupPaths = [];
  try {
    const practiceGroupSource = readFileSync(join(root, 'src/lib/practiceGroupSeo.ts'), 'utf8');
    practiceGroupPaths = getPracticeGroupPaths(practiceGroupSource);
    console.log(`Practice groups: ${practiceGroupPaths.length} paths (sitemap-excluded, noindex — AdSense audit Part B, 19 Dec 2026)`);
  } catch (err) {
    console.warn(`WARN: could not derive practice-group paths: ${err.message}`);
  }
  // --- Opportunity detail paths (23 Dec 2026) ---
  // Derived from the seed + guide sources (getOpportunityDetailPaths
  // above): only valid indexable listings (Published, verified,
  // open/rolling, guide-enriched) are prerendered + sitemapped.
  // Closed / unknown-deadline / thin listings stay live on the hub.
  let opportunityPaths = [];
  try {
    const { paths, excluded } = getOpportunityDetailPaths(
      readFileSync(join(root, 'src/lib/opportunitySeed.ts'), 'utf8'),
      [
        [readFileSync(join(root, 'src/lib/thinRemainingLane3Guides.ts'), 'utf8'), 'OPPORTUNITY_GUIDES'],
        [readFileSync(join(root, 'src/lib/thinBorderline20261222.ts'), 'utf8'), 'OPPORTUNITY_BORDERLINE_GUIDES'],
      ],
    );
    opportunityPaths = paths;
    const byReason = {};
    for (const e of excluded) byReason[e.reason] = (byReason[e.reason] ?? 0) + 1;
    console.log(`Opportunities: ${paths.length} indexable detail paths prerendered + sitemapped, ${excluded.length} excluded (${Object.entries(byReason).map(([r, n]) => `${r} ${n}`).join(', ')})`);
  } catch (err) {
    console.warn(`WARN: could not derive opportunity detail paths: ${err.message}`);
  }
  // --- Converter pair paths (28 Nov 2026, owner safety rule 4;
  //  prerendered since Phase 3.1, 18 Dec 2026) --- Derived from
  //  the lifeConverters source of truth (src/lib/lifeConverters.ts)
  //  — ONLY the genuinely useful pairs (starting from a
  //  commonly-used unit). They join staticPaths below: bn+en HTML
  //  is rendered for each and the sitemap entry comes from the
  //  same loop (count unchanged). A future
  //  unit adds its pairs automatically — no prerender-list edit per
  //  unit. No currency pairs: the site has no live exchange-rate
  //  source.
  let convertPairPaths = [];
  let convertSitemapPathSet = new Set();
  try {
    const convertersSource = readFileSync(join(root, 'src/lib/lifeConverters.ts'), 'utf8');
    // 20 Dec 2026 (accel-v7 lane2): prerender ALL 244 pairs so the
    // 92 long-tail pairs stop serving the /bn home shell; the
    // sitemap still lists only the 74 enriched subset (excluded below).
    convertPairPaths = getAllConvertPairPaths(convertersSource);
    convertSitemapPathSet = new Set(getConvertPairPaths(convertersSource));
    console.log(`Convert pairs: ${convertPairPaths.length} prerendered, ${convertSitemapPathSet.size} in sitemap, ${convertPairPaths.length - convertSitemapPathSet.size} noindex long-tail`);
  } catch (err) {
    console.warn(`WARN: could not derive convert pair paths: ${err.message}`);
  }

  const practiceGroupPathSet = new Set(practiceGroupPaths);
  // --- Dictionary word paths (World Dictionary, 30 Nov 2026;
  // Batch 02 expansion, 1 Dec 2026; Batch 03 expansion, 1 Dec 2026;
  // Batch 04 expansion, 1 Dec 2026) ---
  // Derived from the word batch JSONs — ALL 6,795 word pages
  // (DICTIONARY_PRERENDER_LIMIT, owner decision 7 Dec 2026) join the
  // static-paths loop. Only COMPLETE words are RENDERED (coordinator #13,
  // 7 Dec 2026 — Cloudflare 20,000-file limit + slice OOM, see the
  // DICTIONARY_PRERENDER_LIMIT comment) and only complete words join
  // the sitemap (F1, 8 Dec 2026): thin words are NOT in the sitemap
  // and render client-side with robots noindex. A future batch adds
  // its pages by adding its file to this list — no prerender-list
  // edit per word.
  let dictionaryWordPaths = [];
  let dictionaryWordEntries = [];
  let thinDictionarySlugs = new Set();
  let noindexDictionarySlugs = new Set();
  try {
    const wordsJson = [
      ...JSON.parse(readFileSync(join(root, 'src/lib/dictionary/words-batch-01.json'), 'utf8')),
      ...JSON.parse(readFileSync(join(root, 'src/lib/dictionary/words-batch-02.json'), 'utf8')),
      ...JSON.parse(readFileSync(join(root, 'src/lib/dictionary/words-batch-03.json'), 'utf8')),
      ...JSON.parse(readFileSync(join(root, 'src/lib/dictionary/words-batch-04.json'), 'utf8')),
      ...JSON.parse(readFileSync(join(root, 'src/lib/dictionary/words-batch-05.json'), 'utf8')),
      ...JSON.parse(readFileSync(join(root, 'src/lib/dictionary/words-batch-06.json'), 'utf8')),
      ...JSON.parse(readFileSync(join(root, 'src/lib/dictionary/words-batch-07.json'), 'utf8')),
    ];
    dictionaryWordPaths = getDictionaryWordPaths(wordsJson).slice(0, DICTIONARY_PRERENDER_LIMIT);
    dictionaryWordEntries = wordsJson.slice(0, DICTIONARY_PRERENDER_LIMIT);
    console.log(`Dictionary words: ${dictionaryWordPaths.length} paths (prerender cap ${DICTIONARY_PRERENDER_LIMIT} of ${wordsJson.length} words)`);
    const thinWordsSource = readFileSync(join(root, 'src/lib/dictionaryThinWords.ts'), 'utf8');
    thinDictionarySlugs = getThinDictionarySlugs(thinWordsSource);
    const indexableSlugs = getIndexableDictionarySlugs(thinWordsSource);
    noindexDictionarySlugs = new Set(
      dictionaryWordPaths
        .map((p) => p.slice('/dictionary/'.length))
        .filter((slug) => !indexableSlugs.has(slug)),
    );
    console.log(`Dictionary: ${indexableSlugs.size} core word pages in sitemap (owner cut 19 Dec 2026), ${noindexDictionarySlugs.size} non-core word pages live + noindex, follow + out of sitemap (${thinDictionarySlugs.size} of them thin)`);
  } catch (err) {
    console.warn(`WARN: could not derive dictionary word paths: ${err.message}`);
  }

  // Phase 3.1 (18 Dec 2026): convert pair pages (74 sitemap) are
  // PRERENDERED like every other static path — they join
  // staticPaths, so the loop below renders bn+en HTML and pushes
  // their sitemap entries. The old sitemap-only push is removed,
  // so the sitemap count is unchanged.
  // academicPracticePaths intentionally NOT spread (22 Dec 2026):
  // class-wise practice pages are removed and 301 to admissions, so
  // they must not be prerendered or sitemapped. The derivation above
  // stays for the backup note / possible future restore.
  const staticPaths = [...PRERENDER_STATIC_PATHS, ...toolPaths, ...dictionaryWordPaths, ...practiceGroupPaths, ...convertPairPaths, ...opportunityPaths];
  const dictionaryWordPathSet = new Set(dictionaryWordPaths);
  const slice = parseSlice(process.env.PRERENDER_SLICE);
  const inSlice = (i) => !slice || i % slice.of === slice.at;
  if (slice) console.log(`Prerender slice ${slice.at}/${slice.of} (memory workaround — sitemap still written in full)`);

  // --- SSR renderer ---
  const { render, ssrReady } = await import(pathToFileURL(ssrEntryPath).href);
  // Phase 2 (16 Dec 2026): resolve preloaded content templates so
  // tool/guide/news/store pages prerender real body, not shell.
  // Jobs/admissions hub templates joined the preload list 17 Dec.
  if (ssrReady) await ssrReady;
  const template = readFileSync(templatePath, 'utf8');
  const rootMarker = '<div id="root">';
  const rootStart = template.indexOf(rootMarker);
  const rootCloseMarker = '</div>\n    <script>';
  const rootClose = template.indexOf(rootCloseMarker, rootStart);
  if (rootStart === -1 || rootClose === -1) throw new Error('dist/index.html template shape changed: cannot locate the #root loader block.');
  const headStart = template.indexOf('<head>');
  const headEnd = template.indexOf('</head>');
  if (headStart === -1 || headEnd === -1) throw new Error('dist/index.html template has no <head> block.');
  const shellHeadInner = template.slice(headStart + '<head>'.length, headEnd);

  let rendered = 0;
  let renderFallbacks = 0;
  const noindexWarnings = [];
  const sitemapUrls = [];
  // A dictionary word can collide with a static tab path (batch 02,
  // 1 Dec 2026: 'academic', 'specialized', 'submit' were both tab paths
  // AND word pages — the static tab route won in React Router, the
  // same collision 'history' had before its tab moved to
  // /dictionary/my-history). Batch 03 moved those three tabs too
  // (/dictionary/academic-dictionary, /dictionary/specialized-dictionaries,
  // /dictionary/submit-word). 'vocabulary' was the remaining collision —
  // its tab moved to /dictionary/my-vocabulary (F2, 8 Dec 2026) — so
  // no word is shadowed any more — but the sitemap must list each URL
  // once, so dedupe by loc here as a safety net anyway.
  const seenSitemapLocs = new Set();
  // Real verifiedDate lastmods for news + answers only (21 Dec 2026).
  const sitemapLastmods = loadSitemapLastmods(root);
  const pushSitemapUrl = (entry) => {
    if (seenSitemapLocs.has(entry.loc)) return;
    seenSitemapLocs.add(entry.loc);
    sitemapUrls.push(entry);
  };

  async function buildPage({ url, lang, headOverride, prependHtml, initialData }) {
    let appHtml = '';
    let helmetHtml = '';
    try {
      let { html, helmet } = render(url, initialData);
      // Phase 2: React.lazy factories run on first render and
      // suspend; after a tick the payload is fulfilled and a second
      // render emits the real H1/body. Only for preloaded content
      // templates (entry-server ssrReady) and only when the first
      // render is shell-only (no H1) — resolved templates render
      // fully first time, so this rarely fires after page one.
      // question-maker joined 18 Dec 2026 (Phase 3 SEO): it
      // prerendered shell-only with no H1 in the static HTML.
      // AdSense P0 (19 Dec 2026): retry EVERY shell-only render, not
      // just the old section allowlist — the first page of each lazy
      // template (trust, class, games, life, services, english-course,
      // answers, books…) prerendered as an 8-word shell
      // while later pages of the same template rendered fully once
      // the chunk resolved. A few short ticks let the lazy import
      // settle; pages that legitimately have no H1 (loading states)
      // simply keep their longest render.
      let unchangedRetries = 0;
      for (let attempt = 0; attempt < 40 && !html.includes('<h1'); attempt += 1) {
        await new Promise((r) => setTimeout(r, 25));
        const retry = render(url, initialData);
        // Accept a retry that gained the real H1 even when it is
        // SHORTER than the shell: the Suspense diagnostic template +
        // fallback can make the shell longer than the real page
        // (measured 19 Dec 2026: /bn/contact shell 18,694 chars vs
        // real 17,393 — the old length-only rule kept the shell).
        if (retry.html.includes('<h1') || retry.html.length > html.length) {
          ({ html, helmet } = retry);
          unchangedRetries = 0;
        } else if ((unchangedRetries += 1) >= 12) break;
      }
      appHtml = stripSuspenseDiagnosticTemplates(html);
      if (helmet) {
        helmetHtml = [helmet.title.toString(), helmet.meta.toString(), helmet.link.toString(), helmet.script.toString()].join('\n    ');
        // Helmet's server string keeps React's hrefLang casing; HTML
        // attribute names are case-insensitive, but static files
        // carry the textbook-lowercase form.
        helmetHtml = helmetHtml.replace(/hrefLang=/g, 'hreflang=');
      }
    } catch (err) {
      renderFallbacks += 1;
      console.warn(`WARN: SSR render failed for ${url}: ${err.message} — writing shell + head only.`);
    }
    const headTags = headOverride ?? helmetHtml;
    // Check the FINAL head: book pages override the fallback helmet
    // head (which carries noindex) with buildBookHead(), so testing
    // helmetHtml here false-positived all 1,218 book pages.
    if (/name="robots" content="noindex/.test(headTags)) noindexWarnings.push(url);
    // A failed render yields no helmet tags at all — then keep the
    // shell's static home head rather than shipping a title-less page.
    const headInner = headTags ? stripShellSeo(shellHeadInner) : shellHeadInner;
    // Homepage LCP: preload the hero WebP (responsive candidates) so
    // discovery does not wait for body parsing (PageSpeed, 16 Dec 2026).
    // Home routes only — other pages must not download the hero.
    const heroPreload = /^\/(bn|en)\/?$/.test(url)
      ? '\n    <link rel="preload" as="image" type="image/webp" fetchpriority="high" imagesrcset="/hero-campus-480.webp 480w, /hero-campus-640.webp 640w, /hero-campus-800.webp 800w, /hero-campus-960.webp 960w, /hero-campus-1200.webp 1200w, /hero-campus.webp 1600w" imagesizes="100vw" />'
      : '';
    let out = template.slice(0, headStart + '<head>'.length) + headInner + '\n    ' + headTags + heroPreload + '\n  ' + template.slice(headEnd);
    out = out.replace(/<html lang="[a-z]+">/, `<html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}">`);
    const rewritten = rewriteInternalHrefs(appHtml, lang);
    const body = (prependHtml ?? '') + rewritten;
    const outRootStart = out.indexOf(rootMarker);
    const outRootClose = out.indexOf(rootCloseMarker, outRootStart);
    out = out.slice(0, outRootStart + rootMarker.length) + '\n' + body + '\n    ' + out.slice(outRootClose);
    // Phase 2b (25 Nov 2026): embed the page's __INITIAL_DATA__
    // payload (JSON data block, CSP-safe) when one was built for
    // this URL — the client reads it first and renders with zero
    // Firestore reads. No payload = normal live fetch, as before.
    if (initialData !== undefined && initialData !== null) {
      out = insertInitialDataScript(out, buildInitialDataScriptTag(initialData));
    }
    return out;
  }

  function outPath(lang, barePath) {
    const clean = barePath.replace(/\/+$/, '') || '/';
    return clean === '/' ? `${lang}/index.html` : `${lang}${clean}/index.html`;
  }

  // --- Static pages (bn/en, or all 8 langs when phased) ---
  // staticPaths = PRERENDER_STATIC_PATHS + the derived Academic
  // practice paths (hub + subjects + chapters) + the derived tool
  // paths (hub + tools) + the derived dictionary word paths
  // (6,795 word pages) + the derived practice-group paths (Question
  // SEO Phase B, 4 Dec 2026) + the converter pair paths (152,
  // prerendered since Phase 3.1 — sitemap entries come from this
  // same loop, so the sitemap count did not change).
  // Thin dictionary word pages are likewise never rendered since
  // coordinator #13 (7 Dec 2026): they are skipped in the render
  // branch below (Cloudflare 20,000-file limit + slice OOM) — and
  // since F1 (8 Dec 2026) they leave the sitemap too (a noindexed
  // page must not be submitted). They render client-side with robots
  // noindex.
  // Phased 8-language rollout (28 Nov 2026): PHASED_BARE_PATHS
  // (homepage, tools hub, /free-quiz, /about, /support, /contact +
  // the top-20 tool pages) render in all 8 PHASED_LANGS; everything
  // else stays bn/en.
  let phasedStatic = 0;
  for (let si = 0; si < staticPaths.length; si += 1) {
    const barePath = staticPaths[si];
    const langs = langsForPath(barePath);
    if (langs.length > LANGS.length) phasedStatic += 1;
    // Slice runs render only their pages; the sitemap entry below is
    // pushed for EVERY path, so each slice run still writes the full
    // sitemap. Thin dictionary word pages are never rendered
    // (coordinator #13, 7 Dec 2026 — Cloudflare file limit + slice
    // OOM): they keep their noindex meta and render client-side, but
    // they leave the sitemap (F1, 8 Dec 2026 — a noindexed page must
    // not be submitted).
    const isThinDictionaryPath =
      barePath.startsWith('/dictionary/') && noindexDictionarySlugs.has(barePath.slice('/dictionary/'.length));
    // 15 Dec 2026: NO dictionary word page is rendered to a file —
    // the Pages Function serves them from dictionary-words.json
    // (20,000-file deployment limit, see buildDictionaryWordsData).
    // Sitemap handling below is unchanged.
    const isDictionaryWordPath = dictionaryWordPathSet.has(barePath);
    if (inSlice(si) && !isThinDictionaryPath && !isDictionaryWordPath) {
      for (const lang of langs) {
        const url = withLangPrefix(barePath, lang);
        // Phase 2b: hub payloads. /books + /library carry page 1 (50
        // books, default filters); /class carries the per-level
        // book/subject counts; / (home) carries the home aggregates
        // (P0-2). Every other static page needs no payload
        // (no client Firestore reads on load) — its data is static or
        // login-gated.
        let initialData;
        if (barePath === '/books' || barePath === '/library') initialData = buildLibraryPayload(url, books);
        else if (barePath === '/class') initialData = buildClassIndexPayload(url, books);
        else if (barePath.startsWith('/class/')) {
          // Class dashboards (19 Dec 2026): seed books + aggregates
          // so the indexable static HTML is the real dashboard, not
          // a loading shell. Unknown slugs get no payload.
          initialData = buildClassDetailPayload(url, barePath.slice('/class/'.length), books) ?? undefined;
        }
        else if (barePath === '/') initialData = buildHomePayload(url, books);
        const page = await buildPage({ url, lang, initialData, prependHtml: buildHubLinksHtml(barePath, lang) });
        writeFile(distDir, outPath(lang, barePath), page);
        rendered += 1;
      }
    }
    // 5 Dec 2026 (locale-noindex build): the sitemap lists ONLY
    // indexable locales (see indexableLangsForPath) — a noindexed
    // locale (mixed language, or a Bangla-only body on an English
    // URL) must not be advertised. 21 Dec 2026 (lane E): each
    // indexable locale also becomes its own <loc> in
    // buildSitemapXml (expandSitemapEntries); the entry pushed here
    // stays one per bare path, keyed by the Bangla canonical.
    // F1 (8 Dec 2026): a noindexed page must not be submitted in the
    // sitemap. Thin dictionary words (isThinDictionaryPath, computed
    // above) and practice chapter pages (19 Dec 2026) stay live and
    // keep their noindex meta — they simply leave the sitemap, and
    // re-enter automatically when enrichment lifts them out of the
    // thin set. Noindex itself is UNCHANGED (src/lib/seo.ts).
    if (!isThinDictionaryPath && !thinPracticePaths.has(barePath) && !practiceGroupPathSet.has(barePath) && !isSitemapExcludedThinPath(barePath) && !SITEMAP_EXCLUDE_PATHS.has(barePath) && !(barePath.startsWith('/convert/') && !convertSitemapPathSet.has(barePath))) {
      const sitemapEntry = { loc: canonicalUrl(barePath, 'bn') };
      const lastmod = sitemapLastmods.get(barePath);
      if (lastmod) sitemapEntry.lastmod = lastmod;
      for (const l of indexableLangsForPath(barePath)) sitemapEntry[l] = canonicalUrl(barePath, l);
      pushSitemapUrl(sitemapEntry);
    }
  }

  // Convert pair sitemap entries are pushed by the static-pages
  // loop above (Phase 3.1: the pairs are prerendered static paths
  // now) — no separate push, so the sitemap count is unchanged.

  // --- Book pages (both langs) ---
  for (let bi = 0; bi < books.length; bi += 1) {
    const book = books[bi];
    if (inSlice(bi)) {
      for (const lang of LANGS) {
        const url = withLangPrefix(`/books/${book.id}`, lang);
        const page = await buildPage({
          url,
          lang,
          headOverride: buildBookHead(book, lang),
          prependHtml: buildBookSummaryHtml(book, lang, previewByBook.get(book.id) ?? []),
          initialData: buildBookPayload(url, book, previewByBook.get(book.id) ?? []),
        });
        writeFile(distDir, outPath(lang, `/books/${book.id}`), page);
        rendered += 1;
      }
    }
    // Book detail pages are noindex, follow + out of the sitemap
    // (AdSense audit Part B blocker 2, 19 Dec 2026) - they stay
    // live and prerendered above; only the submission stops.
    // The /books hub entry comes from the static-pages loop. (No
    // sitemapUrls.push here on purpose; see isSitemapExcludedThinPath.)
  }

  // --- NO dist/404.html (P0-1, 27 Nov 2026): a top-level 404.html
  // disables Cloudflare Pages' native SPA fallback, so unknown paths
  // AND non-prerendered SPA routes (/login, /dashboard, ...) would
  // get the static 404 page instead of the app shell. Unknown paths
  // instead get 200 + the shell + the client NotFoundPage (noindex).
  // The prerender used to write dist/404.html here; that write is
  // removed for the same reason public/404.html was deleted. The
  // noindex fallback head is still built (buildPage of a junk URL)
  // only as a render check — it is not written to disk.

  // --- dist/index.html = the /bn home (root / 301s to /bn in firebase.json) ---
  // Slice runs: /bn home renders in only one slice; the other slice must
  // not fail the whole build when the file is absent (21 Dec 2026).
  if (existsSync(join(distDir, 'bn/index.html'))) {
    copyFileSync(join(distDir, 'bn/index.html'), join(distDir, 'index.html'));
  }

  // --- robots.txt + sitemap.xml ---
  writeFile(distDir, 'robots.txt', buildRobotsTxt());
  writeFile(distDir, 'sitemap.xml', buildSitemapXml(sitemapUrls));
  const siloSitemaps = splitSitemapUrls(sitemapUrls);
  writeFile(distDir, 'sitemap-tools.xml', buildSitemapXml(siloSitemaps.tools));
  writeFile(distDir, 'sitemap-bd.xml', buildSitemapXml(siloSitemaps.bd));
  writeFile(distDir, 'sitemap-index.xml', buildSitemapIndexXml());

  // --- book search index (Phase 4, 25 Nov 2026) ---
  // Regenerated from the SAME book list this run already loaded, so
  // a deploy always serves a fresh index (the committed
  // public/book-search-index.json is only the fallback for a build
  // without prerender). Compact shape only: id + title + subject +
  // classLevel — no chapter/question payloads, nothing login-gated.
  // The fixture books are all Published (verified); the live-REST
  // path returns public books only. Entries sorted by id, like the
  // standalone generator (scripts/build-book-search-index.mjs).
  const searchIndex = {
    version: 1,
    generatedAt: new Date().toISOString(),
    count: books.length,
    entries: books
      .map((b) => ({
        id: b.id,
        title: b.title,
        subject: typeof b.subject === 'string' ? b.subject : '',
        classLevel: typeof b.classLevel === 'string' ? b.classLevel : '',
      }))
      .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)),
  };
  writeFile(distDir, 'book-search-index.json', `${JSON.stringify(searchIndex)}\n`);
  console.log(`Book search index: ${searchIndex.count} entries -> dist/book-search-index.json`);

  // --- dictionary word data + shell (15 Dec 2026) ---
  // One JSON + one shell replace ~12k prerendered word files; the
  // Pages Function injects head/body per word. Written in full by
  // every slice run, like the sitemap.
  const dictionaryEnrichment = buildDictionaryEnrichment(root, dictionaryWordEntries);
  const dictionaryData = buildDictionaryWordsData(dictionaryWordEntries, noindexDictionarySlugs, dictionaryEnrichment);
  writeFile(distDir, 'dictionary-words.json', `${JSON.stringify(dictionaryData)}\n`);
  writeFile(distDir, 'dictionary-shell.html', buildDictionaryShell(template));
  // Clean not-found shell (Phase 3.1): written in full by every
  // slice run, like the dictionary shell.
  writeFile(distDir, 'not-found-shell.html', buildNotFoundShell(template));
  console.log(`Dictionary data: ${Object.keys(dictionaryData).length} words -> dist/dictionary-words.json + dictionary-shell.html`);

  console.log(`Rendered pages: ${rendered} (${staticPaths.length} static paths (${phasedStatic} phased x 8 langs, rest x 2 langs) + ${books.length} books x 2 langs)`);
  console.log(`Sitemap URLs: ${expandSitemapEntries(sitemapUrls).length} locs from ${sitemapUrls.length} bare paths (${phasedStatic} phased rendered x 8 langs; one loc per indexable locale, alternates limited to indexable locales, 21 Dec 2026)`);
  console.log(`SSR render fallbacks (shell + head only): ${renderFallbacks}`);
  if (noindexWarnings.length > 0) {
    console.log(`WARN: ${noindexWarnings.length} prerendered URL(s) carry a noindex head (fallback SEO — check whether they should be indexable):`);
    for (const u of noindexWarnings) console.log(`  noindex: ${u}`);
  }
  console.log('Prerender done.');
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  main().catch((err) => {
    console.error(`prerender FAILED: ${err.message}`);
    process.exit(1);
  });
}
