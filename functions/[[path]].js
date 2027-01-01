// Cloudflare Pages Function — SPA fallback + prerendered pages.
//
// The _redirects file (/* /index.html 200) SHOULD do this, but the first two
// Pages deployments served 404 for /bn, /en and other client-side routes.
// This catch-all Function is the belt-and-braces fallback.
//
// 27 Nov 2026 — prerender shadowing fix: this catch-all used to serve
// /index.html for EVERY extensionless path, which shadowed the prerendered
// per-route HTML (dist/bn/tools/<slug>/index.html, dist/bn/books/<id>/...)
// that `npm run build:pages` writes — Googlebot got the home page for
// every tool/book URL even though the prerendered files were in the
// deployment (verified live: /bn/tools/weather/index.html 308-redirects
// to /bn/tools/weather/, proving the file exists, yet /bn/tools/weather
// served the 28,657-byte home page). Now the Function serves the
// prerendered file for the route when one exists, and falls back to
// /index.html only for genuine client-side routes (dashboard, app, ...).
// 27 Nov 2026 — host unification: www.eduvelto.com, eduvelto.pages.dev
// and www.eduvelto.pages.dev 301 to the apex host (see onRequest) —
// Cloudflare analytics showed the same site split across 3 hosts
// (www 20.57k, pages.dev 2.44k requests), diluting SEO/AdSense.
// 30 Nov 2026 — REAL 404s for unknown/deleted routes (Honours sweep).
// Until now the fallback below served /index.html with HTTP 200 for
// EVERY extensionless path with no prerendered file, so a deleted
// route such as /bn/class/honours-masters returned 200 with the
// homepage shell (soft 404 — Google keeps the dead URL indexed).
// isKnownRoute() below mirrors the client router (src/App.tsx) plus
// the prerender route lists (scripts/prerender.mjs): a path that
// matches no known route pattern gets the same SPA shell body, but
// with status 404 + X-Robots-Tag: noindex, so the React router still
// renders the branded NotFoundPage (which also sets noindex,nofollow
// client-side) while crawlers drop the URL. The check runs AFTER the
// prerender lookup, so a prerendered file always wins, and only when
// no prerender file exists.
//
// KNOWN-ROUTE RULES (conservative — when in doubt, the path is known
// and keeps 200 + shell):
//  - '/' and '/:lang' (home) are known.
//  - A /:lang-prefixed path is known when the bare path is a static
//    App.tsx route, a listed learn/guides slug, or a :param pattern
//    (jobs/:exam[/:tab], jobs/:exam/subjects/:subject[/:topic],
//    admissions/:institution/:unit, library/books/:bookId,
//    books/:bookId/chapters/:chapterId, lessons/:lessonId,
//    tools/:slug, convert/:pair, opportunities/:oppId,
//    smartboard/:boardId, verify/:id, admin/ceo + children).
//    jobs/practice-drafts/:group and admissions/practice-drafts/:group
//    are CLOSED sets (JOB/ADMISSION_PRACTICE_GROUP_SLUGS, Question SEO
//    Phase B, 4 Dec 2026) — unknown group slugs 404 instead of serving
//    the shell. tools/:slug is likewise CLOSED (TOOL_SLUGS, 18 Dec
//    2026) — an unknown tool slug 404s instead of soft-404ing.
//    Params stay OPEN (any slug) — the page itself shows its honest
//    "not built yet" / "not found" state.
//  - Class pages removed (owner order 22 Dec 2026): /class, /class/*
//    and the class-wise /learn/practice[/...] pages 301 to the
//    admissions hub in the same language (bare -> visitor language,
//    removed locale -> English) — see classRedirectTarget() and the
//    block in handleRequest. They are NOT known routes any more.
//  - A BARE (unprefixed) path is known when a top-level App.tsx route
//    matches it: the LegacyRedirect families (/admissions/*,
//    /jobs/*, /learn/*, /opportunities/*, /library/*, /books/*,
//    /lessons/*, /health/*, /life/*, /tools/* — any depth, the client
//    redirects to /bn/...), the alias routes (/bcs, /bank, /primary,
//    /ntrca, /admission, /guides, /support, ...), and the app/auth
//    routes (/login, /register, /profile, /dashboard, /student,
//    /teacher, /guardian, /directory, /subjects/:subjectId,
//    /quiz/:quizId[/result/:attemptId], /admin/*, /ceo/*,
//    /exam, /free-quiz, /verify/:id, /mock-exam, /live-exam,
//    /routine, /progress, /social, /embed/:slug, /offline).
//    Bare URLs with NO top-level route (e.g. /pricing, /store,
//    /question-paper-generator — lang-prefixed only, no bare route)
//    already rendered the client-side NotFoundPage today, so they
//    404 here too instead of soft-404ing.
//  - An unsupported first segment (e.g. /xx/tools, /foobar) is
//    unknown unless it matches a bare route above — LangLayout would
//    only redirect it to /bn/<same-path>, which 404s as well.
// 30 Nov 2026 (§3 static-first): public/_routes.json excludes
// static-asset requests (/*.js, /*.css, /*.html, /assets/*, …)
// from invoking this Function at all — Pages serves them straight
// from the asset store, so a page load's ~dozens of asset requests
// no longer each pay a Function invocation that would only call
// context.next(). Extensionless page routes, /api/* and
// /speedtest-upload still invoke the Function (they MUST: the
// prerender lookup, SPA fallback, real 404s, host unification,
// geo-lang redirect and tool redirects all live here). One
// accepted trade-off: a DIRECT .html URL on www/pages.dev no
// longer 301s to the apex host (nobody links .html URLs —
// canonical URLs are extensionless and still redirect).
const SUPPORTED_LANGS = new Set(['bn', 'en']);
// Site locales removed by owner order 22 Dec 2026 (Bangla + English
// only): old /hi, /ar, /es, /pt, /fr, /id URLs (and the never-live
// /de, /ja) 301 to the English equivalent — see handleRequest.
const REMOVED_LANGS = new Set(['hi', 'ar', 'es', 'pt', 'fr', 'id', 'de', 'ja']);
// GSC 29 Dec 2026: removed-locale copies of Bangladesh-only pages
// (Bijoy converters, VWB, land tax, govt school) earned clicks in
// ar/pt/es/id — those searchers want the Bangla page, not English,
// so these rest paths 301 to /bn; everything else stays /en.
const BD_ONLY_REST = new Set([
  'tools/unicode-to-bijoy-converter',
  'tools/bijoy-to-unicode-converter',
  'guides/vwb-application-guide',
  'services/land-tax-guide',
  'services/government-school-admission-2027',
  'news/government-school-admission-2027',
]);

/** Canonical pathname form (19 Dec 2026 checklist P2, completed
 *  21 Dec 2026 lane E): collapse duplicate slashes anywhere in the
 *  path and strip trailing slashes, so /bn//tools/weather,
 *  //bn/tools/weather, /bn/tools/weather// and /bn/tools/weather/
 *  all share /bn/tools/weather, and // + /// share /. Every
 *  redirect block keys off this form, so a variant URL gets a
 *  SINGLE 301 straight to its final target instead of serving a
 *  200 duplicate or chaining through the clean spelling. */
export function normalizeCanonicalPath(pathname) {
  if (pathname === '/') return '/';
  return pathname.replace(/\/{2,}/g, '/').replace(/\/+$/, '') || '/';
}
/** Class-page removal (owner order 22 Dec 2026): every class URL —
 *  /class, /class/<slug>[/<tab>|/subjects/<dept>], the old
 *  class-1-5/honours-masters spellings, and the class-wise chapter
 *  practice /learn/practice[/<classId>/<subjectId>[/<chapterId>]] —
 *  301s to the admissions hub. bn stays bn, en stays en, a removed
 *  locale lands on English, and a bare URL uses the visitor's
 *  language (English by default). Pure + exported for unit tests.
 *  Returns the target path or null when the path is not a class URL.
 *  Deliberately NOT matched: /learn/asking-questions-class and
 *  /guides/negative-sentences-class-3 (guide slugs, still live),
 *  /tools/*class* tools, and /library + /books (book pages stay). */
export function classRedirectTarget(cleanPath, defaultLang = 'en') {
  const m = cleanPath.match(
    /^(?:\/(bn|en|hi|ar|es|pt|fr|id|de|ja))?\/(?:class(?:\/.*)?|learn\/practice(?:\/.*)?)$/,
  );
  if (!m) return null;
  const lang = m[1] === 'bn' || m[1] === 'en' ? m[1] : m[1] ? 'en' : defaultLang;
  return `/${lang}/admissions`;
}
// Static lang-prefixed routes (App.tsx :lang children, bare paths).
// Param routes are NOT listed here — see isKnownLangPrefixed().
const LANG_EXACT = new Set([
  'search', 'skills',
  'admissions', 'admissions/practice-drafts', 'admissions/nursing/mock',
  'admissions/dashboard', 'admissions/national-university',
  'admissions/national-university/humanities', 'admissions/national-university/science',
  'admissions/national-university/business',
  'jobs', 'jobs/recent-repeated', 'jobs/practice-drafts', 'jobs/syllabus-mock',
  'jobs/common', 'jobs/dashboard', 'jobs/analysis', 'jobs/planner',
  'jobs/wrong-answers', 'jobs/circulars', 'jobs/calendar', 'jobs/notifications',
  'jobs/model-test', 'jobs/viva', 'jobs/career', 'jobs/cv', 'jobs/bcs/practice/english',
  'question-paper-generator', 'question-maker', 'pricing', 'omr-evaluator',
  'custom-paper', 'sheet-builder', 'smartboard', 'contribute', 'my-orders', 'whatsapp',
  'learn', 'study', 'learn/bcs-english-tense', 'learn/bcs-english-preposition',
  'guides',
  'opportunities', 'opportunities/interview-prep',
  'opportunities/career-guidance', 'opportunities/entrepreneurship', 'opportunities/income',
  'library', 'books', 'install', 'ai-teacher', 'ai-assistant',
  'health', 'health/medicines', 'health/diseases', 'health/doctors',
  'health/hospitals', 'health/report',
  'life', 'life/budget', 'life/calculators', 'life/converters', 'life/planner',
  'life/pdf-tools', 'life/health', 'life/government', 'life/travel', 'life/services',
  'tools', 'about', 'why-eduvelto', 'founder', 'contact', 'support', 'suggestions',
  'store', 'privacy-policy', 'eduprep-privacy', 'tools-app-privacy', 'terms', 'editorial-policy', 'content-accuracy',
  'certificate-policy', 'disclaimer',
  // 12 Dec 2026 (SEO audit): these three policy pages are prerendered
  // and in the sitemap, but were missing here — the matcher 404ed
  // them (X-Robots-Tag: noindex) on direct fetch/Googlebot.
  'copyright-policy', 'faq', 'accessibility', 'creator', 'holidays',
  'exam', 'mock-exam', 'live-exam', 'free-quiz', 'progress', 'routine', 'social',
  'login', 'register', 'register/role', 'teacher/register', 'admission',
]);
// learn/<slug> guide pages (App.tsx PublicGuidePage routes).
const LEARN_GUIDE_SLUGS = new Set([
  'bcs-preparation-guide', 'bank-job-preparation', 'primary-teacher-preparation',
  'ntrca-preparation', 'nu-admission-guide', 'english-grammar-basics',
  'scholarship-guide', 'what-is-ai', 'cv-writing-guide', 'budget-planner-guide',
  'revision-strategy', 'note-taking-guide', 'time-management-students',
  'english-writing-basics', 'online-safety-guide', 'bangla-spelling-common-mistakes',
  'computer-basics-students', 'exam-day-strategy', 'mcq-answering-techniques',
  'memory-techniques-students', 'study-routine-job-seekers', 'healthy-habits-students',
  'digital-skills-basics', 'exam-anxiety-management', 'presentation-skills',
  'group-study-guide', 'english-vocabulary-building', 'effective-reading-habits',
  'self-motivation-students', 'how-to-use-free-library', 'how-to-use-job-practice',
  'how-to-use-ai-assistant', 'how-to-use-opportunity-hub', 'how-to-use-life-services',
  'spoken-english-practice', 'goal-setting-students', 'staying-focused-studying',
  'sleep-and-study', 'reading-comprehension-strategies', 'learning-with-phone',
  'asking-questions-class',
]);
// guides/<slug> study-guide pages (App.tsx PublicGuidePage routes).
const GUIDE_SLUGS = new Set([
  'bcs-bangla-preparation', 'bcs-english-preparation', 'bcs-math-mental-ability',
  'bcs-science-ict-preparation', 'primary-bangla-english-preparation',
  'primary-math-gk-preparation', 'primary-viva-preparation', 'bank-math-preparation',
  'bank-english-gk-preparation', 'ntrca-written-exam-preparation',
  'ntrca-viva-subject-preparation', 'gst-admission-preparation', 'du-admission-preparation',
  'nctb-books-study-method', 'nctb-revision-before-exams',
  'ssc-hsc-gpa-calculation-guide', 'nu-cgpa-calculation-guide',
  'land-measurement-bangladesh-guide', 'govt-job-age-calculation-guide',
  'bcs-exam-pattern-strategy-guide', 'bcs-written-marks-distribution-guide',
  'safe-pdf-usage-guide', 'loan-emi-calculation-guide',
  'bmi-healthy-weight-guide', 'age-calculation-guide', 'qr-code-image-tools-guide',
  'negative-sentences-class-3', 'pdf-compress-guide', 'cv-writing-freshers-guide',
  'cover-letter-writing-guide', 'typing-speed-improve-guide',
  'compound-interest-calculation-guide', 'discount-vat-profit-calculation-guide',
  'image-compress-resize-guide', 'percentage-calculation-guide',
  'bmr-tdee-calorie-guide', 'digital-signature-maker-guide',
  // PDF tool guides (6 Dec 2026) + tail + VWB (6–7 Dec 2026,
  // coordinator #7): synced into the matcher 7 Dec 2026
  // (coordinator #8, item G) — these rendered in browsers but
  // 404ed on direct fetches (curl/Googlebot) until then.
  'pdf-merge-guide', 'pdf-split-guide', 'pdf-to-word-guide',
  'image-to-pdf-guide', 'pdf-to-jpg-guide', 'pdf-rotate-guide',
  'pdf-remove-pages-guide', 'pdf-watermark-guide', 'pdf-protect-guide',
  'scan-to-pdf-guide', 'pdf-sign-guide', 'pdf-ocr-guide',
  'vwb-application-guide',
]);
// store/<slug> landing pages (one per store product, 15 Dec 2026).
// MUST match src/lib/storeLanding.ts slugs — the parity test in
// store.test.ts asserts this. Unknown slugs 404.
const STORE_SLUGS = new Set([
  'bcs-english-premium-question-bank', 'essential-english-words', '90-day-study-planner',
  'chatgpt-prompts-for-exam-preparation', 'bangla-excel-hisab-template-pack', 'primary-teacher-recruitment-question-bank',
  'cv-template-pack', 'grade-11-20-recruitment-question-bank', 'bcs-preliminary-question-bank',
  'bank-recruitment-question-bank', 'ntrca-teacher-registration-question-bank', 'ministries-recruitment-question-bank',
  'dhaka-university-admission-question-bank-science', 'rajshahi-university-admission-question-bank-unit-a', 'chittagong-university-admission-question-bank-unit-b',
  'jahangirnagar-university-admission-question-bank-unit-b', 'gst-admission-question-bank-unit-b', 'kuet-admission-question-bank',
  'medical-admission-question-bank', 'nursing-admission-question-bank-bsc', 'national-university-admission-question-bank-honours-science',
  'bcs-written-question-bank', 'bank-written-question-bank-senior-officer', 'ntrca-written-question-bank',
  'dhaka-university-written-question-bank-unit-ka', 'rajshahi-university-written-question-bank-unit-a-english', 'biam-foundation-teacher-recruitment-note',
  'police-cadet-sub-inspector-note', 'bangladesh-bank-assistant-director-note', 'current-recruitment-notes-bundle',
  'acc-constable-office-support-note', 'sadharan-bima-office-assistant-note', 'brri-scientific-officer-audit-officer-note',
  'lged-surveyor-accountant-uda-note', 'ministry-of-land-surveyor-note', 'brri-circular-02-recruitment-note',
  'prime-ministers-office-directorate-recruitment-note', 'bepza-recruitment-note', 'postal-department-central-circle-recruitment-note',
  'acc-recruitment-note-december-2026', 'bwdb-recruitment-note', 'medical-last-minute-note', 'bbs-recruitment-note', 'bwdb-work-assistant-note', 'dhaka-university-admission-question-bank-arts-law-social-sciences', 'dhaka-university-admission-question-bank-business-studies', 'dhaka-university-admission-question-bank-fine-arts', 'dhaka-university-admission-question-bank-iba', 'chittagong-university-admission-question-bank-unit-a', 'chittagong-university-admission-question-bank-unit-b1', 'chittagong-university-admission-question-bank-unit-b2', 'chittagong-university-admission-question-bank-unit-c', 'chittagong-university-admission-question-bank-unit-d', 'chittagong-university-admission-question-bank-unit-d1', 'jahangirnagar-university-admission-question-bank-unit-a', 'jahangirnagar-university-admission-question-bank-unit-c', 'jahangirnagar-university-admission-question-bank-unit-c1', 'jahangirnagar-university-admission-question-bank-unit-d', 'jahangirnagar-university-admission-question-bank-unit-e', 'jahangirnagar-university-admission-question-bank-iba-ju', 'rajshahi-university-admission-question-bank-unit-b', 'rajshahi-university-admission-question-bank-unit-c', 'khulna-university-admission-question-bank-unit-a', 'khulna-university-admission-question-bank-unit-b', 'khulna-university-admission-question-bank-unit-c', 'khulna-university-admission-question-bank-unit-d', 'buet-admission-question-bank', 'ruet-admission-question-bank', 'cuet-admission-question-bank', 'duet-admission-question-bank', 'butex-admission-question-bank', 'sust-a-unit-admission-question-bank', 'sust-b-unit-admission-question-bank', 'agriculture-cluster-admission-question-bank', 'hstu-a-unit-admission-question-bank', 'hstu-b-unit-admission-question-bank', 'hstu-c-unit-admission-question-bank', 'hstu-d-unit-admission-question-bank', 'hstu-e-unit-admission-question-bank', 'gst-unit-a-science-admission-question-bank', 'gst-unit-c-business-admission-question-bank', 'jnu-unit-a-science-admission-question-bank', 'jnu-unit-b-arts-law-admission-question-bank', 'jnu-unit-c-business-admission-question-bank', 'jnu-unit-d-social-science-admission-question-bank', 'jnu-unit-e-fine-arts-admission-question-bank', 'cou-unit-a-science-admission-question-bank', 'cou-unit-b-arts-law-admission-question-bank', 'cou-unit-c-business-admission-question-bank', 'nu-humanities-arts-admission-question-bank', 'nu-business-studies-admission-question-bank', 'bup-fass-admission-question-bank', 'bup-fsss-admission-question-bank', 'bup-fbs-admission-question-bank', 'bup-fst-fet-fms-admission-question-bank', 'mist-unit-a-admission-question-bank', 'mist-unit-b-architecture-admission-question-bank', 'mist-unit-c-admission-question-bank', 'iut-admission-question-bank', 'rajshahi-university-unit-b-selected-previous-year-questions', 'chittagong-university-unit-b-selected-previous-year-questions', 'cou-unit-b-selected-previous-year-questions', 'gst-unit-b-selected-previous-year-questions', 'bmu-feos-admission-question-bank', 'bmu-fet-admission-question-bank', 'bmu-fmgp-admission-question-bank', 'bmu-fsa-admission-question-bank', 'aaub-admission-question-bank', 'afmc-army-navy-medical-admission-question-bank', 'diploma-nursing-midwifery-admission-question-bank', 'du-technology-unit-admission-question-bank', 'du-home-economics-unit-admission-question-bank', 'iht-mats-admission-question-bank', 'sylhet-engineering-college-admission-question-bank', 'dcu-science-unit-admission-question-bank', 'dcu-arts-social-science-unit-admission-question-bank', 'dcu-business-studies-unit-admission-question-bank', 'govt-textile-engineering-college-admission-question-bank',
]);
// answers/<slug> pages (renamed from verified-answers 19 Dec 2026) (App.tsx VerifiedAnswerPage routes,
// Day 4 + Batch 01 expansion, 1 Dec 2026). MUST match
// src/lib/verifiedAnswers.ts slugs — the parity test in
// verifiedAnswers.test.ts asserts this.
const VERIFIED_ANSWERS_SLUGS = new Set([
  'bcs-preliminary-pattern', 'bank-job-exam-pattern',
  'primary-teacher-exam-pattern', 'ntrca-preliminary-pattern',
  'du-ka-unit-pattern', 'medical-admission-pattern',
  'nursing-admission-pattern', 'govt-job-age-limit',
  'ssc-gpa-calculation', 'hsc-gpa-calculation',
  'ip-address', 'take-screenshot-windows',
  'take-screenshot-mac', 'delete-instagram-account',
  'recover-gmail-account-forgot-password', 'free-up-storage-space-phone',
  'phone-battery-draining-so-fast', 'fix-wi-fi-connected-but-has-no-internet',
  'transfer-photos-phone-computer', 'update-phone-s-software',
  'check-sims-registered-nid-bangladesh', 'phone-lost-stolen-bangladesh',
  'check-bkash-balance-mini-statement', 'set-up-new-wi-fi-router-home',
  'speed-up-slow-computer', 'remove-virus-phone-computer',
  'back-up-photos-contacts', 'connect-phone-screen-tv-cast-mirror',
  'change-phone-s-language-bangla', 'ai',
  'chatgpt', 'use-chatgpt',
  'write-good-prompt-chatgpt', 'use-chatgpt-write-cv-cover-letter',
  'use-ai-summarise-text-article', 'difference-between-chatgpt-gemini',
  'use-google-gemini-google-docs-sheets', 'chatgpt-free-free-plan-include',
  'use-ai-generated-content-commercially', 'apply-chevening-scholarship-bangladesh',
  'requirements-commonwealth-scholarship', 'prepare-japanese-mext-scholarship',
  'stipendium-hungaricum-scholarship-apply', 'daad-scholarship-germany',
  'bank-statement-need-show-uk-student-visa', 'sudden-large-deposit-bank-statement-cause-visa-refusal',
  'uncle-aunt-sponsor-study-abroad-instead-parents', 'bangladeshi-banks-give-education-loans-studying-abroad',
  'australian-student-visa-refusal-rate-bangladeshi-students', 'write-genuine-student-requirement-australia',
  'difference-full-scholarship-partial-scholarship', 'combine-two-scholarships',
  'apply-dutch-bangla-bank-scholarship', 'apply-pm-education-assistance-trust-scholarship',
  'documents-needed-student-visa', 'check-ssc-hsc-result-online-bangladesh',
  'when-gst-admission-circular-out', 'ielts-band-needed-uk-university',
  'write-statement-of-purpose-scholarship', 'answer-tell-me-about-yourself-interview',
  'interview-strengths', 'interview-weaknesses',
  'why-should-we-hire-you', 'salary-requirements-interview',
  'where-see-yourself-5-years', 'write-cv-first-job',
  'how-to-write-cover-letter', 'how-to-make-money-online',
  'start-freelancing-fiverr-bangladesh', 'explain-employment-gap',
  'questions-to-ask-interviewer', 'negotiate-salary',
  'resign-from-job-properly', 'difference-cv-resume',
  'find-job-bangladesh-fresher', 'prepare-government-job-exam-bangladesh',
  'handle-difficult-situation-work', 'why-leave-current-company',
  'what-to-wear-job-interview', 'apply-bangladeshi-e-passport-online',
  'documents-needed-bangladeshi-passport', 'e-passport-cost-bangladesh',
  'passport-with-only-birth-certificate', 'check-passport-application-status',
  'renew-bangladeshi-passport', 'correct-mistake-nid',
  'get-birth-certificate-online-bangladesh', 'verify-birth-certificate-online',
  'nvr-seal', 'apply-visa-visit-bangladesh',
  'how-long-e-passport-takes', 'get-police-clearance-certificate-bangladesh',
  'what-is-tin-certificate', 'get-trade-licence-online-bangladesh',
  'apply-driving-licence-bangladesh', 'lost-passport-abroad',
  'apply-uk-student-visa-bangladesh', 'apostille-document-bangladesh',
  'difference-e-passport-mrp', 'file-income-tax-return-online-bangladesh',
  'get-e-tin-certificate-online', 'tax-free-income-limit-bangladesh',
  'pay-land-development-tax-online', 'check-land-record-khatian-online',
  'apply-land-mutation-online', 'register-mygov-bangladesh',
  'pay-government-fees-bkash', 'open-nagad-account',
  'open-bkash-account', 'recharge-prepaid-electricity-meter-online',
  'check-electricity-bill-online-bangladesh', 'get-bin-vat-registration-online',
  'find-government-job-circulars-bangladesh', 'check-nid-status-online',
  'get-duplicate-nid-lost', 'book-bangladesh-railway-ticket-online',
  'last-date-income-tax-return-without-penalty', 'send-money-bangladesh-from-abroad',
  'open-bo-account-bangladesh-online', 'tie-a-tie',
  'boil-an-egg', 'lose-weight-fast',
  'make-pancakes', 'make-french-toast',
  'remove-stains-clothes', 'unclog-drain-without-plumber',
  'clean-washing-machine-musty-smell', 'pack-week-long-trip-carry-on',
  'get-rid-of-fruit-flies-fast', 'remove-mould-bathroom',
  'remove-limescale-showerhead', 'open-stuck-jar',
  'peel-boiled-egg-easily', 'store-eggs-last-longer',
  'check-if-egg-fresh', 'make-family-budget',
  'sleep-better', 'stop-nosebleed',
  'save-money-everyday-expenses', 'why-is-sky-blue',
  'what-causes-rain', 'how-are-rainbows-formed',
  'what-causes-thunder-lightning', 'why-is-sea-salty',
  'why-does-moon-change-shape', 'why-do-we-dream',
  'why-does-ice-float-water', 'why-is-ocean-blue',
  'what-causes-day-night', 'what-causes-seasons',
  'why-is-there-leap-year', 'how-is-honey-made',
  'how-is-glass-made', 'how-is-pearl-formed',
  'how-is-star-born', 'why-do-we-yawn',
  'why-do-cats-purr', 'how-many-weeks-in-year',
  'factorial-of-100', 'spot-phishing-email',
  'clicked-phishing-link', 'create-strong-password',
  'what-is-two-factor-authentication', 'how-to-know-website-safe',
  'recover-hacked-facebook-account', 'recover-hacked-gmail-account',
  'spot-fake-job-offer-freelancing-scam', 'stop-spam-calls-messages',
  'what-is-otp-fraud', 'safe-use-public-wi-fi-banking',
  'check-password-has-leaked', 'report-cybercrime-bangladesh',
  'ransomware-protect-myself', 'protect-children-online',
  'spot-fake-bkash-nagad-agent-scam', 'money-stolen-bkash-nagad',
  'turn-login-alerts-facebook-google', 'vpn-should-i-use-one',
  'delete-personal-data-website-app', 'write-job-application-bangla',
  'calculate-percentage', 'change-car-tyre',
  'convert-pdf-word', 'plan-trip-budget',
  'learn-spoken-english-home', 'write-leave-application-school-office',
  'check-time-another-country', 'calculate-number-days-between-two-dates',
  'convert-units-kg-pounds-km-miles', 'make-study-timetable',
  'start-small-business-bangladesh', 'open-bank-account-bangladesh',
  'receive-remittance-bangladesh', 'check-weather',
  'find-qibla-direction', 'convert-bangla-date-english-date',
  'write-cover-letter-scholarship-application', 'improve-handwriting',
  'send-money-abroad-bangladesh', 'check-whether-ai-answer-correct',
  'use-ai-learn-english', 'make-videos-ai',
  'write-excel-formulas-ai', 'write-professional-email-ai',
  'translate-ai', 'protect-personal-data-using-ai',
  'claude-different-chatgpt', 'use-ai-studying-exam-preparation',
  'perplexity-use-research',
]);
// news/<slug> pages (App.tsx NewsArticlePage routes, 2 Dec 2026).
// MUST match src/lib/news.ts slugs — the parity test in
// news.test.ts asserts this.
const NEWS_SLUGS = new Set([
  'hsc-supplementary-exams-begin-2026', 'hsc-reassessment-results-2026',
  'medical-admission-test-18-december-2026', 'buet-admission-circular-2026-27',
  'dhaka-university-admission-tests-december-2026', 'government-school-admission-2027',
  'stipend-programme-nearly-one-crore-students', 'pisa-2025-east-asia-leads-global-scores-fall',
  'medical-admission-no-deadline-extension', 'university-applications-open-december-2026',
  'hsc-girls-lead-pass-rate-trail-gpa5', 'ntrca-ninth-teacher-recruitment-exam-december',
  'junior-scholarship-exams-8-december-2026', 'non-government-school-admissions-december-2026',
  'commonwealth-shared-scholarships-deadline-8-december', 'ssc-2027-routine-14-march',
  'du-science-unit-test-12-december-2026',
  'gst-cluster-application-dates-changed-2026',
  'ntrca-teacher-circular-target-31-december-2026',
  'primary-teacher-vacancies-promotions-2026',
  'biam-foundation-teacher-recruitment-2026',
  'bangladesh-police-si-recruitment-2026',
  'acc-constable-office-support-recruitment-2026',
  'brri-scientific-officer-recruitment-2026',
  'brri-recruitment-circular-02-2026',
  'sadharan-bima-corporation-recruitment-2026',
  'lged-recruitment-263-posts-2026',
  'land-ministry-surveyor-recruitment-2026',
  'pmo-directorate-recruitment-746-posts-2026',
  'bangladesh-bank-assistant-director-recruitment-2026',
  'bwdb-recruitment-879-posts-2026',
  'bbs-recruitment-196-posts-2026',
  'acc-recruitment-159-posts-2026',
  'bepza-recruitment-332-posts-2026',
  'postal-central-circle-recruitment-490-posts-2026',
  'chattogram-port-recruitment-closed-2026',
  'current-government-circulars-december-2026',
  'epfl-excellence-fellowship-deadline-15-december-2026',
  'ens-paris-international-selection-deadline-15-december-2026',
  'national-taiwan-university-admissions-september-2027',
  'erasmus-mundus-joint-masters-applications-2027',
  'eiffel-excellence-scholarship-france-2027',
  'swedish-institute-scholarships-2027-bangladesh',
  'gates-cambridge-scholarship-january-2027',
  'kaist-fall-2027-graduate-admission-scholarship',
  'medical-admit-card-download-14-december-2026',
  'du-iba-bba-first-phase-result-communication-assessment-2026',
  'stipendium-hungaricum-scholarship-2027-bangladesh',
  'queen-elizabeth-commonwealth-scholarships-2027',
  'american-university-emerging-global-leader-scholarship-2027',
  'mopga-fellowship-france-deadline-15-december-2026',
  'university-of-sydney-rtp-scholarships-deadline-18-december-2026',
  'kth-scholarship-sweden-2027',
  'ku-leuven-inspiring-outstanding-scholarship-2027',
  'unsw-international-scholarships-term-2-2027',
  'bitac-recruitment-69-posts-2026',
  'dc-office-shariatpur-recruitment-26-posts-2026',
  'bangladesh-admission-deadlines-15-december-2026',
  'queens-university-belfast-qs-ranking-174-2026',
  'macquarie-medibank-scholarship-deadline-18-december-2026',
  'astar-graduate-scholarship-singapore-2027',
  'chinese-government-scholarship-2027-bangladesh',
  'global-ugrad-exchange-2027-bangladesh',
  'biwta-recruitment-138-posts-2026',
  '50th-bcs-final-result-2026',
  'medical-du-admission-tests-17-19-december-2026',
  'tampere-university-masters-applications-2027',
  'finland-joint-application-january-2027',
  'ucas-equal-consideration-deadline-13-january-2027',
  'turkiye-scholarships-2027-window',
  'joint-japan-world-bank-scholarship-2027',
  'manchester-presidents-doctoral-scholar-deadline-18-december-2026',
  'sfu-entrance-scholarships-deadline-20-december-2026',
  'jahangirnagar-admission-deadline-extended-18-december-2026',
  'comilla-university-admission-2026-27',
  'civil-surgeon-jashore-recruitment-199-posts-2026',
  'government-circulars-mid-december-2026-roundup',
  'sciences-po-emile-boutmy-scholarship-2027',
  'university-of-amsterdam-llams-scholarship-2027',
  'uppsala-university-global-scholarship-2027',
  'university-of-gothenburg-axel-adler-scholarship-2027',
  'chittagong-university-admission-2026-27',
  'bangladesh-education-holiday-list-academic-calendar-2027',
  'isdb-scholarship-2027-28-deadline-8-january',
  'copenhagen-danish-government-scholarship-2027',
  'stipendium-hungaricum-deadline-extended-1-february-2027',
  'hsc-supplementary-result-2026-published',
  'directorate-government-accommodation-recruitment-66-posts-2026',
  'cybersure-erasmus-mundus-scholarship-2027',
  'grenfin-erasmus-mundus-scholarship-2027',
  'geotech-erasmus-mundus-scholarship-2027',
  'tccm-erasmus-mundus-scholarship-2027',
  'bangladesh-maritime-university-admission-extended-12-january-2027',
  'dhaka-south-city-corporation-recruitment-172-posts-2026',
  'planthealth-erasmus-mundus-scholarship-2027',
  'gem-erasmus-mundus-scholarship-2027',
  'emildai-erasmus-mundus-scholarship-2027',
  'clmce-erasmus-mundus-scholarship-2027',
  'cuet-admission-circular-applications-31-december-2026',
  'globe-erasmus-mundus-scholarship-2027',
  'i-mesc-erasmus-mundus-scholarship-2027',
  'global-coop-erasmus-mundus-scholarship-2027',
  'intermaths-erasmus-mundus-scholarship-2027',
  'biwtc-recruitment-applications-open-29-december-2026',
  'stipend-inauguration-30-december-2026',
  'geneva-academy-llm-mas-full-scholarships-2027',
  'itm-antwerp-dgd-masters-scholarships-2027',
  'multiphase-erasmus-mundus-scholarship-2027',
  'epog-erasmus-mundus-scholarship-2027',
  'glodep-erasmus-mundus-scholarship-2027',
  'imsiss-erasmus-mundus-security-scholarship-2027',
  'mundus-journalism-erasmus-mundus-scholarship-2027',
  'glocal-erasmus-mundus-scholarship-2027',
  'eesic-erasmus-mundus-environmental-engineering-2027',
  'islamic-university-d-unit-admission-2026-27',
  'geological-survey-bangladesh-recruitment-2026',
  'humanresponse-erasmus-mundus-2027',
  'ediss-erasmus-mundus-2027',
  'queen-elizabeth-commonwealth-scholarships-2027-28',
  'stipendium-hungaricum-2027-28',
  'bangladesh-bank-assistant-director-deadline-extended-2027',
  'europubhealth-erasmus-mundus-public-health-2027',
  'ista-phd-programme-2027-austria',
  'erasmus-mundus-euroculture-2027',
  'ceu-doctoral-scholarship-2027-28',
  'sylhet-dc-office-union-parishad-recruitment-21-posts-2026',
  'du-business-studies-unit-seat-plan-exam-26-december-2026',
  'aaub-undergraduate-admission-2026-27',
  'ideal-school-motijheel-admission-result-2027-classes-4-5-6',
  'diploma-engineering-3rd-4th-semester-final-list-2026',
  '50th-bcs-non-cadre-result-2026',
  'bangladesh-free-textbook-distribution-festival-2027',
  'erasmus-mundus-floodrisk-scholarship-2027',
  'erasmus-mundus-groundwatch-scholarship-2027',
  'erasmus-mundus-each-analytical-chemistry-2027',
  'forest-department-recruitment-345-posts-2026',
  'government-textile-engineering-colleges-admission-2026-27',
  'dls-recruitment-221-posts-deadline-23-december-2026',
  'chittagong-university-ward-quota-permanently-cancelled-2026',
  'nu-degree-pass-first-release-slip-2025-26',
  'waseda-gsaps-mext-scholarship-september-2027',
  'iit-delhi-queensland-joint-phd-july-2027',
  'waseda-ips-mext-scholarship-deadline-24-december-2026',
  'ntu-nanyang-presidents-graduate-scholarship-2027',
  'mist-admission-applications-2026-27',
  'islamic-foundation-project-recruitment-53-posts-2026',
  'mpo-teachers-ninth-pay-scale-finance-approval-2026',
  'national-vitamin-a-plus-campaign-29-december-2026',
  'cuet-admission-test-23-january-2027',
  'nu-masters-professional-merit-list-22-december-2026',
  'hstu-admission-applications-open-23-december-2026',
  'kaust-fall-2027-application-deadline-3-january',
  'qut-new-colombo-plan-scholarships-2027-record-400',
  'marshall-scholarships-2027-cohort-56-announced',
  'bpsc-non-cadre-circulars-97-156-2026',
  'university-admission-test-dates-2026-27',
  'mora-recruitment-10-posts-2026',
  'mbbs-bds-result-within-two-days-2026',
  'ciid-recruitment-108-posts-2026',
  'nl-scholarship-netherlands-2027',
  'aalto-university-excellence-scholarship-2027',
  'university-of-helsinki-masters-scholarship-2027',
  'bristol-think-big-scholarship-2027',
  'sust-admission-2026-27',
  'minnesota-global-excellence-scholarship-2027',
  'paris-cite-smarts-up-scholarship-2027',
  'ubc-international-entrance-scholarships-2027',
  'unesco-education-internship-pool-2026',
  'bangladesh-bank-assistant-director-research-2026',
  'bank-cyber-threat-online-services-limited-december-2026',
  'unesco-273-million-out-of-school-2024',
  'mbbs-first-taskia-nusrat-ishra-2026',
  'police-clearance-certificate-fee-1725-vat-december-2026',
  'imperial-presidents-phd-scholarships-2027',
  'oxford-clarendon-scholarships-2027-entry',
  'sweden-university-admissions-autumn-2027',
  'leicester-great-scholarship-bangladesh-2027',
  'mbbs-bds-admission-schedule-rescrutiny-2026-27',
  'anso-cas-twas-unesco-phd-scholarship-2027',
]);
// services/<slug> guide pages (App.tsx ServicesDetailPage routes,
// 3 Dec 2026). MUST match src/lib/services.ts slugs — the parity
// test in services.test.ts asserts this.
const SERVICES_SLUGS = new Set([
  'khatian-namjari', 'nid-correction', 'e-passport-guide', 'government-school-admission-2027',
  'birth-registration', 'train-ticket', 'driving-licence-guide',
  'land-tax-guide', 'police-clearance', 'trade-licence',
  'mygov-guide', 'germany-student-visa', 'flight-ticket',
  'online-shopping', 'utility-bills', 'doctor-hospital',
  'bhata-allowance', 'visa-check', 'mouza-map-deed',
  'mist-admission-guide', 'photo-signature-size-guide',
]);
// practice-group/<slug> pages (Question SEO Phase B, 4 Dec 2026).
// MUST match src/lib/practiceGroupSeo.ts slugs per bank — the parity
// test in pagesFunctionBareRedirects.test.ts asserts this. Unknown
// slugs (and a slug from the other bank) 404 — the page renders the
// hub with a not-found note and resolveRouteSeo returns null for them.
const JOB_PRACTICE_GROUP_SLUGS = new Set([
  'job-bank-analytical-skills', 'job-bank-bangla',
  'job-bank-banking-and-financial-knowledge', 'job-bank-computer-ict',
  'job-bank-english', 'job-bank-general-knowledge',
  'job-bank-ict', 'job-bank-ict-and-computer',
  'job-bank-math', 'job-bank-mathematics',
  'job-bcs-bangla', 'job-bcs-bangladesh-affairs',
  'job-bcs-constitution-and-administration', 'job-bcs-english',
  'job-bcs-ethics', 'job-bcs-ethics-values-and-good-governance',
  'job-bcs-general-knowledge', 'job-bcs-general-science',
  'job-bcs-geography', 'job-bcs-geography-environment-and-disaster-management',
  'job-bcs-ict', 'job-bcs-ict-and-computer',
  'job-bcs-international-affairs', 'job-bcs-math',
  'job-bcs-mathematics', 'job-bcs-medical-science',
  'job-bcs-mental-ability',
  'job-grade11-20-bangla', 'job-grade11-20-bangladesh-affairs',
  'job-grade11-20-english', 'job-grade11-20-general-knowledge',
  'job-grade11-20-general-science', 'job-grade11-20-ict',
  'job-grade11-20-ict-and-computer', 'job-grade11-20-international-affairs',
  'job-grade11-20-math', 'job-grade11-20-mathematics',
  'job-grade11-20-mental-ability', 'job-grade11-20-office-typing-and-accounts',
  'job-ministries-bangla', 'job-ministries-bangladesh-affairs',
  'job-ministries-english', 'job-ministries-general-knowledge',
  'job-ministries-general-science', 'job-ministries-international-affairs',
  'job-ministries-math', 'job-ministries-mathematics',
  'job-ntrca-bangla', 'job-ntrca-english',
  'job-ntrca-general-knowledge', 'job-ntrca-math',
  'job-ntrca-mathematics', 'job-primary-bangla',
  'job-primary-computer-ict', 'job-primary-english',
  'job-primary-general-knowledge', 'job-primary-general-science',
  'job-primary-math', 'job-primary-mathematics',
  'job-primary-mathematics-and-daily-science', 'job-shared-pool-bangla',
  'job-shared-pool-english', 'job-shared-pool-general-knowledge',
  'job-shared-pool-general-science', 'job-shared-pool-ict-and-computer',
  'job-shared-pool-mathematics'
]);
const ADMISSION_PRACTICE_GROUP_SLUGS = new Set([
  'admission-cu-bangla', 'admission-cu-biology',
  'admission-cu-chemistry', 'admission-cu-english',
  'admission-cu-general-knowledge', 'admission-cu-general-science',
  'admission-cu-mathematics', 'admission-cu-physics',
  'admission-du-accounting', 'admission-du-bangla',
  'admission-du-biology', 'admission-du-chemistry',
  'admission-du-english', 'admission-du-finance',
  'admission-du-general-knowledge', 'admission-du-management',
  'admission-du-mathematics', 'admission-du-physics',
  'admission-engineering-chemistry', 'admission-engineering-english',
  'admission-engineering-mathematics', 'admission-engineering-physics',
  'admission-gst-accounting', 'admission-gst-bangla',
  'admission-gst-biology', 'admission-gst-chemistry',
  'admission-gst-english', 'admission-gst-general-knowledge',
  'admission-gst-management', 'admission-gst-mathematics',
  'admission-gst-physics', 'admission-ju-analytical-ability',
  'admission-ju-bangla', 'admission-ju-biology',
  'admission-ju-chemistry', 'admission-ju-english',
  'admission-ju-general-knowledge', 'admission-ju-mathematics',
  'admission-ju-physics', 'admission-medical-biology',
  'admission-medical-chemistry', 'admission-medical-english',
  'admission-medical-general-knowledge', 'admission-medical-physics',
  'admission-nu-accounting', 'admission-nu-bangla',
  'admission-nu-english', 'admission-nu-general-knowledge',
  'admission-nursing-bangla', 'admission-nursing-biology',
  'admission-nursing-chemistry', 'admission-nursing-english',
  'admission-nursing-general-knowledge', 'admission-nursing-general-science',
  'admission-nursing-mathematics', 'admission-nursing-physics',
  'admission-ru-accounting', 'admission-ru-bangla',
  'admission-ru-biology', 'admission-ru-chemistry',
  'admission-ru-english', 'admission-ru-finance',
  'admission-ru-general-knowledge', 'admission-ru-general-science',
  'admission-ru-management', 'admission-ru-mathematics',
  'admission-ru-physics'
]);
// speak/games/<slug> pages (App.tsx game routes, Phase B, 1 Dec
// 2026). MUST match the game slugs in SpeakGamesPage + App.tsx —
// the parity test in speakGames.test.ts asserts this.
const SPEAK_GAME_SLUGS = new Set([
  'word-matching', 'spelling', 'sentence-builder', 'listen-choose',
  'knowledge-quest', 'word-catch', 'speed-quiz', 'adventure-path',
]);
// Static bare (unprefixed) routes — top-level App.tsx routes that are
// NOT covered by the LegacyRedirect families / app-route rules below.
// tools/<slug> pages (Phase 3 SEO, 18 Dec 2026): hub (LANG_EXACT) +
// one page per known tool slug, category-hub slug, and the static
// math-calculators hub. MUST match src/lib/toolsMeta.ts TOOLS_META
// slugs + src/lib/toolCategoryHubs.ts hub slugs — the parity test in
// toolsMeta.test.ts asserts this. Unknown slugs 404 (they used to
// serve the SPA shell with 200 — a soft 404). Tool aliases
// (pdf-resizer etc.) are NOT here: TOOL_REDIRECTS 301s them first.
const TOOL_SLUGS = new Set([
  'pdf-merger', 'pdf-splitter', 'pdf-compressor', 'pdf-to-jpg',
  'pdf-to-word', 'pdf-to-excel', 'pdf-to-ppt', 'pdf-page-reorder',
  'pdf-watermark', 'image-to-pdf', 'text-to-pdf', 'pdf-reverser',
  'pdf-odd-even-splitter', 'pdf-interleaver', 'pdf-blank-page-inserter', 'pdf-metadata-editor',
  'pdf-metadata-remover', 'pdf-flattener', 'pdf-word-counter', 'pdf-page-counter',
  'pdf-inspector', 'pdf-n-up', 'pdf-booklet-maker', 'pdf-page-resizer',
  'pdf-margin-adder', 'pdf-blank-page-remover', 'pdf-grayscale-converter', 'pdf-image-extractor',
  'pdf-to-markdown', 'pdf-unlocker', 'pdf-repairer', 'pdf-comparer',
  'ocr-pdf', 'pdf-reader', 'pdf-editor', 'pdf-annotator',
  'pdf-signer', 'pdf-redactor', 'html-to-pdf', 'scan-to-pdf',
  'markdown-to-pdf', 'pdf-cropper', 'pdf-form-filler', 'pdf-header-footer',
  'pdf-bates-numbering', 'pdf-image-stamper', 'image-compressor', 'image-resizer',
  'image-cropper', 'jpg-to-png', 'png-to-jpg', 'webp-converter',
  'heic-to-jpg', 'image-watermark-maker', 'image-color-picker', 'favicon-generator',
  'remove-ai-metadata', 'round-corners', 'base64-to-image', 'image-to-ascii',
  'photo-to-sketch', 'heic-to-png', 'heic-to-webp', 'svg-to-jpg',
  'mortgage-calculator', 'compound-interest-calculator', 'loan-emi-calculator', 'credit-card-payoff-calculator',
  'salary-to-hourly-converter', 'retirement-savings-planner', 'income-tax-calculator', 'zakat-calculator',
  'bank-emi-dps-fdr-calculator', 'discount-vat-profit-calculator', 'bmi-calculator', 'calorie-tdee-calculator',
  'macro-nutrient-calculator', 'pregnancy-due-date-calculator', 'water-intake-calculator', 'sleep-cycle-calculator',
  'body-fat-calculator', 'heart-rate-zone-calculator', 'bmr-calculator', 'pace-speed-calculator',
  'lab-test-result-checker', 'ssc-hsc-gpa-calculator', 'nu-cgpa-calculator', 'international-gpa-calculator',
  'cgpa-to-percentage-converter', 'exam-countdown-timer', 'pomodoro-timer', 'study-routine-maker',
  'grade-analyzer', 'attendance-calculator', 'scientific-calculator', 'govt-job-age-calculator',
  'bcs-marks-calculator', 'negative-marking-calculator', 'typing-speed-test', 'gk-flashcard',
  'vocabulary-trainer', 'cv-builder', 'cover-letter-builder', 'application-fee-calculator',
  'admit-card-checklist', 'exam-seat-plan-generator', 'merit-rank-result-sheet', 'pass-fail-analyzer',
  'printable-paper-generator', 'academic-calendar-maker', 'calendar-maker', 'quiz-stopwatch-timer',
  'random-student-group-maker', 'certificate-maker', 'testimonial-certificate-maker', 'assignment-cover-generator',
  'percentage-converter', 'bijoy-to-unicode-converter', 'unicode-to-bijoy-converter', 'word-counter',
  'text-case-converter', 'duplicate-line-remover', 'text-diff-checker', 'find-and-replace',
  'number-to-words-converter', 'lorem-ipsum-generator', 'citation-generator', 'reverse-text',
  'extract-emails', 'extract-urls', 'extract-numbers', 'strip-html-tags',
  'text-repeater', 'json-formatter', 'code-minifier-beautifier', 'base64-encoder-decoder',
  'url-encoder-decoder', 'regex-tester', 'uuid-hash-generator', 'color-converter',
  'css-gradient-generator', 'meta-tag-generator', 'robots-sitemap-generator', 'http-status-codes',
  'chmod-calculator', 'user-agent-parser', 'url-parser', 'curl-to-fetch',
  'gitignore-generator', 'unicode-inspector', 'csv-viewer', 'excel-to-json',
  'json-to-yaml', 'yaml-to-json', 'json-to-xml', 'xml-to-json',
  'csv-remove-duplicates', 'csv-column-extractor', 'csv-to-sql', 'csv-to-markdown-table',
  'json-to-typescript', 'mock-data-generator', 'json-diff', 'csv-to-pdf',
  'placeholder-image-generator', 'color-shades-generator', 'box-shadow-generator', 'border-radius-generator',
  'text-shadow-generator', 'css-clamp-generator', 'type-scale-generator', 'glassmorphism-generator',
  'color-blindness-simulator', 'prayer-times', 'hijri-date-converter', 'daily-quran-verse',
  'daily-hadith', 'qibla-direction', 'sehri-iftar-time', 'land-measurement',
  'electricity-bill-calculator', 'age-calculator', 'unit-converter', 'video-compressor',
  'video-trimmer', 'caption-maker', 'video-format-converter', 'video-to-audio-converter', 'music-player',
  'tip-calculator', 'invoice-generator', 'budget-planner', 'income-expense-tracker', 'expense-splitter',
  'break-even-calculator', 'meeting-time-planner', 'world-date-converter', 'meme-generator',
  'exif-viewer-remover', 'emergency-numbers', 'govt-service-links', 'results-hub',
  'dictionary', 'text-to-speech', 'notes-todo', 'tasbih-counter',
  'bkash-nagad-calculator', 'image-rotate-flip', 'image-to-base64', 'image-filter',
  'text-to-handwriting', 'photo-collage-maker', 'latex-to-image', 'increase-image-size-kb',
  'resize-signature', 'resize-image-units', 'name-dob-on-photo', 'merge-photo-signature',
  'join-multiple-images', 'blur-background', 'image-dpi-checker', 'image-format-converter',
  'image-to-word', 'video-to-jpg', 'photos-to-video', 'image-circle-crop',
  'image-pad-no-crop', 'censor-photo', 'pdf-password-protector', 'pdf-page-remover',
  'remove-extra-spaces', 'speech-to-text', 'fancy-text-generator', 'ovulation-calculator',
  'credit-card-validator', 'roman-numeral-converter', 'jwt-token-decoder', 'html-table-generator',
  'youtube-thumbnail-downloader', 'whatsapp-link-generator', 'screen-resolution-checker', 'background-remover',
  'character-counter', 'reading-time-calculator', 'text-sorter', 'stopwatch',
  'world-clock', 'time-zone-converter', 'date-difference-calculator', 'time-duration-calculator',
  'unix-timestamp-converter', 'ideal-weight-calculator', 'flashcard-maker', 'random-name-picker',
  'profit-margin-calculator', 'simple-interest-calculator', 'savings-goal-calculator', 'fuel-cost-calculator',
  'pdf-rotate', 'pdf-page-number-adder', 'csv-to-excel', 'excel-to-csv',
  'json-to-csv', 'xml-formatter', 'markdown-to-html', 'html-to-markdown',
  'qr-code-generator', 'qr-code-reader', 'barcode-generator', 'password-generator',
  'password-strength-checker', 'random-number-generator', 'fraction-calculator', 'average-calculator',
  'median-mode-calculator', 'standard-deviation-calculator', 'ratio-calculator', 'proportion-calculator',
  'percentage-change-calculator', 'square-root-cube-root-calculator', 'exponent-power-calculator', 'logarithm-calculator',
  'quadratic-equation-solver', 'linear-equation-solver', 'area-calculator', 'volume-calculator',
  'pythagorean-theorem-calculator', 'triangle-calculator', 'circle-calculator', 'prime-number-checker',
  'factor-calculator', 'lcm-hcf-calculator', 'factorial-calculator', 'permutation-combination-calculator',
  'probability-calculator', 'binary-hex-octal-calculator', 'matrix-calculator', 'random-word-generator',
  'zalgo-text-generator', 'small-text-generator', 'prefix-suffix-adder', 'list-to-csv-converter',
  'text-to-binary-converter', 'binary-to-text-converter', 'morse-code-converter', 'ascii-art-generator',
  'emoji-picker', 'invisible-character-generator', 'palindrome-checker', 'anagram-solver',
  'essay-thesis-generator', 'keyword-density-checker', 'slug-generator', 'readability-score-checker',
  'bio-username-generator', 'hashtag-generator', 'youtube-title-description-checker', 'line-number-adder',
  'wheel-spinner', 'coin-flip-dice-roller', 'words-to-number-converter', 'volume-converter',
  'data-storage-converter', 'data-transfer-speed-converter', 'pressure-converter', 'energy-converter',
  'power-converter', 'angle-converter', 'time-converter', 'frequency-converter',
  'fuel-economy-converter', 'cooking-measurement-converter', 'shoe-size-converter', 'clothing-size-converter',
  'dpi-ppi-calculator', 'aspect-ratio-calculator', 'px-to-rem-converter', 'online-alarm-clock',
  'week-number-calculator', 'leap-year-checker', 'julian-date-converter', 'bangla-date-converter',
  'roi-calculator', 'gst-calculator', 'steps-to-calories-calculator', 'working-days-calculator',
  'dog-age-calculator', 'cat-age-calculator', 'love-compatibility-calculator', 'down-payment-calculator',
  'auto-loan-calculator', 'inflation-calculator', 'cpm-calculator', 'ctr-calculator',
  'engagement-rate-calculator', 'youtube-money-calculator', 'adsense-revenue-calculator', 'weather',
  'translate', 'full-forms-abbreviations', 'math-physics-formulas', 'periodic-table',
  'country-calling-codes', 'daily-quotes-wishes', 'html-entity-encoder-decoder', 'csv-to-json-converter',
  'sql-formatter', 'currency-converter', 'screen-recorder', 'internet-speed-test',
  'signature-maker', 'image-to-text-ocr', 'focus-workspace', 'ai-pdf-summarizer',
  'ai-grammar-checker', 'ai-math-solver', 'ai-resume-tailor', 'admission-score-calculator',
  'daily-walking-goal-calculator', 'currency-remittance-calculator', 'job-circular-links', 'interview-questions',
  'application-letter-writer', 'calendar-3-in-1', 'passport-visa-photo-maker', 'ai-prompt-builder',
  'hook-title-generator', 'ai-text-humanizer', 'freelancer-hourly-rate-calculator', 'loan-emi-comparison-calculator',
  'length-converter', 'weight-converter', 'temperature-converter', 'speed-converter',
  'area-unit-converter', 'pdf-to-text-converter', 'ielts-band-calculator', 'blood-pressure-checker',
  'blood-sugar-checker', 'gas-bill-calculator', 'e-passport-fee-calculator', 'gold-value-calculator',
  'text-summarizer', 'spell-checker', 'lesson-plan-maker', 'cron-expression-explainer',
  'svg-to-png-converter', 'image-grid-splitter', 'overtime-pay-calculator', 'cgpa-target-planner',
  'study-abroad-cost-estimator', 'wedding-budget-planner', 'slogan-generator', 'business-name-generator',
  'graphing-calculator', 'crypto-converter', 'ip-checker', 'voice-recorder',
  'zip-maker', 'extract-zip', 'file-type-detector', 'hex-viewer',
  'batch-rename', 'file-to-base64', 'base64-to-file', 'duplicate-file-finder',
  'split-file', 'join-files', 'audio-converter', 'daily-horoscope',
  'time-use-calculator', 'quote-generator', 'purchase-order-generator', 'packing-slip-generator',
  'credit-note-generator', 'timesheet-invoice', 'add-days-to-date', 'passphrase-generator',
  'encrypt-text', 'decrypt-text', 'text-redactor', 'totp-generator',
  'instagram-line-breaks', 'thread-splitter', 'url-cleaner', 'utm-builder',
  'og-image-maker', 'audio-trimmer', 'audio-volume-booster', 'audio-speed-changer',
  'noise-generator', 'video-to-gif', 'mess-meal-rate-calculator', 'freelance-platform-fee-calculator',
  'ielts-pte-toefl-score-converter', 'application-deadline-tracker', 'percentage-calculator', 'vat-calculator',
  'salary-net-pay-calculator', 'festival-bonus-calculator', 'gratuity-calculator', 'provident-fund-calculator',
  'loan-eligibility-calculator', 'calorie-burn-calculator', 'waist-to-hip-ratio-calculator', 'one-rep-max-calculator',
  'vo2-max-estimator', 'exam-marks-needed-calculator', 'study-hours-planner', 'tuition-fee-calculator',
  'density-converter', 'force-converter', 'torque-converter', 'apr-calculator',
  'depreciation-calculator', 'moon-phase-calculator', 'work-hours-calculator', 'contrast-ratio-checker',
  'color-palette-generator', 'hourly-to-salary-converter', 'wind-chill-calculator', 'heat-index-calculator',
  'dew-point-calculator', 'decibel-calculator', 'flow-rate-converter', 'cagr-calculator',
  'rule-of-72-calculator', 'stock-average-calculator', 'dividend-yield-calculator', 'loan-balance-calculator',
  'salary-increment-calculator', 'waist-to-height-ratio-calculator', 'daily-protein-calculator', 'cholesterol-checker',
  'blood-donation-eligibility-checker', 'book-reading-goal-calculator', 'presentation-time-calculator', 'library-fine-calculator',
  'paint-needed-calculator', 'tile-calculator', 'concrete-calculator', 'brick-calculator',
  'solar-panel-calculator', 'ups-backup-calculator', 'illuminance-converter', 'angular-velocity-converter',
  'paper-size-converter', 'tyre-size-calculator', 'download-time-calculator', 'ring-size-converter',
  'battery-life-calculator', 'video-file-size-calculator', 'subnet-calculator', 'online-class-data-calculator',
  'vocabulary-goal-calculator', 'class-percentile-calculator', 'sip-calculator', 'loan-prepayment-calculator',
  'rent-vs-buy-calculator', 'emergency-fund-calculator', 'child-education-fund-calculator', 'real-salary-increase-calculator',
  'sleep-debt-calculator', 'calorie-deficit-calculator', 'steps-to-distance-calculator', 'smoking-cost-calculator',
  'caffeine-intake-calculator', 'syllabus-completion-calculator', 'viscosity-converter', 'ohms-law-calculator',
  'bulb-wattage-converter', 'recipe-scaler', 'curtain-size-calculator', 'wallpaper-rolls-calculator',
  'garden-soil-calculator', 'water-tank-calculator', 'generator-fuel-calculator', 'fence-calculator',
  'carpet-calculator', 'internet-data-usage-calculator', 'retirement-corpus-calculator', 'education-loan-emi-calculator',
  'salary-growth-projector', 'net-worth-calculator', 'debt-to-income-ratio-calculator', 'savings-rate-calculator',
  'body-water-calculator', 'lean-body-mass-calculator', 'medicine-dosage-calculator', 'resting-heart-rate-checker',
  'revision-scheduler', 'assignment-workload-planner', 'fixed-deposit-calculator', 'recurring-deposit-calculator',
  'sanchayapatra-calculator', 'home-loan-emi-calculator', 'car-loan-emi-calculator', 'personal-loan-emi-calculator',
  'bike-loan-emi-calculator', 'receipt-maker', 'rent-receipt-generator', 'isbn-validator',
  'iban-validator', 'imei-checker', 'period-tracker', 'conception-date-calculator',
  'baby-age-calculator', 'baby-name-generator', 'final-grade-calculator', 'reading-speed-calculator',
  'syllable-counter', 'sentence-counter', 'screen-size-calculator', 'zodiac-sign-calculator',
  'numerology-calculator', 'loan-affordability-calculator', 'credit-card-emi-calculator', 'future-value-calculator',
  'present-value-calculator', 'effective-annual-rate-calculator', 'vehicle-tax-calculator', 'land-tax-calculator',
  'driving-licence-fee-calculator', 'electricity-unit-calculator', 'ac-tonnage-calculator', 'steel-weight-calculator',
  'email-validator', 'pregnancy-week-calculator', 'diabetes-risk-calculator', 'marks-percentage-calculator',
  'grade-point-calculator', 'percentage-to-gpa-calculator', 'cgpa-calculator', 'chinese-zodiac-calculator',
  'friendship-calculator', 'fitra-calculator', 'cricket-run-rate-calculator', 'cricket-strike-rate-calculator',
  'phone-number-validator', 'mobile-budget-picker', 'bazar-budget-calculator', 'rent-increase-calculator',
  'gold-loan-calculator', 'salary-breakdown-calculator', 'leave-encashment-calculator', 'pension-calculator',
  'income-tax-rebate-calculator', 'bus-fare-calculator', 'gas-cylinder-cost-calculator', 'mobile-recharge-calculator',
  'house-rent-allowance-calculator', 'staircase-calculator', 'plaster-calculator', 'body-frame-size-calculator',
  'pregnancy-weight-gain-calculator', 'blood-alcohol-calculator', 'destiny-number-calculator', 'lucky-number-calculator',
  'cricket-economy-rate-calculator', 'cricket-required-run-rate-calculator', 'caesar-cipher-encoder', 'character-frequency-counter',
  'acronym-generator', 'vision-acuity-converter', 'scholarship-eligibility-checker', 'bike-mileage-calculator',
  'print-cost-calculator', 'unit-price-comparison-calculator', 'exam-time-per-question-calculator', 'cash-note-counter',
  'shared-electricity-bill-splitter', 'irregular-plot-area', 'corrugated-tin-sheet-calculator', 'rainwater-harvesting-calculator',
  'septic-tank-size-calculator', 'inventory-eoq-calculator', 'chess-elo-calculator', 'nd-filter-exposure-calculator',
  'resistor-color-code-calculator', 'leave-accrual-calculator', 'child-height-predictor', 'ph-calculator',
  'qurbani-share-meat-calculator', 'fertilizer-dose-calculator', 'wedding-guest-food-calculator',
  // Fifteen-tool batch, 31 Dec 2026 (math + utility gaps); redeploy trigger.
  'mixed-number-calculator', 'scientific-notation-converter', 'fraction-to-decimal-converter',
  'decimal-to-fraction-converter', 'slope-calculator', 'distance-calculator', 'midpoint-calculator',
  'z-score-calculator', 'sample-size-calculator', 'fibonacci-calculator', 'time-calculator',
  'list-randomizer', 'mac-address-generator', 'reaction-time-test', 'keyboard-tester', 'pdf-tools',
  'image-tools', 'finance-calculators', 'health-calculators', 'education-tools',
  'job-tools', 'teacher-tools', 'text-tools', 'developer-tools',
  'data-conversion-tools', 'design-tools', 'business-tools', 'privacy-security-tools',
  'social-media-tools', 'daily-life-tools', 'video-audio-tools', 'math-calculators',
]);
const BARE_EXACT = new Set([
  'bcs', 'bank', 'primary', 'ntrca', 'admission', 'guides', 'support',
  'suggestions', 'skills', 'search', 'study', 'about', 'why-eduvelto', 'founder',
  'contact', 'privacy', 'privacy-policy', 'eduprep-privacy', 'tools-app-privacy', 'terms', 'editorial-policy',
  'content-accuracy', 'certificate-policy', 'disclaimer', 'install',
  'ai-teacher', 'ai-assistant', 'register', 'register/role', 'login',
  'offline', 'profile', 'profile/guardian-links', 'dashboard', 'student',
  'teacher', 'guardian', 'teacher/register', 'directory', 'exam',
  'free-quiz', 'mock-exam', 'live-exam', 'routine', 'progress', 'social',
]);
// First segments whose bare /x/* family always has a top-level
// LegacyRedirect route (any depth redirects client-side to /bn/...).
const BARE_WILDCARD_FAMILIES = new Set([
  'admissions', 'jobs', 'learn', 'opportunities', 'library',
  'books', 'lessons', 'health', 'life', 'tools',
]);

// Converter pair registry mirror (20 Dec 2026, accel-v7 lane2) —
// plain-JS copy of src/lib/lifeConverters.ts unit ids +
// SITEMAP_FROM_UNITS and src/lib/convertPairs.ts UNIT_SLUG_ALIASES.
// convert/:pair is a CLOSED set like tools/:slug: a real registry
// pair (or an alias spelling the client redirects to one) is known;
// anything else (zzz-to-yyy, usd-to-bdt, kg-to-kg) 404s instead of
// serving the 200 home shell. Pairs outside the 74 sitemap subset
// are noindex, follow (isNoindexFollowPath below).
const CONVERT_UNITS_BY_CATEGORY = [
  ['mm', 'cm', 'm', 'km', 'in', 'ft', 'yd', 'mi'],
  ['g', 'kg', 'mg', 't', 'oz', 'lb', 'mon', 'ser', 'tola'],
  ['ml', 'l', 'm3', 'tsp', 'tbsp', 'cup', 'gal'],
  ['m2', 'km2', 'ft2', 'acre', 'ha', 'decimal', 'katha', 'bigha'],
  ['ms', 'kmh', 'mph', 'knot'],
  ['c', 'f', 'k'],
];
const CONVERT_SITEMAP_FROM = [
  ['cm', 'm', 'km', 'in', 'ft', 'mi'],
  ['g', 'kg', 'oz', 'lb'],
  ['ml', 'l', 'cup', 'gal'],
  ['m2', 'ft2', 'acre', 'decimal', 'katha', 'bigha'],
  ['kmh', 'mph'],
  ['c', 'f', 'k'],
];
const CONVERT_UNIT_ALIASES = {
  lbs: 'lb', pounds: 'lb', feet: 'ft', inches: 'in', miles: 'mi',
  yards: 'yd', gallons: 'gal', ounces: 'oz', cups: 'cup',
  teaspoons: 'tsp', tablespoons: 'tbsp', kilograms: 'kg',
  kilogram: 'kg', grams: 'g', gram: 'g', meters: 'm', metres: 'm',
  meter: 'm', metre: 'm', kilometers: 'km', kilometres: 'km',
  kilometer: 'km', kilometre: 'km', liters: 'l', litres: 'l',
  liter: 'l', litre: 'l', millimeters: 'mm', millimetres: 'mm',
  centimeters: 'cm', centimetres: 'cm',
};
const CONVERT_SITEMAP_SLUGS = new Set([
  'cm-to-m',
  'cm-to-in',
  'cm-to-ft',
  'm-to-cm',
  'm-to-km',
  'm-to-in',
  'm-to-ft',
  'km-to-m',
  'km-to-mi',
  'in-to-cm',
  'in-to-m',
  'in-to-ft',
  'ft-to-cm',
  'ft-to-m',
  'ft-to-in',
  'mi-to-m',
  'mi-to-km',
  'mi-to-ft',
  'g-to-kg',
  'g-to-oz',
  'g-to-lb',
  'g-to-ser',
  'g-to-tola',
  'kg-to-g',
  'kg-to-oz',
  'kg-to-lb',
  'kg-to-mon',
  'kg-to-ser',
  'kg-to-tola',
  'oz-to-g',
  'oz-to-kg',
  'lb-to-g',
  'lb-to-kg',
  'lb-to-oz',
  'ml-to-l',
  'ml-to-tbsp',
  'ml-to-cup',
  'l-to-ml',
  'l-to-tbsp',
  'l-to-cup',
  'l-to-gal',
  'cup-to-ml',
  'cup-to-l',
  'cup-to-tbsp',
  'gal-to-ml',
  'gal-to-l',
  'm2-to-ft2',
  'm2-to-decimal',
  'm2-to-katha',
  'ft2-to-m2',
  'ft2-to-decimal',
  'acre-to-m2',
  'acre-to-ft2',
  'acre-to-decimal',
  'acre-to-bigha',
  'decimal-to-m2',
  'decimal-to-ft2',
  'decimal-to-acre',
  'decimal-to-katha',
  'decimal-to-bigha',
  'katha-to-m2',
  'katha-to-ft2',
  'katha-to-decimal',
  'bigha-to-acre',
  'bigha-to-decimal',
  'bigha-to-katha',
  'kmh-to-ms',
  'kmh-to-mph',
  'mph-to-ms',
  'mph-to-kmh',
  'c-to-f',
  'c-to-k',
  'f-to-c',
  'k-to-c',
]);
/** Resolve a convert slug to { from, to, sitemap } or null. */
export function resolveConvertPairEdge(slug) {
  const m = /^([a-z0-9]+)-to-([a-z0-9]+)$/.exec(slug || '');
  if (!m) return null;
  const from = CONVERT_UNIT_ALIASES[m[1]] ?? m[1];
  const to = CONVERT_UNIT_ALIASES[m[2]] ?? m[2];
  if (from === to) return null;
  for (let i = 0; i < CONVERT_UNITS_BY_CATEGORY.length; i += 1) {
    const units = CONVERT_UNITS_BY_CATEGORY[i];
    if (units.includes(from) && units.includes(to)) {
      return { from, to, sitemap: CONVERT_SITEMAP_SLUGS.has(`${from}-to-${to}`) };
    }
  }
  return null;
}

function isKnownLangPrefixed(rest) {
  if (rest.length === 0) return true; // /:lang home
  if (LANG_EXACT.has(rest.join('/'))) return true;
  const [a, b, c, d] = rest;
  switch (a) {
    case 'admissions': {
      // Question SEO Phase B (4 Dec 2026): the practice-group pages
      // are a CLOSED slug set — a known group serves its prerendered
      // file, an unknown slug 404s instead of serving the shell.
      if (b === 'practice-drafts') return rest.length === 3 && ADMISSION_PRACTICE_GROUP_SLUGS.has(c);
      if (rest.length === 3) return true; // :institution/:unit, incl. national-university/:tab
      if (b === 'national-university' && d === 'subjects') {
        return rest.length === 5 || rest.length === 6; // .../subjects/:subject[/:topic]
      }
      return false;
    }
    case 'jobs': {
      // Question SEO Phase B (4 Dec 2026): the practice-group pages
      // are a CLOSED slug set — a known group serves its prerendered
      // file, an unknown slug 404s instead of serving the shell. This
      // MUST come before the generic rest.length === 3 fall-through
      // (jobs/:exam/:tab) below, which would match any slug.
      if (b === 'practice-drafts') return rest.length === 3 && JOB_PRACTICE_GROUP_SLUGS.has(c);
      if (b === 'grade-11-20' && c === 'typing') return false; // 301s to /tools/typing-speed-test
      if (rest.length === 2) return true; // jobs/:exam
      if (rest.length === 3) return true; // jobs/:exam/:tab
      if (rest.length === 4) {
        // jobs/:exam/subjects/:subject, jobs/:exam/written/:questionId,
        // jobs/wrong-answers/practice/:topicId, jobs/grade-11-20/posts/:postSlug
        return (
          c === 'subjects' || c === 'written' ||
          (b === 'wrong-answers' && c === 'practice') ||
          (b === 'grade-11-20' && c === 'posts')
        );
      }
      if (rest.length === 5) {
        // jobs/:exam/subjects/:subject/:topic,
        // jobs/bcs/practice/english/:category
        return c === 'subjects' || (b === 'bcs' && c === 'practice' && d === 'english');
      }
      return false;
    }
    case 'learn': {
      // learn/practice[...] removed 22 Dec 2026 — 301s to admissions
      // in handleRequest before the matcher runs; never a known route.
      return rest.length === 2 && LEARN_GUIDE_SLUGS.has(b);
    }
    case 'guides':
      return rest.length === 2 && GUIDE_SLUGS.has(b);
    case 'dictionary':
      // 30 Nov 2026 (World Dictionary integration): hub, 11 tabs,
      // submit, and :word — all max 2 segments after the language.
      return rest.length === 1 || rest.length === 2;
    case 'english-course': {
      // 30 Nov 2026 (English course integration) + Batch 6 (3 Dec 2026):
      // the Academy is deleted — Speak IS the English course. Hub (1);
      // levels 3–5 stay known on purpose (2) — the server 301s them to
      // the hub (TOOL_REDIRECTS above) and the client Navigate-redirects;
      // they must NOT 404. The deleted Academy routes (level-1/2,
      // grammar, certificate, speak bare hub, level exams, level lessons,
      // picture-description, challenges) are NOT known here — TOOL_REDIRECTS
      // 301s them before the matcher runs, so they must never serve the
      // shell. Level numbers are pinned to 3–5 — level-6+ does not exist
      // and must 404, not serve the shell.
      // Speak (1 Dec 2026 + Batch 6): review + placement + daily +
      // roleplay + shop + games + certificate (3), unit/lesson/
      // guidebook + slug (4), exam/<unit> (4), games/<slug> (4, Phase B).
      if (rest.length === 1) return true;
      if (rest.length === 2) return /^level-[3-5]$/.test(b);
      if (rest.length === 3) {
        if (b === 'speak') return c === 'review' || c === 'placement' || c === 'daily' || c === 'roleplay' || c === 'shop' || c === 'games' || c === 'certificate';
        return false;
      }
      if (rest.length === 4) {
        if (b === 'speak') {
          if (c === 'unit' || c === 'lesson' || c === 'guidebook' || c === 'exam') return true;
          const d = rest[3];
          return c === 'games' && SPEAK_GAME_SLUGS.has(d);
        }
        return false;
      }
      return false;
    }
    case 'store':
      // Hub (1) + one landing page per known product slug (2).
      return rest.length === 1 || (rest.length === 2 && STORE_SLUGS.has(b));
    case 'answers':
      // Day 4 (1 Dec 2026): hub (1) + one page per known slug (2).
      // Unknown slugs render the not-found card, so they must 404.
      return rest.length === 1 || (rest.length === 2 && VERIFIED_ANSWERS_SLUGS.has(b));
    case 'news':
      // Eduvelto News (2 Dec 2026): hub (1) + one page per known
      // slug (2). Unknown slugs render the not-found card, so they
      // must 404.
      return rest.length === 1 || (rest.length === 2 && NEWS_SLUGS.has(b));
    case 'services':
      // Bangladesh Services hub (3 Dec 2026): hub (1) + one page
      // per known guide slug (2). Unknown slugs render the
      // not-found card, so they must 404.
      return rest.length === 1 || (rest.length === 2 && SERVICES_SLUGS.has(b));
    case 'sports':
      // Eduvelto Sports (2 Dec 2026): hub (1) + match scorecard (4):
      // sports/match/:sport/:id — sport is cricket|soccer, id is the
      // TheSportsDB event id. Unknown shapes must 404.
      if (rest.length === 1) return true;
      return rest.length === 4 && b === 'match' && (c === 'cricket' || c === 'soccer');
    case 'games':
      // Eduvelto Games (2 Dec 2026): hub (1) + wordle/
      // amar-jibon/2048/sudoku/reaction/math-duel/perfect-circle/
      // infinite-alchemy/human-benchmark/spend-billionaire-money/
      // suika/password-game/higher-or-lower/map-pin/runner/
      // color-blind (2). Unknown slugs must 404. (/games/life
      // 301s to /games/amar-jibon — see TOOL_REDIRECTS above.
      // /games/circle 301s to /games/perfect-circle — 7 Dec 2026,
      // coordinator #8: the duplicate old circle game was removed.)
      return rest.length === 1 || (rest.length === 2 && (b === 'wordle' || b === 'amar-jibon' || b === 'amar-jibon-3d' || b === '2048' || b === 'sudoku' || b === 'reaction' || b === 'math-duel' || b === 'perfect-circle' || b === 'infinite-alchemy' || b === 'human-benchmark' || b === 'spend-billionaire-money' || b === 'suika' || b === 'password-game' || b === 'higher-or-lower' || b === 'map-pin' || b === 'runner' || b === 'color-blind' || b === 'drive-3d' || b === 'number-memory' || b === 'word-scramble'));
    case 'opportunities':
      // cv-builder retired 16 Dec 2026 — 301s to /tools/cv-builder,
      // must not serve the shell as a known route.
      return rest.length === 2 && b !== 'cv-builder';
    case 'tools':
      // Hub is in LANG_EXACT; one page per known tool/category-hub
      // slug (closed set). Unknown slugs render the not-found card,
      // so they must 404 instead of soft-404ing with 200.
      return rest.length === 2 && TOOL_SLUGS.has(b);
    case 'library':
    case 'lessons':
    case 'smartboard':
    case 'verify':
      return rest.length === 2; // :param id/slug
    case 'convert':
      // CLOSED set (20 Dec 2026, accel-v7 lane2): only a real
      // registry pair (or alias spelling) is known; unknown pairs
      // 404 instead of serving the 200 home shell.
      return rest.length === 2 && resolveConvertPairEdge(b) !== null;
    case 'books':
      return rest.length === 2 || (rest.length === 4 && c === 'chapters');
    default:
      return false;
  }
}

function isKnownBare(segs) {
  const [a, b, c] = segs;
  // Bare tools family is a CLOSED set like the lang-prefixed one:
  // hub + known tool/category-hub slugs only, unknown slugs 404.
  if (a === 'tools') return segs.length === 1 || (segs.length === 2 && TOOL_SLUGS.has(b));
  // No lessons hub route (only lessons/:lessonId, 23 Dec 2026
  // audit): bare /lessons is unknown, not a wildcard family page.
  if (a === 'lessons' && segs.length === 1) return false;
  if (BARE_WILDCARD_FAMILIES.has(a)) return true;
  if (a === 'admin' || a === 'ceo') return true; // /admin, /admin/*, /ceo, /ceo/*
  if (a === 'app') return true; // /app, /app/* — Eduvelto app screens (10 Dec 2026)
  if (BARE_EXACT.has(segs.join('/'))) return true;
  if (a === 'subjects' && segs.length === 2) return true; // /subjects/:subjectId
  if (a === 'quiz') {
    return segs.length === 2 || (segs.length === 4 && c === 'result');
  }
  if (a === 'verify' && segs.length === 2) return true; // /verify/:id
  if (a === 'embed' && segs.length === 2) return true; // /embed/:slug
  return false;
}

/** Pure route matcher (exported for unit testing): does this
 *  trailing-slash-normalised pathname match a known client route?
 *  Returns false only for paths the React router would render as
 *  NotFoundPage (or redirect to a path that would). */
export function isKnownRoute(cleanPath) {
  if (cleanPath === '/') return true;
  const segs = cleanPath.split('/').filter(Boolean);
  if (segs.length === 0) return true;
  if (SUPPORTED_LANGS.has(segs[0])) return isKnownLangPrefixed(segs.slice(1));
  return isKnownBare(segs);
}

// Dictionary word pages (15 Dec 2026): complete words passed ~6,100,
// so bn+en prerendered word HTML alone was 12,244 files and dist
// crossed Cloudflare Pages' 20,000-file deployment limit — every
// build from dictionary batch 207 on failed validation and
// production silently stayed on batch 206. Word pages are now
// served here from ONE dist/dictionary-words.json + ONE
// dist/dictionary-shell.html (both written by scripts/prerender.mjs):
// the head below mirrors src/lib/seo.ts's /dictionary/:word branch
// (title/description formulas, canonical, hreflang bn/en/x-default,
// DefinedTerm for complete words, noindex for thin words) and the
// body carries the real meaning/definition/example as visible text.
// Unknown slugs get a real 404. Any data/shell fetch failure falls
// back to the SPA shell (200) — this branch must never 500 a word
// page that worked before.
const DICTIONARY_TABS = new Set([
  'translator', 'pronunciation', 'explorer', 'synonyms', 'idioms',
  'academic-dictionary', 'my-vocabulary', 'my-history',
  'word-of-the-day', 'voice-search', 'specialized-dictionaries',
  'submit-word',
]);
let dictionaryCache = null;
export function __resetDictionaryCacheForTests() {
  dictionaryCache = null;
}
async function loadDictionaryAssets(context, url) {
  if (!dictionaryCache) {
    dictionaryCache = (async () => {
      const [dataRes, shellRes, removedRes] = await Promise.all([
        context.env.ASSETS.fetch(new URL('/dictionary-words.json', url)),
        context.env.ASSETS.fetch(new URL('/dictionary-shell.html', url)),
        // Removed phrase slugs (cleaned dictionary deploy 31 Dec 2026):
        // optional asset — a missing/invalid file means no 410s, never
        // a failed word page.
        context.env.ASSETS.fetch(new URL('/dictionary-removed.json', url)).catch(() => null),
      ]);
      if (!dataRes.ok || !shellRes.ok) throw new Error('dictionary assets missing');
      const data = await dataRes.json();
      const shell = await shellRes.text();
      if (!shell.includes('<!--DICT_HEAD-->') || !shell.includes('<!--DICT_BODY-->')) {
        throw new Error('dictionary shell markers missing');
      }
      let removed = new Set();
      try {
        if (removedRes && removedRes.ok) {
          const list = await removedRes.json();
          if (Array.isArray(list)) removed = new Set(list.filter((x) => typeof x === 'string'));
        }
      } catch { removed = new Set(); }
      return { data, shell, removed };
    })();
    // A failed load must not poison the isolate for its lifetime.
    dictionaryCache.catch(() => { dictionaryCache = null; });
  }
  return dictionaryCache;
}
const escapeHtml = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const DICT_ORG_JSON_LD = {
  '@context': 'https://schema.org', '@type': 'Organization',
  '@id': 'https://eduvelto.com#organization', name: 'Eduvelto',
  alternateName: 'এডুভেল্টো', url: 'https://eduvelto.com',
  logo: 'https://eduvelto.com/logo.png', slogan: 'Learn Without Limits, Grow Beyond Horizons',
  description: 'A Smarter World of Learning — a free Bangladeshi digital education and life services platform: a digital library, job and admission preparation with MCQ practice, career guidance and everyday life services, for students from Class 9 to HSC (SSC and HSC, plus Madrasa and Technical streams).',
  foundingDate: '2026',
  foundingLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', addressCountry: 'BD', addressLocality: "Cox's Bazar" } },
  founder: { '@type': 'Person', '@id': 'https://eduvelto.com/founder#person', name: 'Ali Hasan Mohammed Mizan', jobTitle: 'Founder & CEO' },
  areaServed: { '@type': 'Country', name: 'Bangladesh' },
  knowsAbout: ['Free education in Bangladesh', 'BCS preparation', 'Bank job preparation', 'Primary teacher recruitment preparation', 'NTRCA teacher registration preparation', 'National University admission preparation'],
  sameAs: ['https://www.youtube.com/@EduveltoBD', 'https://www.linkedin.com/company/eduvelto', 'https://www.facebook.com/EduveltoBD'],
};
const DICT_WEBSITE_JSON_LD = {
  '@context': 'https://schema.org', '@type': 'WebSite',
  '@id': 'https://eduvelto.com#website', name: 'Eduvelto',
  alternateName: 'এডুভেল্টো', url: 'https://eduvelto.com',
  description: 'A Smarter World of Learning — a free digital education platform from Bangladesh.',
  inLanguage: ['bn', 'en'], // bn/en only (owner order 22 Dec 2026)
  publisher: { '@id': 'https://eduvelto.com#organization' },
};
// Related-word links for the static word-page body (19 Dec 2026):
// crawlers previously saw no word-to-word internal links — related
// words rendered client-side only. Order (21 Dec 2026, AdSense
// dictionary lane): genuinely related words FIRST — core words
// sharing an exact Bangla sense token with this entry (entry[3],
// e.g. মধ্যে: in/into/between/among/within/amid; 426 of the 1,811
// core words have such a neighbour, incl. 41 of the 337 core words
// whose synonyms record is empty) — then prev/next neighbours in
// data order, then same-initial words in data (frequency) order,
// capped at 8, self and duplicates skipped. Derived only from
// recorded senses; nothing is invented. (30 Dec 2026: noindex
// words ARE linked — the indexable core is 0, so excluding
// entry[6] === 1 emptied every related list and left static word
// pages at 48-83 words; pages stay noindex, follow.)
export function dictionaryRelatedSlugs(data, slug, limit = 8) {
  const slugs = Object.keys(data);
  const idx = slugs.indexOf(slug);
  if (idx === -1) return [];
  const out = [];
  const push = (s) => {
    if (!s || out.length >= limit || s === slug || out.includes(s)) return;
    if (!data[s]) return;
    out.push(s);
  };
  const sensesOf = (entry) =>
    new Set(
      String(entry?.[3] ?? '')
        .split(/[;,]/)
        .map((s) => s.trim().replace(/[।.]+$/, '').trim())
        .filter((s) => s.length >= 2),
    );
  const ownSenses = sensesOf(data[slug]);
  if (ownSenses.size) {
    for (const s of slugs) {
      if (out.length >= limit) break;
      if (s === slug || !data[s]) continue;
      for (const sense of sensesOf(data[s])) {
        if (ownSenses.has(sense)) {
          push(s);
          break;
        }
      }
    }
  }
  push(slugs[idx - 1]);
  push(slugs[idx + 1]);
  const letter = slug.charAt(0).toLowerCase();
  for (const s of slugs) {
    if (out.length >= limit) break;
    if (s.charAt(0).toLowerCase() === letter) push(s);
  }
  return out;
}
const DICT_POS_LABELS = {
  n: ['বিশেষ্য', 'noun'], v: ['ক্রিয়া', 'verb'], adj: ['বিশেষণ', 'adjective'],
  adv: ['ক্রিয়া বিশেষণ', 'adverb'], pron: ['সর্বনাম', 'pronoun'],
  prep: ['অব্যয়', 'preposition'], det: ['নির্দেশক', 'determiner'],
  num: ['সংখ্যা', 'number'], conj: ['সংযোজক', 'conjunction'],
  aux: ['সহায়ক ক্রিয়া', 'auxiliary verb'], interj: ['বিস্ময়বোধক', 'interjection'],
};
export function buildDictionaryWordPage(shell, lang, slug, entry, related = []) {
  const [word, pos, def, bn, example, ipa, thinFlag, enrichment] = entry;
  const thin = thinFlag === 1;
  // Owner decision 19 Dec 2026: EVERY English dictionary entry is
  // noindex, follow (near-identical bn/en twin = Low Value risk);
  // canonical en->bn was explicitly rejected. Pages stay live for
  // users with their own self-canonical; the bn core stays indexable.
  const noindex = thin || lang === 'en';
  const bnSense = (bn.split(/[;,]/)[0] || '').trim().replace(/[।.]+$/, '').trim() || null;
  const canonical = `https://eduvelto.com/${lang}/dictionary/${slug}`;
  let title;
  let description;
  if (lang === 'bn') {
    // 300-word pilot core (owner 30 Dec 2026): entry[6]=0 only for
    // core words; their bn title matches '<word> meaning in bengali'.
    const coreTitle = !thin && bnSense ? `${slug} Meaning in Bengali (${bnSense}) | Eduvelto` : null;
    title = coreTitle && coreTitle.length <= 60 ? coreTitle : `${slug} meaning — বাংলা অর্থ ও উচ্চারণ | Eduvelto`;
    const withBn = bnSense
      ? `${slug} শব্দের বাংলা অর্থ: ${bnSense}। সংজ্ঞা, উদাহরণ বাক্য ও উচ্চারণ — Eduvelto অভিধান। সম্পূর্ণ বিনামূল্যে।`
      : null;
    description = withBn && withBn.length <= 160
      ? withBn
      : `${slug} শব্দের বাংলা অর্থ, সংজ্ঞা, উদাহরণ বাক্য ও উচ্চারণ — Eduvelto অভিধান। সম্পূর্ণ বিনামূল্যে।`;
  } else {
    const titleWithBn = bnSense ? `${slug} Meaning in Bengali (${bnSense}) | Eduvelto` : null;
    title = titleWithBn && titleWithBn.length <= 60 ? titleWithBn : `${slug} Meaning in Bengali | Eduvelto`;
    const descWithBn = bnSense
      ? `Meaning of "${slug}" in Bengali (Bangla): ${bnSense} — definition, example sentence and pronunciation. Free Eduvelto Dictionary.`
      : null;
    description = descWithBn && descWithBn.length <= 160
      ? descWithBn
      : `Meaning of "${slug}" in Bengali (Bangla), with definition, example sentence and pronunciation — free Eduvelto Dictionary.`;
  }
  const jsonLd = [
    DICT_ORG_JSON_LD,
    DICT_WEBSITE_JSON_LD,
    {
      '@context': 'https://schema.org', '@type': 'WebPage',
      '@id': `${canonical}#webpage`, url: canonical, name: title,
      description, inLanguage: [lang],
      isPartOf: { '@id': 'https://eduvelto.com#website' },
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: lang === 'bn' ? 'হোম' : 'Home', item: `https://eduvelto.com/${lang}/` },
        { '@type': 'ListItem', position: 2, name: lang === 'bn' ? 'অভিধান' : 'Dictionary', item: `https://eduvelto.com/${lang}/dictionary` },
        { '@type': 'ListItem', position: 3, name: slug, item: canonical },
      ],
    },
  ];
  if (!thin) {
    jsonLd.push({
      '@context': 'https://schema.org', '@type': 'DefinedTerm',
      '@id': `${canonical}#term`, name: slug, description,
      inLanguage: lang, url: canonical,
      inDefinedTermSet: {
        '@type': 'DefinedTermSet',
        name: lang === 'bn' ? 'Eduvelto অভিধান' : 'Eduvelto Dictionary',
        url: `https://eduvelto.com/${lang}/dictionary`,
      },
    });
  }
  const head = [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}" />`,
    noindex ? '<meta name="robots" content="noindex, follow" />' : '',
    `<link rel="canonical" href="${canonical}" />`,
    // Slice D (18 Dec 2026): a noindexed word page carries no
    // hreflang. Since the 19 Dec 2026 en-entry noindex decision the
    // indexable bn core advertises ONLY itself (bn + x-default -> bn):
    // listing the noindexed en twin would be a conflicting signal.
    ...(noindex
      ? []
      : [
          `<link rel="alternate" hreflang="bn" href="https://eduvelto.com/bn/dictionary/${slug}" />`,
          `<link rel="alternate" hreflang="x-default" href="https://eduvelto.com/bn/dictionary/${slug}" />`,
        ]),
    '<meta property="og:type" content="website" />',
    '<meta property="og:site_name" content="Eduvelto" />',
    `<meta property="og:locale" content="${lang === 'bn' ? 'bn_BD' : 'en_US'}" />`,
    `<meta property="og:locale:alternate" content="${lang === 'bn' ? 'en_US' : 'bn_BD'}" />`,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:url" content="${canonical}" />`,
    '<meta property="og:image" content="https://eduvelto.com/og-image.jpg" />',
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
    '<meta name="twitter:image" content="https://eduvelto.com/og-image.jpg" />',
    ...jsonLd.map((obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`),
  ].filter(Boolean).join('\n    ');
  // Static enrichment (AdSense audit Part B blocker 3, 19 Dec
  // 2026): core words carry entry[7] = [cefr, synonyms, antonyms,
  // bnExample, wordFamily, collocations] from the existing data
  // files (scripts/prerender.mjs buildDictionaryEnrichment). It
  // renders into the raw HTML so crawlers see the same depth the
  // JS page shows - no filler, only recorded data.
  const [cefr, synonyms, antonyms, bnExample, wordFamily, collocations, ex2, ex2Bn, usageBn, curatedRelated] =
    Array.isArray(enrichment) ? enrichment : ['', [], [], '', [], []];
  // Curated related words (synonyms batch 156, 21 Dec 2026) lead
  // the related-words nav; derived neighbours fill the rest.
  // Single section, capped at 8, self/duplicates skipped.
  const mergedRelated = [];
  for (const [w, sense] of Array.isArray(curatedRelated) ? curatedRelated : []) {
    const s = String(w).toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    if (!s || s === slug || mergedRelated.some((r) => r.slug === s)) continue;
    mergedRelated.push({ slug: s, word: w, bn: sense });
  }
  for (const r of related) {
    if (mergedRelated.length >= 8) break;
    if (!mergedRelated.some((m) => m.slug === r.slug)) mergedRelated.push(r);
  }
  const posLabel = DICT_POS_LABELS[pos] ? DICT_POS_LABELS[pos][lang === 'bn' ? 0 : 1] : pos;
  const wordList = (pairs) =>
    `<ul>${pairs
      .map(([w, sense]) => {
        const wSlug = String(w).toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
        const label = wSlug
          ? `<a href="/${lang}/dictionary/${wSlug}">${escapeHtml(w)}</a>`
          : escapeHtml(w);
        return `<li>${label}${sense ? ` — ${escapeHtml(sense)}` : ''}</li>`;
      })
      .join('')}</ul>`;
  const body = [
    '<main>',
    `<h1>${escapeHtml(word)}${lang === 'bn' ? ' — বাংলা অর্থ' : ' Meaning in Bengali'}</h1>`,
    bn ? `<p>${lang === 'bn' ? 'বাংলা অর্থ' : 'Bengali meaning'}: ${escapeHtml(bn)}</p>` : '',
    posLabel || ipa || cefr
      ? `<p>${escapeHtml(
          [
            posLabel,
            ipa ? `${lang === 'bn' ? 'উচ্চারণ' : 'Pronunciation'}: ${ipa}` : '',
            cefr ? `CEFR ${cefr}` : '',
          ]
            .filter(Boolean)
            .join(' · '),
        )}</p>`
      : '',
    def ? `<h2>${lang === 'bn' ? 'সংজ্ঞা' : 'Definition'}</h2><p>${escapeHtml(def)}</p>` : '',
    example ? `<h2>${lang === 'bn' ? 'উদাহরণ বাক্য' : 'Example sentence'}</h2><p>${escapeHtml(example)}</p>` : '',
    bnExample ? `<p>${lang === 'bn' ? 'বাংলা অনুবাদ' : 'Bangla translation'}: ${escapeHtml(bnExample)}</p>` : '',
    // Stage A second example + usage note (quality-v7, 20 Dec
    // 2026): mirrors DictionaryWordCard so the static HTML a
    // no-JS crawler sees carries the same depth as the JS page.
    ex2 ? `<p>${escapeHtml(ex2)}</p>` : '',
    ex2Bn ? `<p>${lang === 'bn' ? 'বাংলা অনুবাদ' : 'Bangla translation'}: ${escapeHtml(ex2Bn)}</p>` : '',
    usageBn ? `<p><strong>${lang === 'bn' ? 'ব্যবহার: ' : 'Usage: '}</strong>${escapeHtml(usageBn)}</p>` : '',
    synonyms?.length
      ? `<h2>${lang === 'bn' ? 'সমার্থক শব্দ' : 'Synonyms'}</h2>${wordList(synonyms)}`
      : '',
    antonyms?.length
      ? `<h2>${lang === 'bn' ? 'বিপরীত শব্দ' : 'Antonyms'}</h2>${wordList(antonyms)}`
      : '',
    wordFamily?.length
      ? `<h2>${lang === 'bn' ? 'শব্দ পরিবার' : 'Word family'}</h2><p>${wordFamily.map((w) => escapeHtml(w)).join(', ')}</p>`
      : '',
    collocations?.length
      ? `<h2>${lang === 'bn' ? 'সাধারণ ব্যবহার' : 'Common collocations'}</h2><ul>${collocations
          .map((c) => `<li>${escapeHtml(c)}</li>`)
          .join('')}</ul>`
      : '',
    mergedRelated.length
      ? `<nav aria-label="${lang === 'bn' ? 'সম্পর্কিত শব্দ' : 'Related words'}"><h2>${lang === 'bn' ? 'সম্পর্কিত শব্দ' : 'Related words'}</h2><ul>${mergedRelated
          .map((r) => {
            const sense = (String(r.bn || '').split(/[;,]/)[0] || '').trim();
            return `<li><a href="/${lang}/dictionary/${r.slug}">${escapeHtml(r.word)}</a>${sense ? ` — ${escapeHtml(sense)}` : ''}</li>`;
          })
          .join('')}</ul></nav>`
      : '',
    `<p><a href="/${lang}/dictionary">${lang === 'bn' ? 'Eduvelto অভিধান' : 'Eduvelto Dictionary'}</a></p>`,
    '</main>',
  ].filter(Boolean).join('\n');
  return shell
    .replace(/<html lang="[a-z]+">/, `<html lang="${lang}" dir="ltr">`)
    .replace('<!--DICT_HEAD-->', head)
    .replace('<!--DICT_BODY-->', body);
}

// Clean not-found response (Phase 3.1, 18 Dec 2026): unknown
// routes and unknown dictionary words get dist/not-found-shell.html
// (prerendered: no canonical, no hreflang, no OG, no JSON-LD,
// robots noindex) with HTTP 404 — never the homepage shell, whose
// canonical/OG identity a junk URL must not carry. ASSETS.fetch of
// a MISSING file returns the SPA shell with ok=true on this
// deployment, so every candidate body is validated (noindex
// present, canonical absent) before it is served: not-found shell
// first, then the static /404.html, then a minimal inline page.
// The homepage is never a fallback here.
const INLINE_NOT_FOUND_HTML =
  '<!doctype html><html lang="en"><head><meta charset="UTF-8" />' +
  '<meta name="viewport" content="width=device-width, initial-scale=1.0" />' +
  '<meta name="robots" content="noindex, nofollow" />' +
  '<title>Page not found — Eduvelto</title></head>' +
  '<body style="font-family: system-ui, sans-serif; text-align: center; padding: 48px 16px">' +
  '<h1 style="font-size: 24px">Page not found</h1>' +
  '<p><a href="/">Go home</a></p></body></html>';
function isCleanNotFoundBody(body) {
  return (
    typeof body === 'string' &&
    body.includes('name="robots"') &&
    body.includes('noindex') &&
    !body.includes('rel="canonical"') &&
    !body.includes('hreflang=') &&
    !body.includes('property="og:')
  );
}
export async function notFoundResponse(context, url) {
  for (const assetPath of ['/not-found-shell.html', '/404.html']) {
    try {
      const res = await context.env.ASSETS.fetch(new URL(assetPath, url));
      if (!res.ok) continue;
      const body = await res.text();
      if (!isCleanNotFoundBody(body)) continue;
      return new Response(body, {
        status: 404,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'X-Robots-Tag': 'noindex',
          'Cache-Control': 'no-store',
        },
      });
    } catch { /* try the next fallback */ }
  }
  return new Response(INLINE_NOT_FOUND_HTML, {
    status: 404,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'X-Robots-Tag': 'noindex',
      'Cache-Control': 'no-store',
    },
  });
}

export async function goneResponse(context, url) {
  for (const assetPath of ['/not-found-shell.html', '/404.html']) {
    try {
      const res = await context.env.ASSETS.fetch(new URL(assetPath, url));
      if (!res.ok) continue;
      const body = await res.text();
      if (!isCleanNotFoundBody(body)) continue;
      return new Response(body, {
        status: 410,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'X-Robots-Tag': 'noindex',
          'Cache-Control': 'no-store',
        },
      });
    } catch { /* try the next fallback */ }
  }
  return new Response(INLINE_NOT_FOUND_HTML, {
    status: 410,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'X-Robots-Tag': 'noindex',
      'Cache-Control': 'no-store',
    },
  });
}

// ---------------------------------------------------------------------------
// Slice D technical batch (18 Dec 2026): HSTS + frame protection on
// every Function response, and a real noindex signal (header + meta)
// for auth/app routes and non-indexable phased locales.
//
// Why here and not only in public/_headers: _headers applies to
// static-asset responses, NOT to Function-generated ones — the live
// 404 and dictionary responses had no HSTS/frame headers, and
// /login, /en/login, /admin served the bn-home shell (canonical
// https://eduvelto.com/bn) with no noindex at all. _headers now also
// carries HSTS + X-Frame-Options for direct asset requests; this
// wrapper covers everything the Function returns (redirects, 404s,
// dictionary pages, prerendered pages, SPA shell) and REMOVES frame
// protection for /embed/:slug, which must stay frameable by other
// sites (the reason _headers had no frame rule before).
// CSP is frame-ancestors ONLY — a full CSP needs a report-only pass
// first (AdSense/Firebase origins break easily).
// ---------------------------------------------------------------------------
const PHASED_NOINDEX_LANGS = new Set(['hi', 'ar', 'pt', 'fr', 'id']);
// Risky tools (owner decision 20 Dec 2026, AdSense Step 1 section
// M) — plain-JS mirror of src/lib/riskyTools.ts (parity asserted
// in src/lib/__tests__/riskyToolsNoindex.test.ts). All 13 are
// noindex, follow at the edge (X-Robots-Tag + meta + hreflang
// strip via applyNoindexToHtml), out of the sitemap, delinked
// from menu/home/footer/tools hub. The last 3 are unpublished:
// handleRequest 302s them to the health category hub until safe
// wording/sources exist.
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
const UNPUBLISHED_TOOL_SLUG_SET = new Set(UNPUBLISHED_TOOL_SLUGS);
// Measured <150-unique-word non-dictionary pages (mirror of
// src/lib/riskyTools.ts). Step 1 audit 20 Dec 2026 found none
// (non-dictionary 0/61 sampled, local dist 0/1,502), so empty.
export const UNDER_150_WORD_NOINDEX_PATHS = [];
// es is indexable only where the body is genuinely Spanish — mirror
// isIndexableLocale (src/lib/seo.ts) / indexableLangsForPath
// (scripts/prerender.mjs).
const ES_INDEXABLE_PATHS = new Set(['/tools', '/privacy-policy']);
// Auth/app/admin first segments (bare path, after stripping any
// /:lang prefix): private or login-gated, never indexable.
const NOINDEX_FIRST_SEGMENTS = new Set([
  'login', 'register', 'admin', 'ceo', 'app', 'profile', 'dashboard',
  'student', 'teacher', 'guardian', 'directory', 'subjects', 'quiz',
  'exam', 'routine', 'progress', 'social', 'skills', 'lessons',
  'search', 'ai-teacher', 'offline', 'my-orders',
]);

/** True when this pathname must carry noindex: a non-indexable
 *  phased locale (hi/ar/pt/fr/id everywhere; es except /tools and
 *  /privacy-policy) or an auth/app/admin route in any language
 *  form (bare, /bn/…, /en/…, phased). */
export function isNoindexPath(cleanPath) {
  const segs = cleanPath.split('/').filter(Boolean);
  // Removed locales 301 to /en before serving; defence in depth.
  if (segs.length > 0 && REMOVED_LANGS.has(segs[0])) return true;
  let rest = segs;
  if (segs.length > 0 && SUPPORTED_LANGS.has(segs[0])) {
    const lang = segs[0];
    rest = segs.slice(1);
    if (PHASED_NOINDEX_LANGS.has(lang)) return true;
    if (lang === 'es' && !ES_INDEXABLE_PATHS.has(`/${rest.join('/')}`)) return true;
  }
  if (rest.length === 0) return false;
  if (NOINDEX_FIRST_SEGMENTS.has(rest[0])) return true;
  // Mirror NOINDEX_STATIC in src/lib/seo.ts (personal dictionary
  // pages, health shells, circulars/calendar) so the edge
  // X-Robots-Tag matches the prerendered robots meta — audit
  // 19 Dec 2026 found /bn/dictionary/my-vocabulary meta-only.
  if (new Set([
    '/dictionary/my-vocabulary', '/dictionary/my-history',
    '/health', '/health/medicines', '/health/diseases',
    '/health/doctors', '/health/hospitals',
    // AdSense review hide 30 Dec 2026 (owner permission).
    '/support', '/games',
    '/sports', '/life', '/creator', '/services',
    '/jobs/circulars', '/jobs/calendar',
  ]).has(`/${rest.join('/')}`)) return true;
  // Login-gated dashboards inside public sections.
  if ((rest[0] === 'jobs' || rest[0] === 'admissions') && rest[1] === 'dashboard') return true;
  // Thin clusters noindexed 19 Dec 2026 (AdSense Low Value final
  // audit, Part B blockers 1/2/4): practice-drafts hubs + detail,
  // book detail pages, learn practice subject hubs, english-course
  // lessons/placement/game detail. The prerendered head already
  // carries robots noindex, follow + self-canonical; this adds the
  // matching X-Robots-Tag and strips hreflang at the edge.
  // Superseded in part 21 Dec 2026: speak unit/*, exam/*, daily,
  // review, roleplay and shop joined the noindex set — units/exams
  // no longer stay indexable; only the course hub, guidebooks
  // (real static body) and the games hub do. /learn/practice[...]
  // was retired 22 Dec 2026 (301 to admissions) — defence-in-depth
  // only. Mirrors
  // src/lib/seo.ts (isPracticeDraftPath / isNoindexThinClusterPath /
  // bookSeoData) and scripts/prerender.mjs sitemap exclusion.
  return isNoindexFollowPath(cleanPath);
}

/** Thin-cluster paths whose robots signal is 'noindex, follow'
 *  (meta in the prerendered head; the X-Robots-Tag must match it,
 *  not contradict it with nofollow). */
export function isNoindexFollowPath(cleanPath) {
  const segs = cleanPath.split('/').filter(Boolean);
  const rest = segs.length > 0 && SUPPORTED_LANGS.has(segs[0]) ? segs.slice(1) : segs;
  const bare = `/${rest.join('/')}`;
  const toolMatch = bare.match(/^\/tools\/([^/]+)$/);
  return (
    // Risky tools + measured <150-word pages (20 Dec 2026): same
    // 'noindex, follow' signal as the prerendered robots meta.
    bare.startsWith('/games/') || bare.startsWith('/sports/') ||
    bare.startsWith('/life/') || bare.startsWith('/creator/') ||
    bare.startsWith('/services/') ||
    (toolMatch !== null && RISKY_TOOL_SLUG_SET.has(toolMatch[1])) ||
    UNDER_150_WORD_NOINDEX_PATHS.includes(bare) ||
    /^\/(jobs|admissions)\/practice-drafts(\/[^/]+)?$/.test(bare) ||
    // Book detail + login-gated chapter reader (chapter added
    // 19 Dec 2026 Phase 1: chapter URLs served the 200 home shell
    // with home canonical and no robots signal at the edge).
    /^\/books\/[^/]+(\/chapters\/[^/]+)?$/.test(bare) ||
    /^\/learn\/practice\/[^/]+\/[^/]+$/.test(bare) ||
    (segs[0] === 'en' && /^\/learn\/(?!practice$)[^/]+$/.test(bare)) ||
    /^\/english-course\/speak\/(lesson\/[^/]+|unit\/[^/]+|exam\/[^/]+|placement|daily|review|roleplay|shop|games\/[^/]+)$/.test(bare) ||
    // Composite news noindexed 20 Dec 2026 (AdSense Low Value):
    // mirrors NOINDEX_COMPOSITE_NEWS_PATHS in src/lib/seo.ts.
    bare === '/news/government-circulars-mid-december-2026-roundup' ||
    bare === '/news/bangladesh-admission-deadlines-15-december-2026' ||
    // Thin/weak-source answers noindexed 21 Dec 2026: mirrors
    // NOINDEX_THIN_ANSWER_PATHS in src/lib/seo.ts.
    bare === '/answers/answer-tell-me-about-yourself-interview' ||
    bare === '/answers/apply-visa-visit-bangladesh' ||
    bare === '/answers/store-eggs-last-longer' ||
    bare === '/answers/bank-statement-need-show-uk-student-visa' ||
    bare === '/answers/find-job-bangladesh-fresher' ||
    bare === '/answers/open-bo-account-bangladesh-online' ||
    bare === '/answers/passport-with-only-birth-certificate' ||
    bare === '/answers/check-passport-application-status' ||
    bare === '/answers/find-government-job-circulars-bangladesh' ||
    bare === '/answers/difference-cv-resume' ||
    bare === '/answers/difference-between-chatgpt-gemini' ||
    bare === '/answers/verify-birth-certificate-online' ||
    bare === '/answers/calculate-percentage' ||
    bare === '/answers/peel-boiled-egg-easily' ||
    bare === '/answers/send-money-bangladesh-from-abroad' ||
    bare === '/answers/clean-washing-machine-musty-smell' ||
    bare === '/answers/where-see-yourself-5-years' ||
    bare === '/answers/why-should-we-hire-you' ||
    bare === '/answers/explain-employment-gap' ||
    bare === '/answers/difference-full-scholarship-partial-scholarship' ||
    bare === '/answers/unclog-drain-without-plumber' ||
    bare === '/answers/remove-limescale-showerhead' ||
    bare === '/answers/questions-to-ask-interviewer' ||
    bare === '/answers/handle-difficult-situation-work' ||
    bare === '/answers/remove-virus-phone-computer' ||
    bare === '/answers/sudden-large-deposit-bank-statement-cause-visa-refusal' ||
    bare === '/answers/open-nagad-account' ||
    bare === '/answers/australian-student-visa-refusal-rate-bangladeshi-students' ||
    bare === '/answers/lost-passport-abroad' ||
    bare === '/answers/what-to-wear-job-interview' ||
    bare === '/answers/open-stuck-jar' ||
    bare === '/answers/why-leave-current-company' ||
    bare === '/answers/get-rid-of-fruit-flies-fast' ||
    bare === '/answers/apply-chevening-scholarship-bangladesh' ||
    bare === '/answers/spot-fake-bkash-nagad-agent-scam' ||
    bare === '/answers/stipendium-hungaricum-scholarship-apply' ||
    bare === '/answers/documents-needed-bangladeshi-passport' ||
    bare === '/answers/renew-bangladeshi-passport' ||
    bare === '/answers/ielts-band-needed-uk-university' ||
    bare === '/answers/how-to-make-money-online' ||
    bare === '/answers/get-trade-licence-online-bangladesh' ||
    // Opportunity details (23 Dec 2026, Worker 6 audit; exception
    // list re-synced 30 Dec 2026, AdSense Low Value fix): closed /
    // unknown-deadline / thin listings are noindex, follow — mirror
    // of isNoindexOpportunityDetailPath in src/lib/seo.ts. The
    // exception list below is EXACTLY indexableOpportunityPaths()
    // (Published + verified + open/rolling + guide-enriched, the
    // same set scripts/prerender.mjs puts in the sitemap) plus the
    // 4 static guide pages. It previously listed only the 3 rolling
    // platforms, so the other 20 sitemapped listings (40 bn+en
    // URLs) were served noindex at the edge while sitting in the
    // sitemap. KEEP IN SYNC: when a listing closes or a new
    // guide-enriched listing opens, update this list in the same
    // change (adsenseLowValueFixes.test.ts pins the mirror).
    (/^\/opportunities\/[^/]+$/.test(bare) &&
      !new Set([
        '/opportunities/kaggle-learn',
        '/opportunities/google-skillshop',
        '/opportunities/upwork',
        '/opportunities/eiffel-excellence-scholarship-2027',
        '/opportunities/gates-cambridge-2027',
        '/opportunities/stipendium-hungaricum-2027',
        '/opportunities/queen-elizabeth-commonwealth-2027',
        '/opportunities/au-emerging-global-leader-2027',
        '/opportunities/kth-scholarship-2027',
        '/opportunities/ku-leuven-inspiring-outstanding-2027',
        '/opportunities/chinese-government-scholarship-2027',
        '/opportunities/global-ugrad-2027',
        '/opportunities/itm-antwerp-dgd-scholarship-2027',
        '/opportunities/unfccc-remote-internship-2027',
        '/opportunities/aalto-excellence-scholarship-2027',
        '/opportunities/minnesota-global-excellence-2027',
        '/opportunities/paris-cite-smarts-up-2027',
        '/opportunities/unesco-internship-pool-2026',
        '/opportunities/kaust-fellowship-fall-2027',
        '/opportunities/isdb-icf-undergraduate-scholarship-2027',
        '/opportunities/aspire-leaders-program-2027',
        '/opportunities/tue-scholarship-for-excellence-2027',
        '/opportunities/waseda-gsaps-mext-2027',
        '/opportunities/interview-prep',
        '/opportunities/career-guidance',
        '/opportunities/entrepreneurship',
        '/opportunities/income',
      ]).has(bare)) ||
    // Converter pairs outside the 74 sitemap subset
    // (20 Dec 2026, accel-v7 lane2): mirrors
    // isNoindexConvertPairPath in src/lib/seo.ts.
    (bare.startsWith('/convert/') &&
      (() => {
        const pair = resolveConvertPairEdge(bare.slice('/convert/'.length));
        return pair !== null && !pair.sitemap;
      })())
  );
}

/** Strip crawler identity from a noindex HTML body: hreflang
 *  alternates always go (non-reciprocal on a noindexed page); when
 *  the body is the SPA home shell (canonical = /bn home on a route
 *  that is not the home page — /login, /admin, non-prerendered
 *  phased routes), its canonical/OG identity and home title go too,
 *  so the URL cannot be treated as a duplicate home page. A real
 *  prerendered phased page keeps its self-canonical + real title.
 *  Either way the robots meta is guaranteed present. */
export function applyNoindexToHtml(html, cleanPath, robotsOverride) {
  // SSR head tags carry data-rh="true" BEFORE rel/name/property
  // (react-helmet), so every pattern below allows leading
  // attributes — the anchored forms silently missed live on
  // 19 Dec 2026: practice/thin pages gained a second contradictory
  // noindex,nofollow meta, and /bn/login kept the home canonical +
  // hreflang the home-shell cleanup exists to strip.
  let out = html.replace(/<link[^>]*hreflang="[^"]*"[^>]*>/g, '');
  const isHomeShell =
    cleanPath !== '/bn' &&
    /<link[^>]*rel="canonical" href="https:\/\/eduvelto\.com\/bn"\s*\/?>/.test(out);
  if (isHomeShell) {
    out = out
      .replace(/<link[^>]*rel="canonical"[^>]*>/, '')
      .replace(/<meta[^>]*property="og:[^>]*>/g, '')
      .replace(/<meta[^>]*name="twitter:[^>]*>/g, '')
      .replace(/<title[^>]*>[\s\S]*?<\/title>/, '<title>Eduvelto</title>');
  }
  if (!/<meta[^>]*name="robots"[^>]*noindex/.test(out)) {
    const robots = robotsOverride ?? (isNoindexFollowPath(cleanPath)
      ? 'noindex, follow'
      : 'noindex, nofollow');
    out = out.replace(/<\/head>/, `<meta name="robots" content="${robots}" /></head>`);
  }
  return out;
}

/** Add HSTS + frame protection (+ X-Robots-Tag on noindex paths) to
 *  a Function response. /embed/:slug stays frameable: any frame
 *  header inherited from the asset response is removed there.
 *  Access-Control-Allow-Origin is dropped on HTML (it was `*` live;
 *  public pages need no CORS grant).
 *  Worker8 audit (23 Dec 2026): _headers applies to static assets
 *  only, so page HTML served here carried NONE of nosniff /
 *  Referrer-Policy / Permissions-Policy / COOP despite the _headers
 *  comment claiming this wrapper set the same set (only the
 *  dictionary branch set them). They are now set here with the
 *  exact _headers values. /embed/:slug gets nosniff + referrer
 *  only: Permissions-Policy camera=(self) would stop an embedder
 *  delegating camera/mic to an embedded tool, and COOP is a
 *  top-level-only header, so both stay off embeds. */
export async function withSecurityHeaders(response, cleanPath) {
  const headers = new Headers(response.headers);
  headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  const isEmbed = cleanPath === '/embed' || cleanPath.startsWith('/embed/');
  if (isEmbed) {
    headers.delete('X-Frame-Options');
    headers.delete('Content-Security-Policy');
  } else {
    headers.set('X-Frame-Options', 'SAMEORIGIN');
    headers.set(
      'Permissions-Policy',
      'camera=(self), microphone=(self), display-capture=(self), geolocation=(self), payment=(), usb=(), serial=()',
    );
    headers.set('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    if (!headers.has('Content-Security-Policy')) {
      headers.set('Content-Security-Policy', "frame-ancestors 'self'");
    }
  }
  const noindex = isNoindexPath(cleanPath);
  if (noindex && response.status === 200) {
    headers.set(
      'X-Robots-Tag',
      isNoindexFollowPath(cleanPath) ? 'noindex, follow' : 'noindex, nofollow',
    );
  } else if (noindex && !headers.has('X-Robots-Tag')) {
    // Non-200 (e.g. unknown slug under a thin cluster): plain
    // noindex — 'follow' only describes live thin pages.
    headers.set('X-Robots-Tag', 'noindex');
  }
  const isHtml = (headers.get('Content-Type') ?? '').includes('text/html');
  if (isHtml) headers.delete('Access-Control-Allow-Origin');
  if (noindex && isHtml && response.status === 200) {
    const body = applyNoindexToHtml(await response.text(), cleanPath);
    headers.delete('Content-Length');
    headers.delete('ETag');
    return new Response(body, { status: response.status, headers });
  }
  // SPA-shell duplicate guard (22 Dec 2026 AdSense crawl): a known
  // client-side route with no prerendered file serves the bn-home
  // shell (canonical /bn, homepage title/body) at its own URL with
  // no robots signal — hundreds of duplicate-homepage URLs (jobs
  // subpages, library books, admissions subjects). Any non-home
  // 200 HTML whose canonical is the bn home is that shell: mark it
  // noindex, follow and strip the home identity. Prerendered pages
  // carry a self-canonical and pass through unchanged.
  if (isHtml && response.status === 200 && cleanPath !== '/' && cleanPath !== '/bn' && cleanPath !== '/en') {
    const body = await response.text();
    if (/<link[^>]*rel="canonical" href="https:\/\/eduvelto\.com\/bn"\s*\/?>/.test(body)) {
      headers.set('X-Robots-Tag', 'noindex, follow');
      headers.delete('Content-Length');
      headers.delete('ETag');
      return new Response(applyNoindexToHtml(body, cleanPath, 'noindex, follow'), {
        status: response.status,
        headers,
      });
    }
    return new Response(body, { status: response.status, headers });
  }
  return new Response(response.body, { status: response.status, headers });
}

async function handleRequest(context) {
  const url = new URL(context.request.url);
  // Host unification FIRST, before any asset/prerender/SPA logic:
  // the duplicate hosts redirect permanently to the apex host, keeping
  // path + query. Exact-host match only, so branch preview hosts
  // (<branch>.eduvelto.pages.dev) pass through untouched, and the apex
  // host itself is never redirected (no loop). The path is
  // canonicalised in the SAME hop (21 Dec 2026, lane E):
  // www.eduvelto.com//bn//tools/weather/ used to 301 to the apex
  // double-slash spelling and only then 301 again to the clean URL.
  if (
    url.hostname === 'www.eduvelto.com' ||
    url.hostname === 'eduvelto.pages.dev' ||
    url.hostname === 'www.eduvelto.pages.dev'
  ) {
    return Response.redirect(
      `https://eduvelto.com${normalizeCanonicalPath(url.pathname)}${url.search}`,
      301,
    );
  }
  const path = url.pathname;
  // Default language (owner order 17 Dec 2026): English. A visitor's
  // explicit eduvelto-lang cookie choice still wins for bare/root
  // redirects; with no cookie the target language is English.
  const cookieLangMatch = (context.request.headers.get('cookie') ?? '').match(/(?:^|;\s*)eduvelto-lang=([^;]+)/);
  const cookieLang = cookieLangMatch && SUPPORTED_LANGS.has(cookieLangMatch[1]) ? cookieLangMatch[1] : null;
  const defaultLang = cookieLang ?? 'en';
  // 28 Nov 2026 (completeness audit, owner-approved duplicate removal):
  // the removed duplicate tools 301 to their canonical tools. This lives
  // HERE, not in public/_redirects — the catch-all Function intercepts
  // every request before _redirects rules are evaluated (verified live
  // 28 Nov 2026: _redirects rules for these URLs returned 200, not 301).
  const TOOL_REDIRECTS = {
    // 16 Dec 2026 duplicate fix: generator/calculator duplicates merged
    // into the canonical tools (live reverse + Bangla-guarded Flesch).
    '/tools/reverse-text-generator': '/bn/tools/reverse-text',
    '/bn/tools/reverse-text-generator': '/bn/tools/reverse-text',
    '/en/tools/reverse-text-generator': '/en/tools/reverse-text',
    // 16 Dec 2026 alias consolidation: legacy hub URLs for the
    // typing and CV tools 301 to their canonical tool URLs.
    '/jobs/grade-11-20/typing': '/bn/tools/typing-speed-test',
    '/bn/jobs/grade-11-20/typing': '/bn/tools/typing-speed-test',
    '/en/jobs/grade-11-20/typing': '/en/tools/typing-speed-test',
    '/opportunities/cv-builder': '/bn/tools/cv-builder',
    '/bn/opportunities/cv-builder': '/bn/tools/cv-builder',
    '/en/opportunities/cv-builder': '/en/tools/cv-builder',
    '/tools/readability-score-calculator': '/bn/tools/readability-score-checker',
    '/bn/tools/readability-score-calculator': '/bn/tools/readability-score-checker',
    '/en/tools/readability-score-calculator': '/en/tools/readability-score-checker',
    '/bn/tools/pdf-page-extractor': '/bn/tools/pdf-splitter',
    '/en/tools/pdf-page-extractor': '/en/tools/pdf-splitter',
    '/bn/tools/jpg-to-pdf': '/bn/tools/image-to-pdf',
    '/en/tools/jpg-to-pdf': '/en/tools/image-to-pdf',
    // 19 Dec 2026 AdSense audit: /convert hub 404ed while 74
    // convert pair pages are indexable — 301 the hub guess to the
    // real Unit Converter tool (no new thin hub page).
    '/bn/convert': '/bn/tools/unit-converter',
    '/en/convert': '/en/tools/unit-converter',
    // 18 Dec 2026 (Phase 3 SEO): pdf-resizer alias joins the server
    // 301s (was client-only), and every tool alias/retired slug also
    // 301s under the phased languages — tools/<slug> is a closed set
    // now (TOOL_SLUGS), so without these they would 404 there.
    '/tools/pdf-resizer': '/bn/tools/pdf-page-resizer',
    '/bn/tools/pdf-resizer': '/bn/tools/pdf-page-resizer',
    '/en/tools/pdf-resizer': '/en/tools/pdf-page-resizer',
    '/hi/tools/reverse-text-generator': '/hi/tools/reverse-text',
    '/ar/tools/reverse-text-generator': '/ar/tools/reverse-text',
    '/es/tools/reverse-text-generator': '/es/tools/reverse-text',
    '/pt/tools/reverse-text-generator': '/pt/tools/reverse-text',
    '/fr/tools/reverse-text-generator': '/fr/tools/reverse-text',
    '/id/tools/reverse-text-generator': '/id/tools/reverse-text',
    '/hi/tools/readability-score-calculator': '/hi/tools/readability-score-checker',
    '/ar/tools/readability-score-calculator': '/ar/tools/readability-score-checker',
    '/es/tools/readability-score-calculator': '/es/tools/readability-score-checker',
    '/pt/tools/readability-score-calculator': '/pt/tools/readability-score-checker',
    '/fr/tools/readability-score-calculator': '/fr/tools/readability-score-checker',
    '/id/tools/readability-score-calculator': '/id/tools/readability-score-checker',
    '/hi/tools/pdf-page-extractor': '/hi/tools/pdf-splitter',
    '/ar/tools/pdf-page-extractor': '/ar/tools/pdf-splitter',
    '/es/tools/pdf-page-extractor': '/es/tools/pdf-splitter',
    '/pt/tools/pdf-page-extractor': '/pt/tools/pdf-splitter',
    '/fr/tools/pdf-page-extractor': '/fr/tools/pdf-splitter',
    '/id/tools/pdf-page-extractor': '/id/tools/pdf-splitter',
    '/hi/tools/jpg-to-pdf': '/hi/tools/image-to-pdf',
    '/ar/tools/jpg-to-pdf': '/ar/tools/image-to-pdf',
    '/es/tools/jpg-to-pdf': '/es/tools/image-to-pdf',
    '/pt/tools/jpg-to-pdf': '/pt/tools/image-to-pdf',
    '/fr/tools/jpg-to-pdf': '/fr/tools/image-to-pdf',
    '/id/tools/jpg-to-pdf': '/id/tools/image-to-pdf',
    '/hi/tools/pdf-resizer': '/hi/tools/pdf-page-resizer',
    '/ar/tools/pdf-resizer': '/ar/tools/pdf-page-resizer',
    '/es/tools/pdf-resizer': '/es/tools/pdf-page-resizer',
    '/pt/tools/pdf-resizer': '/pt/tools/pdf-page-resizer',
    '/fr/tools/pdf-resizer': '/fr/tools/pdf-page-resizer',
    '/id/tools/pdf-resizer': '/id/tools/pdf-page-resizer',
    // 22 Dec 2026 (tool listing link audit): short/guessable tool
    // names 301 to their canonical tools — bare + bn/en + phased,
    // same pattern as the aliases above (bare target written under
    // /bn, rewritten to the visitor's language below). Mirrors
    // TOOL_SLUG_ALIASES in src/lib/toolsMeta.ts; the aliases stay
    // out of TOOL_SLUGS, the prerender list and the sitemap.
    '/tools/base64': '/bn/tools/base64-encoder-decoder',
    '/bn/tools/base64': '/bn/tools/base64-encoder-decoder',
    '/en/tools/base64': '/en/tools/base64-encoder-decoder',
    '/hi/tools/base64': '/hi/tools/base64-encoder-decoder',
    '/ar/tools/base64': '/ar/tools/base64-encoder-decoder',
    '/es/tools/base64': '/es/tools/base64-encoder-decoder',
    '/pt/tools/base64': '/pt/tools/base64-encoder-decoder',
    '/fr/tools/base64': '/fr/tools/base64-encoder-decoder',
    '/id/tools/base64': '/id/tools/base64-encoder-decoder',
    '/tools/number-to-words': '/bn/tools/number-to-words-converter',
    '/bn/tools/number-to-words': '/bn/tools/number-to-words-converter',
    '/en/tools/number-to-words': '/en/tools/number-to-words-converter',
    '/hi/tools/number-to-words': '/hi/tools/number-to-words-converter',
    '/ar/tools/number-to-words': '/ar/tools/number-to-words-converter',
    '/es/tools/number-to-words': '/es/tools/number-to-words-converter',
    '/pt/tools/number-to-words': '/pt/tools/number-to-words-converter',
    '/fr/tools/number-to-words': '/fr/tools/number-to-words-converter',
    '/id/tools/number-to-words': '/id/tools/number-to-words-converter',
    '/tools/discount-calculator': '/bn/tools/discount-vat-profit-calculator',
    '/bn/tools/discount-calculator': '/bn/tools/discount-vat-profit-calculator',
    '/en/tools/discount-calculator': '/en/tools/discount-vat-profit-calculator',
    '/hi/tools/discount-calculator': '/hi/tools/discount-vat-profit-calculator',
    '/ar/tools/discount-calculator': '/ar/tools/discount-vat-profit-calculator',
    '/es/tools/discount-calculator': '/es/tools/discount-vat-profit-calculator',
    '/pt/tools/discount-calculator': '/pt/tools/discount-vat-profit-calculator',
    '/fr/tools/discount-calculator': '/fr/tools/discount-vat-profit-calculator',
    '/id/tools/discount-calculator': '/id/tools/discount-vat-profit-calculator',
    '/tools/text-reverser': '/bn/tools/reverse-text',
    '/bn/tools/text-reverser': '/bn/tools/reverse-text',
    '/en/tools/text-reverser': '/en/tools/reverse-text',
    '/hi/tools/text-reverser': '/hi/tools/reverse-text',
    '/ar/tools/text-reverser': '/ar/tools/reverse-text',
    '/es/tools/text-reverser': '/es/tools/reverse-text',
    '/pt/tools/text-reverser': '/pt/tools/reverse-text',
    '/fr/tools/text-reverser': '/fr/tools/reverse-text',
    '/id/tools/text-reverser': '/id/tools/reverse-text',
    '/tools/color-picker': '/bn/tools/color-converter',
    '/bn/tools/color-picker': '/bn/tools/color-converter',
    '/en/tools/color-picker': '/en/tools/color-converter',
    '/hi/tools/color-picker': '/hi/tools/color-converter',
    '/ar/tools/color-picker': '/ar/tools/color-converter',
    '/es/tools/color-picker': '/es/tools/color-converter',
    '/pt/tools/color-picker': '/pt/tools/color-converter',
    '/fr/tools/color-picker': '/fr/tools/color-converter',
    '/id/tools/color-picker': '/id/tools/color-converter',
    '/tools/color-picker-converter': '/bn/tools/color-converter',
    '/bn/tools/color-picker-converter': '/bn/tools/color-converter',
    '/en/tools/color-picker-converter': '/en/tools/color-converter',
    '/hi/tools/color-picker-converter': '/hi/tools/color-converter',
    '/ar/tools/color-picker-converter': '/ar/tools/color-converter',
    '/es/tools/color-picker-converter': '/es/tools/color-converter',
    '/pt/tools/color-picker-converter': '/pt/tools/color-converter',
    '/fr/tools/color-picker-converter': '/fr/tools/color-converter',
    '/id/tools/color-picker-converter': '/id/tools/color-converter',
    '/tools/binary-hex-octal-converter': '/bn/tools/binary-hex-octal-calculator',
    '/bn/tools/binary-hex-octal-converter': '/bn/tools/binary-hex-octal-calculator',
    '/en/tools/binary-hex-octal-converter': '/en/tools/binary-hex-octal-calculator',
    '/hi/tools/binary-hex-octal-converter': '/hi/tools/binary-hex-octal-calculator',
    '/ar/tools/binary-hex-octal-converter': '/ar/tools/binary-hex-octal-calculator',
    '/es/tools/binary-hex-octal-converter': '/es/tools/binary-hex-octal-calculator',
    '/pt/tools/binary-hex-octal-converter': '/pt/tools/binary-hex-octal-calculator',
    '/fr/tools/binary-hex-octal-converter': '/fr/tools/binary-hex-octal-calculator',
    '/id/tools/binary-hex-octal-converter': '/id/tools/binary-hex-octal-calculator',
    '/tools/invoice-maker': '/bn/tools/invoice-generator',
    '/bn/tools/invoice-maker': '/bn/tools/invoice-generator',
    '/en/tools/invoice-maker': '/en/tools/invoice-generator',
    '/hi/tools/invoice-maker': '/hi/tools/invoice-generator',
    '/ar/tools/invoice-maker': '/ar/tools/invoice-generator',
    '/es/tools/invoice-maker': '/es/tools/invoice-generator',
    '/pt/tools/invoice-maker': '/pt/tools/invoice-generator',
    '/fr/tools/invoice-maker': '/fr/tools/invoice-generator',
    '/id/tools/invoice-maker': '/id/tools/invoice-generator',
    '/tools/area-perimeter-calculator': '/bn/tools/area-calculator',
    '/bn/tools/area-perimeter-calculator': '/bn/tools/area-calculator',
    '/en/tools/area-perimeter-calculator': '/en/tools/area-calculator',
    '/hi/tools/area-perimeter-calculator': '/hi/tools/area-calculator',
    '/ar/tools/area-perimeter-calculator': '/ar/tools/area-calculator',
    '/es/tools/area-perimeter-calculator': '/es/tools/area-calculator',
    '/pt/tools/area-perimeter-calculator': '/pt/tools/area-calculator',
    '/fr/tools/area-perimeter-calculator': '/fr/tools/area-calculator',
    '/id/tools/area-perimeter-calculator': '/id/tools/area-calculator',
    '/tools/area-and-perimeter-calculator': '/bn/tools/area-calculator',
    '/bn/tools/area-and-perimeter-calculator': '/bn/tools/area-calculator',
    '/en/tools/area-and-perimeter-calculator': '/en/tools/area-calculator',
    '/hi/tools/area-and-perimeter-calculator': '/hi/tools/area-calculator',
    '/ar/tools/area-and-perimeter-calculator': '/ar/tools/area-calculator',
    '/es/tools/area-and-perimeter-calculator': '/es/tools/area-calculator',
    '/pt/tools/area-and-perimeter-calculator': '/pt/tools/area-calculator',
    '/fr/tools/area-and-perimeter-calculator': '/fr/tools/area-calculator',
    '/id/tools/area-and-perimeter-calculator': '/id/tools/area-calculator',
    '/tools/perimeter-calculator': '/bn/tools/area-calculator',
    '/bn/tools/perimeter-calculator': '/bn/tools/area-calculator',
    '/en/tools/perimeter-calculator': '/en/tools/area-calculator',
    '/hi/tools/perimeter-calculator': '/hi/tools/area-calculator',
    '/ar/tools/perimeter-calculator': '/ar/tools/area-calculator',
    '/es/tools/perimeter-calculator': '/es/tools/area-calculator',
    '/pt/tools/perimeter-calculator': '/pt/tools/area-calculator',
    '/fr/tools/perimeter-calculator': '/fr/tools/area-calculator',
    '/id/tools/perimeter-calculator': '/id/tools/area-calculator',
    // 29 Nov 2026 (Digital Store): /digital-products is replaced by
    // /store — the old URL 301s to the canonical store (bare + both
    // languages). Same map, same 301, query preserved.
    '/digital-products': '/store',
    '/bn/digital-products': '/bn/store',
    '/en/digital-products': '/en/store',
    // 5 Dec 2026 (policy build): the Privacy Policy's canonical URL
    // is /:lang/privacy-policy (footer + seo.ts) — the old /privacy
    // URL 301s to it (bare + both languages). Before this, /privacy
    // returned HTTP 200 with the SPA shell and only redirected
    // client-side, so both URLs looked live to crawlers.
    '/privacy': '/bn/privacy-policy',
    '/bn/privacy': '/bn/privacy-policy',
    '/en/privacy': '/en/privacy-policy',
    // F2 (8 Dec 2026): the /dictionary/vocabulary hub tab moved to
    // /dictionary/my-vocabulary — the old URL is now the word page.
    '/dictionary/vocabulary': '/bn/dictionary/my-vocabulary',
    '/bn/dictionary/vocabulary': '/bn/dictionary/my-vocabulary',
    '/en/dictionary/vocabulary': '/en/dictionary/my-vocabulary',
    // 4 Dec 2026 (owner order "landing page ar dorkar nai"): the
    // Primary 720 landing page is removed — no landing pages anymore,
    // everything lives together in the store. The old URL 301s to the
    // p10 product card on the store (bare + both languages).
    // 21 Dec 2026 (owner: GST + agriculture cluster = ONE combined
    // book each): separate GST-member / agri-member store pages
    // 301 to the combined GST A/B/C / agriculture-cluster book.
    '/store/pstu-gst-a-unit-admission-question-bank': '/bn/store/gst-unit-a-science-admission-question-bank',
    '/bn/store/pstu-gst-a-unit-admission-question-bank': '/bn/store/gst-unit-a-science-admission-question-bank',
    '/en/store/pstu-gst-a-unit-admission-question-bank': '/en/store/gst-unit-a-science-admission-question-bank',
    '/store/pstu-gst-b-unit-admission-question-bank': '/bn/store/gst-admission-question-bank-unit-b',
    '/bn/store/pstu-gst-b-unit-admission-question-bank': '/bn/store/gst-admission-question-bank-unit-b',
    '/en/store/pstu-gst-b-unit-admission-question-bank': '/en/store/gst-admission-question-bank-unit-b',
    '/store/pstu-gst-c-unit-admission-question-bank': '/bn/store/gst-unit-c-business-admission-question-bank',
    '/bn/store/pstu-gst-c-unit-admission-question-bank': '/bn/store/gst-unit-c-business-admission-question-bank',
    '/en/store/pstu-gst-c-unit-admission-question-bank': '/en/store/gst-unit-c-business-admission-question-bank',
    '/store/pstu-agriculture-cluster-admission-question-bank': '/bn/store/agriculture-cluster-admission-question-bank',
    '/bn/store/pstu-agriculture-cluster-admission-question-bank': '/bn/store/agriculture-cluster-admission-question-bank',
    '/en/store/pstu-agriculture-cluster-admission-question-bank': '/en/store/agriculture-cluster-admission-question-bank',
    '/store/mbstu-gst-a-unit-admission-question-bank': '/bn/store/gst-unit-a-science-admission-question-bank',
    '/bn/store/mbstu-gst-a-unit-admission-question-bank': '/bn/store/gst-unit-a-science-admission-question-bank',
    '/en/store/mbstu-gst-a-unit-admission-question-bank': '/en/store/gst-unit-a-science-admission-question-bank',
    '/store/mbstu-gst-b-unit-admission-question-bank': '/bn/store/gst-admission-question-bank-unit-b',
    '/bn/store/mbstu-gst-b-unit-admission-question-bank': '/bn/store/gst-admission-question-bank-unit-b',
    '/en/store/mbstu-gst-b-unit-admission-question-bank': '/en/store/gst-admission-question-bank-unit-b',
    '/store/mbstu-gst-c-unit-admission-question-bank': '/bn/store/gst-unit-c-business-admission-question-bank',
    '/bn/store/mbstu-gst-c-unit-admission-question-bank': '/bn/store/gst-unit-c-business-admission-question-bank',
    '/en/store/mbstu-gst-c-unit-admission-question-bank': '/en/store/gst-unit-c-business-admission-question-bank',
    '/store/iu-unit-a-admission-question-bank': '/bn/store/gst-unit-a-science-admission-question-bank',
    '/bn/store/iu-unit-a-admission-question-bank': '/bn/store/gst-unit-a-science-admission-question-bank',
    '/en/store/iu-unit-a-admission-question-bank': '/en/store/gst-unit-a-science-admission-question-bank',
    '/store/iu-unit-b-admission-question-bank': '/bn/store/gst-admission-question-bank-unit-b',
    '/bn/store/iu-unit-b-admission-question-bank': '/bn/store/gst-admission-question-bank-unit-b',
    '/en/store/iu-unit-b-admission-question-bank': '/en/store/gst-admission-question-bank-unit-b',
    '/store/iu-unit-c-admission-question-bank': '/bn/store/gst-unit-c-business-admission-question-bank',
    '/bn/store/iu-unit-c-admission-question-bank': '/bn/store/gst-unit-c-business-admission-question-bank',
    '/en/store/iu-unit-c-admission-question-bank': '/en/store/gst-unit-c-business-admission-question-bank',
    '/store/brur-unit-a-admission-question-bank': '/bn/store/gst-unit-a-science-admission-question-bank',
    '/bn/store/brur-unit-a-admission-question-bank': '/bn/store/gst-unit-a-science-admission-question-bank',
    '/en/store/brur-unit-a-admission-question-bank': '/en/store/gst-unit-a-science-admission-question-bank',
    '/store/brur-unit-b-admission-question-bank': '/bn/store/gst-admission-question-bank-unit-b',
    '/bn/store/brur-unit-b-admission-question-bank': '/bn/store/gst-admission-question-bank-unit-b',
    '/en/store/brur-unit-b-admission-question-bank': '/en/store/gst-admission-question-bank-unit-b',
    '/store/brur-unit-c-admission-question-bank': '/bn/store/gst-unit-c-business-admission-question-bank',
    '/bn/store/brur-unit-c-admission-question-bank': '/bn/store/gst-unit-c-business-admission-question-bank',
    '/en/store/brur-unit-c-admission-question-bank': '/en/store/gst-unit-c-business-admission-question-bank',
    '/store/jkkniu-unit-a-admission-question-bank': '/bn/store/gst-unit-a-science-admission-question-bank',
    '/bn/store/jkkniu-unit-a-admission-question-bank': '/bn/store/gst-unit-a-science-admission-question-bank',
    '/en/store/jkkniu-unit-a-admission-question-bank': '/en/store/gst-unit-a-science-admission-question-bank',
    '/store/jkkniu-unit-b-admission-question-bank': '/bn/store/gst-admission-question-bank-unit-b',
    '/bn/store/jkkniu-unit-b-admission-question-bank': '/bn/store/gst-admission-question-bank-unit-b',
    '/en/store/jkkniu-unit-b-admission-question-bank': '/en/store/gst-admission-question-bank-unit-b',
    '/store/jkkniu-unit-c-admission-question-bank': '/bn/store/gst-unit-c-business-admission-question-bank',
    '/bn/store/jkkniu-unit-c-admission-question-bank': '/bn/store/gst-unit-c-business-admission-question-bank',
    '/en/store/jkkniu-unit-c-admission-question-bank': '/en/store/gst-unit-c-business-admission-question-bank',
    '/store/bsmrstu-unit-a-admission-question-bank': '/bn/store/gst-unit-a-science-admission-question-bank',
    '/bn/store/bsmrstu-unit-a-admission-question-bank': '/bn/store/gst-unit-a-science-admission-question-bank',
    '/en/store/bsmrstu-unit-a-admission-question-bank': '/en/store/gst-unit-a-science-admission-question-bank',
    '/store/bsmrstu-unit-b-admission-question-bank': '/bn/store/gst-admission-question-bank-unit-b',
    '/bn/store/bsmrstu-unit-b-admission-question-bank': '/bn/store/gst-admission-question-bank-unit-b',
    '/en/store/bsmrstu-unit-b-admission-question-bank': '/en/store/gst-admission-question-bank-unit-b',
    '/store/bsmrstu-unit-c-admission-question-bank': '/bn/store/gst-unit-c-business-admission-question-bank',
    '/bn/store/bsmrstu-unit-c-admission-question-bank': '/bn/store/gst-unit-c-business-admission-question-bank',
    '/en/store/bsmrstu-unit-c-admission-question-bank': '/en/store/gst-unit-c-business-admission-question-bank',
    '/store/bau-agriculture-cluster-admission-question-bank': '/bn/store/agriculture-cluster-admission-question-bank',
    '/bn/store/bau-agriculture-cluster-admission-question-bank': '/bn/store/agriculture-cluster-admission-question-bank',
    '/en/store/bau-agriculture-cluster-admission-question-bank': '/en/store/agriculture-cluster-admission-question-bank',
    // 21 Dec 2026 (store duplicate-slug audit, lane C): GST Unit B is
    // ONE product (p21) whose established canonical slug is
    // gst-admission-question-bank-unit-b (sitemap + the GST-member
    // redirects above already point there) — it is NOT renamed for
    // pattern cosmetics. Its siblings p91/p92 use the
    // gst-unit-a-science-… / gst-unit-c-business-… pattern, so the
    // pattern-guess Unit B aliases 301 to the canonical instead of
    // 404ing or ever becoming a second indexable copy. The aliases
    // stay out of STORE_SLUGS, the prerender list and the sitemap.
    // (BWDB p45/p48 and CU p19/p54/p55 were audited in the same pass
    // and are distinct products — no redirect/noindex for them; see
    // storeDuplicateSlugs.test.ts.)
    '/store/gst-unit-b-humanities-admission-question-bank': '/bn/store/gst-admission-question-bank-unit-b',
    '/bn/store/gst-unit-b-humanities-admission-question-bank': '/bn/store/gst-admission-question-bank-unit-b',
    '/en/store/gst-unit-b-humanities-admission-question-bank': '/en/store/gst-admission-question-bank-unit-b',
    '/store/gst-unit-b-admission-question-bank': '/bn/store/gst-admission-question-bank-unit-b',
    '/bn/store/gst-unit-b-admission-question-bank': '/bn/store/gst-admission-question-bank-unit-b',
    '/en/store/gst-unit-b-admission-question-bank': '/en/store/gst-admission-question-bank-unit-b',
    '/store/primary-question-bank': '/bn/store/primary-teacher-recruitment-question-bank',
    '/bn/store/primary-question-bank': '/bn/store/primary-teacher-recruitment-question-bank',
    '/en/store/primary-question-bank': '/en/store/primary-teacher-recruitment-question-bank',
    // 1 Dec 2026 (AdSense fix): English Course levels 3–5 are not
    // published — their URLs 301 to the course hub (bare + both
    // languages). The client router Navigate-redirects them too.
    '/english-course/level-3': '/english-course',
    '/bn/english-course/level-3': '/bn/english-course',
    '/en/english-course/level-3': '/en/english-course',
    '/english-course/level-4': '/english-course',
    '/bn/english-course/level-4': '/bn/english-course',
    '/en/english-course/level-4': '/en/english-course',
    '/english-course/level-5': '/english-course',
    '/bn/english-course/level-5': '/bn/english-course',
    '/en/english-course/level-5': '/en/english-course',
    // 3 Dec 2026 (Speak Batch 6): the Academy is deleted — Speak IS
    // the English course. The bare Speak hub, the Academy level
    // pages, grammar hub, Academy certificate, picture-description,
    // challenges and Academy exams 301 to the course hub (bare +
    // both languages). Academy lesson routes 301 to their matching
    // Speak unit page. The client router Navigate-redirects them too.
    '/english-course/speak': '/english-course',
    '/bn/english-course/speak': '/bn/english-course',
    '/en/english-course/speak': '/en/english-course',
    '/english-course/level-1': '/english-course',
    '/bn/english-course/level-1': '/bn/english-course',
    '/en/english-course/level-1': '/en/english-course',
    '/english-course/level-2': '/english-course',
    '/bn/english-course/level-2': '/bn/english-course',
    '/en/english-course/level-2': '/en/english-course',
    '/english-course/grammar': '/english-course',
    '/bn/english-course/grammar': '/bn/english-course',
    '/en/english-course/grammar': '/en/english-course',
    '/english-course/certificate': '/english-course',
    '/bn/english-course/certificate': '/bn/english-course',
    '/en/english-course/certificate': '/en/english-course',
    '/english-course/level-1/picture-description': '/english-course',
    '/bn/english-course/level-1/picture-description': '/bn/english-course',
    '/en/english-course/level-1/picture-description': '/en/english-course',
    '/english-course/level-1/challenges': '/english-course',
    '/bn/english-course/level-1/challenges': '/bn/english-course',
    '/en/english-course/level-1/challenges': '/en/english-course',
    '/english-course/level-1/exam': '/english-course',
    '/bn/english-course/level-1/exam': '/bn/english-course',
    '/en/english-course/level-1/exam': '/en/english-course',
    '/english-course/level-2/exam': '/english-course',
    '/bn/english-course/level-2/exam': '/bn/english-course',
    '/en/english-course/level-2/exam': '/en/english-course',
    // 3 Dec 2026 (Batch 07 finisher): the bare Academy lesson index
    // /english-course/level-1/lesson 404'd in GSC — it 301s to the
    // Speak hub like the other bare Academy routes (bare + both langs).
    '/english-course/level-1/lesson': '/english-course',
    '/bn/english-course/level-1/lesson': '/bn/english-course',
    '/en/english-course/level-1/lesson': '/en/english-course',
    '/english-course/level-1/lesson/alphabet-sounds': '/english-course/speak/unit/alphabet-sounds',
    '/bn/english-course/level-1/lesson/alphabet-sounds': '/bn/english-course/speak/unit/alphabet-sounds',
    '/en/english-course/level-1/lesson/alphabet-sounds': '/en/english-course/speak/unit/alphabet-sounds',
    '/english-course/level-1/lesson/greetings': '/english-course/speak/unit/greetings',
    '/bn/english-course/level-1/lesson/greetings': '/bn/english-course/speak/unit/greetings',
    '/en/english-course/level-1/lesson/greetings': '/en/english-course/speak/unit/greetings',
    '/english-course/level-1/lesson/introducing-yourself': '/english-course/speak/unit/introducing-yourself',
    '/bn/english-course/level-1/lesson/introducing-yourself': '/bn/english-course/speak/unit/introducing-yourself',
    '/en/english-course/level-1/lesson/introducing-yourself': '/en/english-course/speak/unit/introducing-yourself',
    '/english-course/level-1/lesson/numbers-time-days': '/english-course/speak/unit/numbers-time-days',
    '/bn/english-course/level-1/lesson/numbers-time-days': '/bn/english-course/speak/unit/numbers-time-days',
    '/en/english-course/level-1/lesson/numbers-time-days': '/en/english-course/speak/unit/numbers-time-days',
    '/english-course/level-1/lesson/my-family-my-home': '/english-course/speak/unit/my-family-my-home',
    '/bn/english-course/level-1/lesson/my-family-my-home': '/bn/english-course/speak/unit/my-family-my-home',
    '/en/english-course/level-1/lesson/my-family-my-home': '/en/english-course/speak/unit/my-family-my-home',
    '/english-course/level-1/lesson/daily-routine': '/english-course/speak/unit/daily-routine',
    '/bn/english-course/level-1/lesson/daily-routine': '/bn/english-course/speak/unit/daily-routine',
    '/en/english-course/level-1/lesson/daily-routine': '/en/english-course/speak/unit/daily-routine',
    '/english-course/level-1/lesson/simple-present': '/english-course/speak/unit/simple-present',
    '/bn/english-course/level-1/lesson/simple-present': '/bn/english-course/speak/unit/simple-present',
    '/en/english-course/level-1/lesson/simple-present': '/en/english-course/speak/unit/simple-present',
    '/english-course/level-1/lesson/simple-past': '/english-course/speak/unit/simple-past',
    '/bn/english-course/level-1/lesson/simple-past': '/bn/english-course/speak/unit/simple-past',
    '/en/english-course/level-1/lesson/simple-past': '/en/english-course/speak/unit/simple-past',
    '/english-course/level-1/lesson/asking-questions': '/english-course/speak/unit/asking-questions',
    '/bn/english-course/level-1/lesson/asking-questions': '/bn/english-course/speak/unit/asking-questions',
    '/en/english-course/level-1/lesson/asking-questions': '/en/english-course/speak/unit/asking-questions',
    '/english-course/level-1/lesson/shopping-market': '/english-course/speak/unit/shopping-market',
    '/bn/english-course/level-1/lesson/shopping-market': '/bn/english-course/speak/unit/shopping-market',
    '/en/english-course/level-1/lesson/shopping-market': '/en/english-course/speak/unit/shopping-market',
    '/english-course/level-1/lesson/directions-places': '/english-course/speak/unit/directions-places',
    '/bn/english-course/level-1/lesson/directions-places': '/bn/english-course/speak/unit/directions-places',
    '/en/english-course/level-1/lesson/directions-places': '/en/english-course/speak/unit/directions-places',
    '/english-course/level-1/lesson/picture-description-basics': '/english-course/speak/unit/picture-description-basics',
    '/bn/english-course/level-1/lesson/picture-description-basics': '/bn/english-course/speak/unit/picture-description-basics',
    '/en/english-course/level-1/lesson/picture-description-basics': '/en/english-course/speak/unit/picture-description-basics',
    '/english-course/level-2/lesson/present-continuous': '/english-course/speak/unit/present-continuous',
    '/bn/english-course/level-2/lesson/present-continuous': '/bn/english-course/speak/unit/present-continuous',
    '/en/english-course/level-2/lesson/present-continuous': '/en/english-course/speak/unit/present-continuous',
    '/english-course/level-2/lesson/future-plans': '/english-course/speak/unit/plans-and-future',
    '/bn/english-course/level-2/lesson/future-plans': '/bn/english-course/speak/unit/plans-and-future',
    '/en/english-course/level-2/lesson/future-plans': '/en/english-course/speak/unit/plans-and-future',
    '/english-course/level-2/lesson/making-comparisons': '/english-course/speak/unit/making-comparisons',
    '/bn/english-course/level-2/lesson/making-comparisons': '/bn/english-course/speak/unit/making-comparisons',
    '/en/english-course/level-2/lesson/making-comparisons': '/en/english-course/speak/unit/making-comparisons',
    '/english-course/level-2/lesson/giving-opinions': '/english-course/speak/unit/polite-requests-opinions',
    '/bn/english-course/level-2/lesson/giving-opinions': '/bn/english-course/speak/unit/polite-requests-opinions',
    '/en/english-course/level-2/lesson/giving-opinions': '/en/english-course/speak/unit/polite-requests-opinions',
    '/english-course/level-2/lesson/talking-on-the-phone': '/english-course/speak/unit/small-talk-conversations',
    '/bn/english-course/level-2/lesson/talking-on-the-phone': '/bn/english-course/speak/unit/small-talk-conversations',
    '/en/english-course/level-2/lesson/talking-on-the-phone': '/en/english-course/speak/unit/small-talk-conversations',
    '/english-course/level-2/lesson/invitations-suggestions': '/english-course/speak/unit/small-talk-conversations',
    '/bn/english-course/level-2/lesson/invitations-suggestions': '/bn/english-course/speak/unit/small-talk-conversations',
    '/en/english-course/level-2/lesson/invitations-suggestions': '/en/english-course/speak/unit/small-talk-conversations',
    '/english-course/level-2/lesson/past-experiences': '/english-course/speak/unit/past-experiences',
    '/bn/english-course/level-2/lesson/past-experiences': '/bn/english-course/speak/unit/past-experiences',
    '/en/english-course/level-2/lesson/past-experiences': '/en/english-course/speak/unit/past-experiences',
    '/english-course/level-2/lesson/everyday-problems': '/english-course/speak/unit/everyday-problems',
    '/bn/english-course/level-2/lesson/everyday-problems': '/bn/english-course/speak/unit/everyday-problems',
    '/en/english-course/level-2/lesson/everyday-problems': '/en/english-course/speak/unit/everyday-problems',
    '/english-course/level-2/lesson/ordering-food': '/english-course/speak/unit/ordering-food',
    '/bn/english-course/level-2/lesson/ordering-food': '/bn/english-course/speak/unit/ordering-food',
    '/en/english-course/level-2/lesson/ordering-food': '/en/english-course/speak/unit/ordering-food',
    '/english-course/level-2/lesson/talking-about-travel': '/english-course/speak/unit/talking-about-travel',
    '/bn/english-course/level-2/lesson/talking-about-travel': '/bn/english-course/speak/unit/talking-about-travel',
    '/en/english-course/level-2/lesson/talking-about-travel': '/en/english-course/speak/unit/talking-about-travel',
    '/english-course/level-2/lesson/talking-about-weather': '/english-course/speak/unit/talking-about-weather',
    '/bn/english-course/level-2/lesson/talking-about-weather': '/bn/english-course/speak/unit/talking-about-weather',
    '/en/english-course/level-2/lesson/talking-about-weather': '/en/english-course/speak/unit/talking-about-weather',
    '/english-course/level-2/lesson/short-story': '/english-course/speak/unit/short-story',
    '/bn/english-course/level-2/lesson/short-story': '/bn/english-course/speak/unit/short-story',
    '/en/english-course/level-2/lesson/short-story': '/en/english-course/speak/unit/short-story',
    // 2 Dec 2026 (life-sim rebuild): the old text-story /games/life
    // is replaced by the visual idle-tycoon /games/amar-jibon —
    // the old URL 301s to the new one (bare + both languages).
    '/games/life': '/bn/games/amar-jibon',
    '/bn/games/life': '/bn/games/amar-jibon',
    '/en/games/life': '/en/games/amar-jibon',
    // 7 Dec 2026 (coordinator #8): the duplicate old least-squares
    // /games/circle game was removed — it 301s to the kept
    // /games/perfect-circle (bare + both languages).
    '/games/circle': '/bn/games/perfect-circle',
    '/bn/games/circle': '/bn/games/perfect-circle',
    '/en/games/circle': '/en/games/perfect-circle',
  };
  // Canonical form (19 Dec 2026, checklist P2): collapse duplicate
  // slashes and strip ALL trailing slashes, so /bn//tools/weather,
  // /bn/tools/weather// and /bn/tools/weather/ share one cleanPath.
  // Every redirect block below keys off cleanPath, so a variant URL
  // still gets a SINGLE 301 straight to its final target.
  const cleanPath = normalizeCanonicalPath(path);
  // Class pages removed (owner order 22 Dec 2026): /class[...] and
  // /learn/practice[...] 301 to the admissions hub, single hop from
  // bare / bn / en / removed-locale / trailing-slash / double-slash
  // forms (cleanPath). Runs BEFORE the removed-locale block so
  // /hi/class/hsc lands straight on /en/admissions. Query dropped:
  // class filter params must not carry into the admissions URL.
  const classTarget = classRedirectTarget(cleanPath, defaultLang);
  if (classTarget) {
    return Response.redirect(new URL(classTarget, url), 301);
  }
  // Removed site locales (owner order 22 Dec 2026: Bangla + English
  // only): /es/tools -> /en/tools, /hi -> /en, in ONE 301. A tool
  // alias under a removed locale lands straight on the canonical
  // English tool (TOOL_REDIRECTS target re-prefixed); an unknown
  // rest path goes to /en instead of a 404. Query preserved minus
  // the legacy lang param. bn/en URLs are untouched.
  {
    const segs = cleanPath.split('/').filter(Boolean);
    if (segs.length > 0 && REMOVED_LANGS.has(segs[0])) {
      const rest = segs.slice(1).join('/');
      const targetLang = BD_ONLY_REST.has(rest) ? 'bn' : 'en';
      let target = rest ? `/${targetLang}/${rest}` : '/en';
      // Alias resolution (23 Dec 2026 audit): TOOL_REDIRECTS only
      // carries hi/ar/es/pt/fr/id spellings for tool aliases and
      // bn/en/bare spellings for the rest, so /de/tools/pdf-resizer,
      // /es/privacy, /hi/digital-products and
      // /es/english-course/level-1 fell through to the /en home
      // instead of their canonical English page. Resolve the rest
      // path through the English and bare alias keys too, plus the
      // verified-answers / duplicate-news pattern redirects below
      // (which only match bn/en/bare forms).
      const alias =
        TOOL_REDIRECTS[cleanPath] ??
        TOOL_REDIRECTS[`/en/${rest}`] ??
        TOOL_REDIRECTS[`/${rest}`];
      const vaRest = rest.match(/^verified-answers(\/[^/]+)?$/);
      const newsDupRest = rest.match(/^news\/([^/]+)$/);
      const NEWS_DUP_TARGETS = {
        'government-school-admission-applications-close-lottery-2027': 'government-school-admission-2027',
        'sadharan-bima-recruitment-199-posts-2026': 'sadharan-bima-corporation-recruitment-2026',
      };
      if (alias) {
        target = /^\/(bn|en|hi|ar|es|pt|fr|id)(?=\/|$)/.test(alias)
          ? alias.replace(/^\/(bn|en|hi|ar|es|pt|fr|id)(?=\/|$)/, `/${targetLang}`)
          : `/${targetLang}${alias}`;
      } else if (vaRest) {
        target = `/en/answers${vaRest[1] ?? ''}`;
      } else if (newsDupRest && NEWS_DUP_TARGETS[newsDupRest[1]]) {
        target = `/${BD_ONLY_REST.has(`news/${NEWS_DUP_TARGETS[newsDupRest[1]]}`) ? 'bn' : 'en'}/news/${NEWS_DUP_TARGETS[newsDupRest[1]]}`;
      } else if (rest && !isKnownRoute(target)) {
        target = '/en';
      }
      const params = new URLSearchParams(url.search);
      params.delete('lang');
      const suffix = params.toString() ? `?${params.toString()}` : '';
      return Response.redirect(new URL(`${target}${suffix}`, url), 301);
    }
  }
  // Unpublished health tools (owner decision 20 Dec 2026):
  // medicine-dosage / lab-test-result / blood-alcohol are
  // unpublished until safe wording/sources exist. Temporary 302
  // (not 301 — they may return) to the health category hub, in
  // the visitor's language, single hop from bare / lang-prefixed
  // / trailing-slash / double-slash forms (cleanPath). Query is
  // dropped: tool inputs must not carry into the hub URL.
  const unpublishedTool = cleanPath.match(
    /^(?:\/(bn|en|hi|ar|es|pt|fr|id))?\/tools\/([^/]+)$/,
  );
  if (unpublishedTool && UNPUBLISHED_TOOL_SLUG_SET.has(unpublishedTool[2])) {
    const lang = unpublishedTool[1] ?? defaultLang;
    return Response.redirect(
      new URL(`/${lang}/tools/health-calculators`, url),
      302,
    );
  }
  // Owner decisions 19 Dec 2026: pattern 301s (single hop, keyed off
  // cleanPath so trailing-slash/double-slash variants land directly).
  // (a) Verified Answers hub renamed to Question Answers (/answers);
  // (b) duplicate news pairs consolidated to one canonical story.
  const vaOld = cleanPath.match(/^(?:\/(bn|en))?\/verified-answers(\/[^/]+)?$/);
  if (vaOld) {
    const lang = vaOld[1] ?? defaultLang;
    return Response.redirect(new URL(`/${lang}/answers${vaOld[2] ?? ''}${url.search}`, url), 301);
  }
  const NEWS_DUP_REDIRECTS = {
    'government-school-admission-applications-close-lottery-2027': 'government-school-admission-2027',
    'sadharan-bima-recruitment-199-posts-2026': 'sadharan-bima-corporation-recruitment-2026',
  };
  const newsDup = cleanPath.match(/^(?:\/(bn|en))?\/news\/([^/]+)$/);
  if (newsDup && NEWS_DUP_REDIRECTS[newsDup[2]]) {
    const lang = newsDup[1] ?? defaultLang;
    return Response.redirect(
      new URL(`/${lang}/news/${NEWS_DUP_REDIRECTS[newsDup[2]]}${url.search}`, url),
      301,
    );
  }
  // F6 (8 Dec 2026): trailing-slash duplicates — /bn/tools/weather and
  // /bn/tools/weather/ both serve 200 today. Extensionless URLs with a
  // trailing slash (except root) 301 to the clean path, query preserved.
  // Placed HERE (not at the top of onRequest, as first drafted): the
  // early-return draft 301ed /pricing/ to /pricing, which then 301ed
  // again to /bn/pricing — a 2-hop chain — and broke the /s/ no-code
  // 404 (it 301ed to /s first). This version returns ONLY when no
  // later block would redirect the clean path itself: bare paths fall
  // through to TOOL_REDIRECTS / the bare-redirect block (which use
  // cleanPath), so they still get a SINGLE 301 to their final target.
  if (path !== cleanPath && cleanPath !== '/' && !/\.[a-zA-Z0-9]+$/.test(cleanPath)) {
    const firstSeg = cleanPath.split('/').filter(Boolean)[0];
    // Known routes only (21 Dec 2026, lane E): an unknown
    // lang-prefixed variant (/bn//unknown-xyz) used to 301 to its
    // clean spelling and 404 on the next hop; it now falls through
    // to the 404 below directly, like unknown bare variants. No
    // live page is lost — the matcher already 404s the clean form
    // before any prerender fetch.
    if (SUPPORTED_LANGS.has(firstSeg) && !TOOL_REDIRECTS[cleanPath] && isKnownRoute(cleanPath)) {
      return Response.redirect(new URL(`${cleanPath}${url.search}`, url), 301);
    }
  }
  // Duplicate-slash asset URLs (21 Dec 2026, lane E):
  // /assets//app.js, //sitemap.xml and
  // /bn/tools/weather//index.html served the asset with 200 — a
  // duplicate of the clean asset URL. GET/HEAD only (a 301 would
  // rewrite the method/body of anything else), duplicate slashes
  // only (a lone trailing slash on an asset stays untouched, F6),
  // and never /api/ or /s/ (API routes and short links keep their
  // own handling/404). NOTE: public/_routes.json excludes most
  // static extensions from invoking this Function at all, so in
  // production Pages may still serve some of these spellings
  // directly — this block covers every request that does reach
  // the Function; closing the rest needs a _routes.json change.
  const requestMethod = context.request.method ?? 'GET';
  if (
    path.includes('//') &&
    path !== cleanPath &&
    /\.[a-zA-Z0-9]+$/.test(cleanPath) &&
    (requestMethod === 'GET' || requestMethod === 'HEAD') &&
    !cleanPath.startsWith('/api/') &&
    !cleanPath.startsWith('/s/')
  ) {
    return Response.redirect(new URL(`${cleanPath}${url.search}`, url), 301);
  }
  if (TOOL_REDIRECTS[cleanPath]) {
    // Fragment targets (e.g. /bn/store#p10): a query string must go
    // BEFORE the fragment, or it becomes part of the fragment and is
    // lost — plain targets have no '#', so this is identical for them.
    let target = TOOL_REDIRECTS[cleanPath];
    // Bare legacy key whose canonical target was written under /bn:
    // send it to the visitor's language (English by default).
    if (!SUPPORTED_LANGS.has(cleanPath.split('/')[1]) && target.startsWith('/bn/')) {
      target = `/${defaultLang}${target.slice(3)}`;
    }
    // Bare key with a BARE target (23 Dec 2026 audit): 38 entries
    // (/digital-products -> /store, /english-course/level-1 ->
    // /english-course, lesson aliases -> /english-course/speak/…)
    // 301ed to a bare URL that 301ed again to the lang-prefixed
    // canonical — a 2-hop chain. Prefix the visitor's language in
    // the same hop.
    if (
      !SUPPORTED_LANGS.has(cleanPath.split('/')[1]) &&
      !SUPPORTED_LANGS.has(target.split('/')[1]?.split('#')[0]) &&
      !REMOVED_LANGS.has(target.split('/')[1]?.split('#')[0])
    ) {
      target = `/${defaultLang}${target}`;
    }
    const hashIdx = target.indexOf('#');
    const targetUrl = hashIdx === -1 ? `${target}${url.search}` : `${target.slice(0, hashIdx)}${url.search}${target.slice(hashIdx)}`;
    return Response.redirect(new URL(targetUrl, url), 301);
  }
  // Short links (mission, 8 Dec 2026): /s/<code> → target from the
  // static map (public/short-links.json). One source of truth: the JSON
  // file. Unknown code falls through to the 404 below. /s/ itself and
  // multi-segment paths fall through too. /s/<code> is NOT in
  // isKnownRoute (would serve the SPA shell with 200 — the 30 Nov bug).
  if (cleanPath.startsWith('/s/')) {
    const code = cleanPath.slice(3);
    if (/^[A-Za-z0-9_-]+$/.test(code) && !code.includes('/')) {
      try {
        const mapRes = await context.env.ASSETS.fetch(new URL('/short-links.json', url));
        if (mapRes.ok) {
          const map = await mapRes.json();
          const target = map[code];
          if (typeof target === 'string' && target.startsWith('/')) {
            return new Response(null, { status: 301, headers: { Location: target } });
          }
        }
      } catch { /* fall through to 404 */ }
    }
  }
  // 1 Dec 2026 (Day-2 core fixes, M-AUDIT-2): bare (locale-less) URLs
  // of live sections 301 to /bn/... — these sections exist only under
  // /:lang in the client router, so without this they 404 to search
  // engines while the SPA client-side redirect renders the page for
  // users. Query preserved. The enumerated sections redirect, plus the
  // 11 BARE_WILDCARD_FAMILIES below (F3, 8 Dec 2026); unknown bare
  // paths still fall through to the 404 branch below, and
  // isKnownRoute/isKnownBare are untouched. /whatsapp → /bn/whatsapp
  // (the branded redirect page; the firebase.json wa.me 302 does not
  // fire on Pages). Shapes mirror the matcher: dictionary max 2
  // segments, english-course levels pinned to 3–5 (Batch 6: the deleted
  // Academy routes — level-1/2, grammar, certificate, speak hub, level
  // exams/lessons — are TOOL_REDIRECTS, which run before this block;
  // only the live Speak shapes redirect bare here), smartboard max 2,
  // answers hub + known slugs only, guides/<slug> only for
  // slugs in GUIDE_SLUGS.
  const BARE_LANG_REDIRECTS = new Set([
    'question-paper-generator', 'question-maker', 'pricing', 'omr-evaluator',
    'custom-paper', 'sheet-builder', 'contribute', 'my-orders', 'whatsapp', 'store',
    // Phase 1 links fix (15 Dec 2026): footer policy pages 404ed bare.
    'faq', 'accessibility', 'copyright-policy', 'creator', 'holidays',
    // AdSense Phase 3 (19 Dec 2026): bare trust URLs (/terms,
    // /privacy-policy — both previously indexed bare) served the
    // homepage prerender with 200 and only redirected client-side,
    // so crawlers saw a duplicate home page instead of the policy.
    // 301 to the lang-prefixed canonical like faq above.
    'about', 'contact', 'privacy-policy', 'tools-app-privacy', 'eduprep-privacy', 'terms', 'editorial-policy',
    'founder', 'content-accuracy', 'disclaimer', 'certificate-policy',
    // AdSense bare-route sweep (19 Dec 2026): the remaining
    // LEGACY_PUBLIC_SEGMENTS single-segment routes (src/lib/
    // langRouting.ts) still served the SPA shell with 200 at their
    // bare URLs and only redirected client-side — crawlers saw a
    // duplicate shell instead of the page. Same 301 treatment.
    'support', 'suggestions', 'study', 'why-eduvelto', 'install',
    'ai-teacher', 'ai-assistant', 'skills', 'search', 'guides',
  ]);
  // Bare aliases whose target is NOT /{lang}/<same path> (mirrors
  // LEGACY_ALIASES + the /privacy special case in langRouting.ts).
  const BARE_ALIAS_REDIRECTS = {
    bcs: '/jobs/bcs',
    bank: '/jobs/bank',
    primary: '/jobs/primary-teacher',
    ntrca: '/jobs/ntrca',
    admission: '/admissions',
    privacy: '/privacy-policy',
  };
  const BARE_PREFIX_REDIRECTS = new Set(['dictionary', 'english-course', 'smartboard', 'answers', 'news', 'sports', 'games', 'services', 'store', 'convert']);
  const bareSegs = cleanPath.split('/').filter(Boolean);
  if (bareSegs.length > 0 && !SUPPORTED_LANGS.has(bareSegs[0])) {
    const [bareFirst, bareSecond] = bareSegs;
    let bareTarget = null;
    if (bareSegs.length === 1 && BARE_ALIAS_REDIRECTS[bareFirst]) {
      bareTarget = `/${defaultLang}${BARE_ALIAS_REDIRECTS[bareFirst]}`;
    } else if (bareSegs.length === 1 && BARE_LANG_REDIRECTS.has(bareFirst)) {
      bareTarget = `/${defaultLang}/${bareFirst}`;
    } else if (BARE_PREFIX_REDIRECTS.has(bareFirst)) {
      if ((bareFirst === 'store' || bareFirst === 'convert') && bareSegs.length <= 2) {
        bareTarget = `/${defaultLang}${cleanPath}`;
      } else if (bareFirst === 'dictionary' && bareSegs.length <= 2) {
        bareTarget = `/${defaultLang}${cleanPath}`;
      } else if (bareFirst === 'smartboard' && bareSegs.length <= 2) {
        bareTarget = `/${defaultLang}${cleanPath}`;
      } else if (bareFirst === 'english-course') {
        const englishOk =
          bareSegs.length === 1 ||
          (bareSegs.length === 2 && /^level-[3-5]$/.test(bareSecond)) ||
          (bareSegs.length === 3 && bareSecond === 'speak' &&
            (['review', 'placement', 'daily', 'roleplay', 'shop', 'games', 'certificate'].includes(bareSegs[2]))) ||
          (bareSegs.length === 4 && bareSecond === 'speak' &&
            (['unit', 'lesson', 'guidebook', 'exam'].includes(bareSegs[2]) ||
              (bareSegs[2] === 'games' && SPEAK_GAME_SLUGS.has(bareSegs[3]))));
        if (englishOk) bareTarget = `/${defaultLang}${cleanPath}`;
      } else if (bareFirst === 'answers') {
        // Day 4 (1 Dec 2026): hub + known answer slugs only.
        if (bareSegs.length === 1 || (bareSegs.length === 2 && VERIFIED_ANSWERS_SLUGS.has(bareSecond))) {
          bareTarget = `/${defaultLang}${cleanPath}`;
        }
      } else if (bareFirst === 'news') {
        // Eduvelto News (2 Dec 2026): hub + known story slugs only.
        if (bareSegs.length === 1 || (bareSegs.length === 2 && NEWS_SLUGS.has(bareSecond))) {
          bareTarget = `/${defaultLang}${cleanPath}`;
        }
      } else if (bareFirst === 'services') {
        // Bangladesh Services hub (3 Dec 2026): hub + known guide slugs only.
        if (bareSegs.length === 1 || (bareSegs.length === 2 && SERVICES_SLUGS.has(bareSecond))) {
          bareTarget = `/${defaultLang}${cleanPath}`;
        }
      } else if (bareFirst === 'sports') {
        // Eduvelto Sports (2 Dec 2026): hub + match pages only
        // (sports/match/:sport/:id, sport cricket|soccer).
        if (
          bareSegs.length === 1 ||
          (bareSegs.length === 4 &&
            bareSegs[1] === 'match' &&
            (bareSegs[2] === 'cricket' || bareSegs[2] === 'soccer'))
        ) {
          bareTarget = `/${defaultLang}${cleanPath}`;
        }
      } else if (bareFirst === 'games') {
        // Eduvelto Games (2 Dec 2026): hub + all seventeen games.
        // (/games/life 301s to /games/amar-jibon — TOOL_REDIRECTS
        // above runs first, so 'life' is not in this list.)
        if (
          bareSegs.length === 1 ||
          (bareSegs.length === 2 &&
            ['wordle', 'circle', 'amar-jibon', 'amar-jibon-3d', '2048', 'sudoku', 'reaction', 'math-duel', 'perfect-circle', 'infinite-alchemy', 'human-benchmark', 'spend-billionaire-money', 'suika', 'password-game', 'higher-or-lower', 'map-pin', 'runner', 'color-blind', 'drive-3d', 'number-memory', 'word-scramble'].includes(bareSegs[1]))
        ) {
          bareTarget = `/${defaultLang}${cleanPath}`;
        }
      }
    } else if (BARE_WILDCARD_FAMILIES.has(bareFirst)) {
      // F3 (8 Dec 2026): the 11 LegacyRedirect families served 200 +
      // shell at bare URLs. isKnownBare already treats any depth under
      // these families as known, and the client LegacyRedirect maps
      // them to /bn/..., so redirect every bare path under them to
      // /bn/... (query preserved by the shared redirect below).
      // Exception (18 Dec 2026): bare tools/<slug> redirects only for
      // known tool/category-hub slugs — an unknown tool 404s here
      // instead of redirecting to a lang-prefixed 404.
      if (bareFirst !== 'tools' || bareSegs.length === 1 || (bareSegs.length === 2 && TOOL_SLUGS.has(bareSecond))) {
        bareTarget = `/${defaultLang}${cleanPath}`;
      }
    } else if (bareFirst === 'guides' && bareSegs.length === 2 && GUIDE_SLUGS.has(bareSecond)) {
      bareTarget = `/${defaultLang}${cleanPath}`;
    }
    // Single-hop guard (23 Dec 2026 audit): a bare target that is
    // itself a TOOL_REDIRECTS key (/convert -> /en/convert ->
    // /en/tools/unit-converter) chained through a second 301.
    // Resolve it here so the bare URL lands on the final target.
    if (bareTarget && TOOL_REDIRECTS[bareTarget]) {
      bareTarget = TOOL_REDIRECTS[bareTarget];
    }
    // /lessons hub does not exist (only lessons/:lessonId): the
    // wildcard family 301ed bare /lessons to /{lang}/lessons,
    // which 404s — a redirect-to-404. Let it 404 directly.
    if (bareFirst === 'lessons' && bareSegs.length === 1) {
      bareTarget = null;
    }
    if (bareTarget) {
      return new Response(null, {
        status: 301,
        headers: { Location: new URL(`${bareTarget}${url.search}`, url).toString(), Vary: 'Cookie' },
      });
    }
  }
  // Lang-prefixed job aliases (23 Dec 2026 audit): the prerender
  // link rewrite (LINK_REWRITE_SEGMENTS in scripts/prerender.mjs)
  // turns a bare /bcs href into /{lang}/bcs, but only the bare
  // alias existed — /bn/bcs, /en/bank, /bn/primary, /en/ntrca all
  // 404ed. Mirror the bare aliases under both languages.
  {
    const langAlias = cleanPath.match(/^\/(bn|en)\/(bcs|bank|primary|ntrca)$/);
    if (langAlias) {
      const aliasTargets = {
        bcs: '/jobs/bcs',
        bank: '/jobs/bank',
        primary: '/jobs/primary-teacher',
        ntrca: '/jobs/ntrca',
      };
      return Response.redirect(
        new URL(`/${langAlias[1]}${aliasTargets[langAlias[2]]}${url.search}`, url),
        301,
      );
    }
  }
  // Canonical-variant 301 for bare known routes (19 Dec 2026,
  // checklist P2): /founder/, /login/, /about/, /embed/<slug>/ and
  // double-slash forms served 200 duplicates of the clean URL — the
  // F6 block above only covered lang-prefixed paths. Placed AFTER
  // TOOL_REDIRECTS, short links and the bare-lang block (all keyed
  // off the normalised cleanPath), so a variant that those blocks
  // redirect still gets ONE 301 to the final target, never a chain.
  // Unknown paths are untouched: /foobar/ still 404s below.
  if (
    path !== cleanPath &&
    cleanPath !== '/' &&
    !/\.[a-zA-Z0-9]+$/.test(cleanPath) &&
    isKnownRoute(cleanPath)
  ) {
    return Response.redirect(new URL(`${cleanPath}${url.search}`, url), 301);
  }
  // FIRST-VISIT DEFAULT-LANGUAGE REDIRECT (owner order 17 Dec 2026:
  // English is the default language — replaces the 28 Nov 2026
  // geo-language redirect). ONLY when ALL of these hold:
  //   - the path is exactly '/' (never a deeper path),
  //   - NO `eduvelto-lang` cookie is present (a returning visitor, or
  //     anyone who already picked a language, is never redirected —
  //     their stored choice wins client-side; this prevents loops),
  //   - no explicit ?lang= is given (an explicit choice always wins),
  //   - the user-agent is NOT a bot (bots must always see the same
  //     URL — a redirect would split crawling and hide content).
  // The redirect is a 302 (temporary — it must never be cached as
  // permanent) to /en, and it SETS the `eduvelto-lang` cookie on
  // the redirect response, so the next visit goes straight to the
  // language URL. Placed AFTER host unification + tool redirects and
  // BEFORE asset/prerender logic.
  const BOT_RE = /bot|crawler|spider|googlebot|bingbot|slurp|duckduckbot|baiduspider|yandexbot/i;
  if (cleanPath === '/') {
    const ua = context.request.headers.get('user-agent') ?? '';
    // Duplicate-slash root (21 Dec 2026, lane E): // and /// used
    // to serve the home page with 200 — a duplicate of /. Anyone
    // the first-visit redirect below would NOT send to /en (bots,
    // cookie holders, explicit ?lang=) 301s to the clean / in one
    // hop; a first-visit human falls through to that 302 and lands
    // on /en directly, also in one hop.
    if (
      path !== '/' &&
      (cookieLang || url.searchParams.has('lang') || BOT_RE.test(ua))
    ) {
      return Response.redirect(new URL(`/${url.search}`, url), 301);
    }
    if (!cookieLang && !url.searchParams.has('lang') && !BOT_RE.test(ua)) {
      // NOTE: Response.redirect() returns a Response with IMMUTABLE
      // headers — headers.set('Set-Cookie') on it throws TypeError
      // (live 1101 on '/' after the 28 Nov 2026 deploy). Build the
      // 302 manually so the cookie can be set on it.
      return new Response(null, {
        status: 302,
        headers: {
          Location: `/en${url.search}`,
          'Set-Cookie': 'eduvelto-lang=en; Path=/; Max-Age=31536000; SameSite=Lax',
          Vary: 'Cookie',
        },
      });
    }
  }
  // Static asset (has a file extension) — let Pages serve it normally.
  if (/\.[a-zA-Z0-9]+$/.test(path)) {
    return context.next();
  }
  // Unknown/deleted route — 404 FIRST, before any ASSETS fetch.
  // (30 Nov 2026, live fix: ASSETS.fetch() of a missing prerender
  // file returns the SPA shell with ok=true on this deployment, so
  // the old order — prerender check, then isKnownRoute — served the
  // shell with 200 for every unknown route. The matcher is pure and
  // needs no fetch, so it decides first; the prerender fetch below
  // only runs for routes the matcher already knows.)
  if (!isKnownRoute(cleanPath)) {
    // Clean not-found shell (Phase 3.1) — never the home shell.
    return notFoundResponse(context, url);
  }
  // Dictionary word page (15 Dec 2026) — Function-served from
  // dictionary-words.json + dictionary-shell.html (see
  // buildDictionaryWordPage above). Tabs keep their prerendered
  // files below; unknown slugs 404; asset failure falls back to
  // the SPA shell so a word page never 500s.
  const dictMatch = cleanPath.match(/^\/(bn|en)\/dictionary\/([^/]+)$/);
  if (dictMatch && !DICTIONARY_TABS.has(dictMatch[2])) {
    try {
      const { data, shell, removed } = await loadDictionaryAssets(context, url);
      const entry = data[dictMatch[2]];
      if (!entry) {
        // Removed phrase entry (cleaned dictionary 31 Dec 2026): 410
        // Gone so search engines drop the URL; never-unknown slugs
        // keep the clean not-found shell, 404.
        if (removed && removed.has(dictMatch[2])) return goneResponse(context, url);
        return notFoundResponse(context, url);
      }
      const related = dictionaryRelatedSlugs(data, dictMatch[2]).map((s) => ({
        slug: s,
        word: data[s][0],
        bn: data[s][3],
      }));
      return new Response(buildDictionaryWordPage(shell, dictMatch[1], dictMatch[2], entry, related), {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-cache',
          'X-Content-Type-Options': 'nosniff',
          'Referrer-Policy': 'strict-origin-when-cross-origin',
          'Permissions-Policy': 'camera=(self), microphone=(self), display-capture=(self), geolocation=(self), payment=(), usb=(), serial=()',
          'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
          // Noindex, follow header too, matching the robots meta:
          // non-core words (entry[6] flag, owner cut 19 Dec 2026)
          // and EVERY English entry (owner decision 19 Dec 2026).
          // Pages stay live with their own self-canonical.
          ...(entry[6] === 1 || dictMatch[1] === 'en'
            ? { 'X-Robots-Tag': 'noindex, follow' }
            : {}),
        },
      });
    } catch {
      return context.env.ASSETS.fetch(new URL('/index.html', url));
    }
  }
  // Prerendered page for this route (e.g. /bn/tools/weather ->
  // /bn/tools/weather/index.html) — serve it when it exists so crawlers
  // get the prerendered title/meta instead of the SPA shell.
  const dir = path.endsWith('/') ? path : `${path}/`;
  const prerendered = await context.env.ASSETS.fetch(new URL(`${dir}index.html`, url));
  if (prerendered.ok) {
    return prerendered;
  }
  // Known client-side route with no prerendered file (e.g. /profile,
  // /admin/*) — the SPA entry point (200) so the React router takes over.
  return context.env.ASSETS.fetch(new URL('/index.html', url));
}

export async function onRequest(context) {
  const url = new URL(context.request.url);
  // Same canonical normalisation as handleRequest (19 Dec 2026):
  // security-header / noindex decisions must see the clean path even
  // for trailing/double-slash variant URLs.
  const cleanPath = normalizeCanonicalPath(url.pathname);
  const response = await handleRequest(context);
  return withSecurityHeaders(response, cleanPath);
}
