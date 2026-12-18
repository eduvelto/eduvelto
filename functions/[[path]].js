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
//    learn/practice/:classId/:subjectId[/:chapterId],
//    smartboard/:boardId, verify/:id, admin/ceo + children).
//    jobs/practice-drafts/:group and admissions/practice-drafts/:group
//    are CLOSED sets (JOB/ADMISSION_PRACTICE_GROUP_SLUGS, Question SEO
//    Phase B, 4 Dec 2026) — unknown group slugs 404 instead of serving
//    the shell.
//    Params stay OPEN (any slug) — the page itself shows its honest
//    "not built yet" / "not found" state — EXCEPT class/:slug, whose
//    slugs are a closed enum (CLASS_LEVELS in src/lib/classLevels.ts):
//    only class-6-8, class-9-10, hsc, technical, madrasa exist.
//    honours-masters was deleted 30 Nov 2026 (owner order) and
//    ClassDashboardPage renders "Class not found" for it, so it 404s.
//    (class-6-8 has no books and no prerender file, but it IS a live
//    route, so it stays 200.)
//  - A BARE (unprefixed) path is known when a top-level App.tsx route
//    matches it: the LegacyRedirect families (/class/*, /admissions/*,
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
const SUPPORTED_LANGS = new Set(['bn', 'en', 'hi', 'ar', 'es', 'pt', 'fr', 'id']);
// Live class levels (src/lib/classLevels.ts CLASS_LEVELS) — the only
// slugs class/:slug, class/:slug/:tab and class/:slug/subjects/:dept
// accept. honours-masters + class-1-5 are gone (30 Nov / 27 Nov 2026
// owner orders); class/class-1-5/* is still a redirect route, handled
// separately in isKnownLangPrefixed().
const CLASS_SLUGS = new Set(['class-6-8', 'class-9-10', 'hsc', 'technical', 'madrasa']);
// Static lang-prefixed routes (App.tsx :lang children, bare paths).
// Param routes are NOT listed here — see isKnownLangPrefixed().
const LANG_EXACT = new Set([
  'search', 'class', 'skills',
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
  'learn', 'learn/practice', 'learn/bcs-english-tense', 'learn/bcs-english-preposition',
  'guides',
  'opportunities', 'opportunities/interview-prep',
  'opportunities/career-guidance', 'opportunities/entrepreneurship', 'opportunities/income',
  'library', 'books', 'install', 'ai-teacher', 'ai-assistant',
  'health', 'health/medicines', 'health/diseases', 'health/doctors',
  'health/hospitals', 'health/report',
  'life', 'life/budget', 'life/calculators', 'life/converters', 'life/planner',
  'life/pdf-tools', 'life/health', 'life/government', 'life/travel', 'life/services',
  'tools', 'about', 'why-eduvelto', 'founder', 'contact', 'support', 'suggestions',
  'store', 'privacy-policy', 'terms', 'editorial-policy', 'content-accuracy',
  'certificate-policy', 'disclaimer',
  // 12 Dec 2026 (SEO audit): these three policy pages are prerendered
  // and in the sitemap, but were missing here — the matcher 404ed
  // them (X-Robots-Tag: noindex) on direct fetch/Googlebot.
  'copyright-policy', 'faq', 'accessibility', 'creator',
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
  'bcs-exam-pattern-strategy-guide', 'safe-pdf-usage-guide', 'loan-emi-calculation-guide',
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
  'acc-recruitment-note-december-2026', 'bwdb-recruitment-note', 'medical-last-minute-note', 'bbs-recruitment-note',
]);
// verified-answers/<slug> pages (App.tsx VerifiedAnswerPage routes,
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
  'government-school-admission-applications-close-lottery-2027',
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
  'sadharan-bima-recruitment-199-posts-2026',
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
const BARE_EXACT = new Set([
  'bcs', 'bank', 'primary', 'ntrca', 'admission', 'guides', 'support',
  'suggestions', 'skills', 'search', 'about', 'why-eduvelto', 'founder',
  'contact', 'privacy', 'privacy-policy', 'terms', 'editorial-policy',
  'content-accuracy', 'certificate-policy', 'disclaimer', 'install',
  'ai-teacher', 'ai-assistant', 'register', 'register/role', 'login',
  'offline', 'profile', 'profile/guardian-links', 'dashboard', 'student',
  'teacher', 'guardian', 'teacher/register', 'directory', 'exam',
  'free-quiz', 'mock-exam', 'live-exam', 'routine', 'progress', 'social',
]);
// First segments whose bare /x/* family always has a top-level
// LegacyRedirect route (any depth redirects client-side to /bn/...).
const BARE_WILDCARD_FAMILIES = new Set([
  'class', 'admissions', 'jobs', 'learn', 'opportunities', 'library',
  'books', 'lessons', 'health', 'life', 'tools',
]);

function isKnownLangPrefixed(rest) {
  if (rest.length === 0) return true; // /:lang home
  if (LANG_EXACT.has(rest.join('/'))) return true;
  const [a, b, c, d] = rest;
  switch (a) {
    case 'class': {
      if (b === 'class-1-5') return true; // redirect route, any depth
      if (!CLASS_SLUGS.has(b)) return false;
      if (rest.length === 2) return true; // class/:slug
      if (rest.length === 3) return true; // class/:slug/:tab
      return rest.length === 4 && c === 'subjects'; // class/:slug/subjects/:dept
    }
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
      if (b === 'practice') return rest.length === 4 || rest.length === 5;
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
    case 'verified-answers':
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
    case 'library':
    case 'lessons':
    case 'tools':
    case 'convert':
    case 'smartboard':
    case 'verify':
      return rest.length === 2; // :param id/slug/pair
    case 'books':
      return rest.length === 2 || (rest.length === 4 && c === 'chapters');
    default:
      return false;
  }
}

function isKnownBare(segs) {
  const [a, , c] = segs;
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
      const [dataRes, shellRes] = await Promise.all([
        context.env.ASSETS.fetch(new URL('/dictionary-words.json', url)),
        context.env.ASSETS.fetch(new URL('/dictionary-shell.html', url)),
      ]);
      if (!dataRes.ok || !shellRes.ok) throw new Error('dictionary assets missing');
      const data = await dataRes.json();
      const shell = await shellRes.text();
      if (!shell.includes('<!--DICT_HEAD-->') || !shell.includes('<!--DICT_BODY-->')) {
        throw new Error('dictionary shell markers missing');
      }
      return { data, shell };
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
  logo: 'https://eduvelto.com/logo.png', slogan: 'Learn • Grow • Achieve',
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
  inLanguage: ['bn', 'en', 'hi', 'ar', 'es', 'pt', 'fr', 'id'],
  publisher: { '@id': 'https://eduvelto.com#organization' },
};
export function buildDictionaryWordPage(shell, lang, slug, entry) {
  const [word, pos, def, bn, example, ipa, thinFlag] = entry;
  const thin = thinFlag === 1;
  const bnSense = (bn.split(/[;,]/)[0] || '').trim().replace(/[।.]+$/, '').trim() || null;
  const canonical = `https://eduvelto.com/${lang}/dictionary/${slug}`;
  let title;
  let description;
  if (lang === 'bn') {
    title = `${slug} meaning — বাংলা অর্থ ও উচ্চারণ | Eduvelto`;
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
    thin ? '<meta name="robots" content="noindex" />' : '',
    `<link rel="canonical" href="${canonical}" />`,
    `<link rel="alternate" hreflang="bn" href="https://eduvelto.com/bn/dictionary/${slug}" />`,
    `<link rel="alternate" hreflang="en" href="https://eduvelto.com/en/dictionary/${slug}" />`,
    `<link rel="alternate" hreflang="x-default" href="https://eduvelto.com/en/dictionary/${slug}" />`,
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
  const body = [
    '<main>',
    `<h1>${escapeHtml(word)}${lang === 'bn' ? ' — বাংলা অর্থ' : ' Meaning in Bengali'}</h1>`,
    bn ? `<p>${lang === 'bn' ? 'বাংলা অর্থ' : 'Bengali meaning'}: ${escapeHtml(bn)}</p>` : '',
    pos || ipa ? `<p>${escapeHtml([pos, ipa].filter(Boolean).join(' · '))}</p>` : '',
    def ? `<p>${escapeHtml(def)}</p>` : '',
    example ? `<p>${lang === 'bn' ? 'উদাহরণ' : 'Example'}: ${escapeHtml(example)}</p>` : '',
    `<p><a href="/${lang}/dictionary">${lang === 'bn' ? 'Eduvelto অভিধান' : 'Eduvelto Dictionary'}</a></p>`,
    '</main>',
  ].filter(Boolean).join('\n');
  return shell
    .replace(/<html lang="[a-z]+">/, `<html lang="${lang}" dir="ltr">`)
    .replace('<!--DICT_HEAD-->', head)
    .replace('<!--DICT_BODY-->', body);
}

export async function onRequest(context) {
  const url = new URL(context.request.url);
  // Host unification FIRST, before any asset/prerender/SPA logic:
  // the duplicate hosts redirect permanently to the apex host, keeping
  // path + query. Exact-host match only, so branch preview hosts
  // (<branch>.eduvelto.pages.dev) pass through untouched, and the apex
  // host itself is never redirected (no loop).
  if (
    url.hostname === 'www.eduvelto.com' ||
    url.hostname === 'eduvelto.pages.dev' ||
    url.hostname === 'www.eduvelto.pages.dev'
  ) {
    return Response.redirect(`https://eduvelto.com${url.pathname}${url.search}`, 301);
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
  const cleanPath = path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path;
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
  if (path.length > 1 && path.endsWith('/') && !/\.[a-zA-Z0-9]+$/.test(cleanPath)) {
    const firstSeg = cleanPath.split('/').filter(Boolean)[0];
    if (SUPPORTED_LANGS.has(firstSeg) && !TOOL_REDIRECTS[cleanPath]) {
      return Response.redirect(new URL(`${cleanPath}${url.search}`, url), 301);
    }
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
  // verified-answers hub + known slugs only, guides/<slug> only for
  // slugs in GUIDE_SLUGS.
  const BARE_LANG_REDIRECTS = new Set([
    'question-paper-generator', 'question-maker', 'pricing', 'omr-evaluator',
    'custom-paper', 'sheet-builder', 'contribute', 'my-orders', 'whatsapp', 'store',
    // Phase 1 links fix (15 Dec 2026): footer policy pages 404ed bare.
    'faq', 'accessibility', 'copyright-policy', 'creator',
  ]);
  const BARE_PREFIX_REDIRECTS = new Set(['dictionary', 'english-course', 'smartboard', 'verified-answers', 'news', 'sports', 'games', 'services', 'store', 'convert']);
  const bareSegs = cleanPath.split('/').filter(Boolean);
  if (bareSegs.length > 0 && !SUPPORTED_LANGS.has(bareSegs[0])) {
    const [bareFirst, bareSecond] = bareSegs;
    let bareTarget = null;
    if (bareSegs.length === 1 && BARE_LANG_REDIRECTS.has(bareFirst)) {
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
      } else if (bareFirst === 'verified-answers') {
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
      bareTarget = `/${defaultLang}${cleanPath}`;
    } else if (bareFirst === 'guides' && bareSegs.length === 2 && GUIDE_SLUGS.has(bareSecond)) {
      bareTarget = `/${defaultLang}${cleanPath}`;
    }
    if (bareTarget) {
      return new Response(null, {
        status: 301,
        headers: { Location: new URL(`${bareTarget}${url.search}`, url).toString(), Vary: 'Cookie' },
      });
    }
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
    const shell = await context.env.ASSETS.fetch(new URL('/index.html', url));
    return new Response(await shell.text(), {
      status: 404,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'X-Robots-Tag': 'noindex',
        'Cache-Control': 'no-store',
      },
    });
  }
  // Dictionary word page (15 Dec 2026) — Function-served from
  // dictionary-words.json + dictionary-shell.html (see
  // buildDictionaryWordPage above). Tabs keep their prerendered
  // files below; unknown slugs 404; asset failure falls back to
  // the SPA shell so a word page never 500s.
  const dictMatch = cleanPath.match(/^\/(bn|en)\/dictionary\/([^/]+)$/);
  if (dictMatch && !DICTIONARY_TABS.has(dictMatch[2])) {
    try {
      const { data, shell } = await loadDictionaryAssets(context, url);
      const entry = data[dictMatch[2]];
      if (!entry) {
        const shellRes = await context.env.ASSETS.fetch(new URL('/index.html', url));
        return new Response(await shellRes.text(), {
          status: 404,
          headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'X-Robots-Tag': 'noindex',
            'Cache-Control': 'no-store',
          },
        });
      }
      return new Response(buildDictionaryWordPage(shell, dictMatch[1], dictMatch[2], entry), {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-cache',
          'X-Content-Type-Options': 'nosniff',
          'Referrer-Policy': 'strict-origin-when-cross-origin',
          'Permissions-Policy': 'camera=(self), microphone=(self), display-capture=(self), geolocation=(self), payment=(), usb=(), serial=()',
          'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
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
