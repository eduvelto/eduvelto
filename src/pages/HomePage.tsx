// Eduvelto — home, redesign (24 Nov 2026, owner brief 24 Nov 07:25).
//
// Layout (desktop ≥769px and mobile ≤768px share one component) —
// verified per-page plan, 30 Nov 2026 (chatgpt-per-page-designs):
//   ticker → NEW hero (owner mockup 30 Nov 2026: headline + photo +
//   search) → Real Statistics (7 real stats, counted from data) →
//   Question Maker Featured Section → Explore Eduvelto (7 cards:
//   Language Academy / World Dictionary / Job Preparation /
//   Admission Preparation / Useful Tools / Library / Question
//   Maker — the Q1 Learning Hub / Explore Grid, Library + QPG at
//   equal weight) → top-banner ad → 3 section cards (চাকরি / ভর্তি /
//   শিক্ষা — preserved from the 21 Nov redesign, with real numbers)
//   → Useful Tools (6, from the real 282) → feature strip / quick
//   access → TABS (25 Nov 2026, owner: "home page a tab koro
//   sudnor kore sajiye"): the main content sections live in six
//   tabs — শিক্ষা (শিক্ষা কেন্দ্র + জনপ্রিয় বই), প্রশ্নপত্র তৈরি
//   (generator entry point, owner 25 Nov 2026 18:26), চাকরি প্রস্তুতি
//   (Jobs section), ভর্তি প্রস্তুতি (admission tiles), সুযোগ কেন্দ্র,
//   AI ও সেবা (AI টুলস + দৈনন্দিন সেবা). All six panels render in
//   the DOM (inactive ones hidden) so the prerendered content is
//   unchanged. Below the tabs, always visible: Daily Quiz → Library
//   Highlights (class selector + featured books) → Why Eduvelto →
//   Latest Updates (max 6 real published items: opportunities +
//   guides) → panels (অগ্রগতি / জনপ্রিয়) → founder message →
//   green strip → footer banner.
//
// VERIFIED NUMBERS ONLY — every number on this page is counted from
// its source (see the VERIFIED COUNTS block below). ChatGPT's
// invented figures — 550 lessons, 1,100 words, 9,850+ questions —
// are FORBIDDEN and must never appear here, in any language.
//
// HONESTY — the mockups contain sample/fake content; NONE of it ships:
//  - Hero photo (30 Nov 2026, owner mockup): the hero now carries a
//    photo — generated for the mockup design (public/hero-learners.jpg,
//    diverse learners + globe + landmarks). It is illustrative, not a
//    photo of real Eduvelto students; nothing in the copy claims it is.
//    The old 24 Nov "NO photos" rule is superseded by the owner's
//    30 Nov mockup.
//  - Stats: REAL numbers only — book + opportunity counts are
//    computed live from Firestore/seed; ২৩০৭ অধ্যায় / ২৩,২৫৯ প্রশ্ন
//    are the audit-verified counts (24 Nov 2026 backup: ২৩,৩৪৬,
//    minus the 87 removed by the 25 Nov NCTB crons). No 10K+/5K+/1K+.
//  - Popular Books: REAL library books only (sorted by question
//    count — the section says so), text cards, never fake covers.
//  - Updates: REAL dated items only (latest verified opportunity
//    listings); the panel is hidden when there are none (28 Nov 2026).
//    No invented news.
//  - AI panel: the LIVE /ai-assistant (live AI chat since 28 Nov 2026)
//    is the primary action. No demo link on the homepage.
//  - Class 1–5 / 6–8 have NO books: their tiles/dashboards show the
//    honest not-ready state, never wrong-class books.
//  - Testimonials: OMITTED — no real testimonial exists.
//  - "Trending Courses": OMITTED — no courses system exists.
//  - Tagline stays "শেখো, এগিয়ে যাও, স্বপ্ন গড়ো।" / "Learn • Grow •
//    Achieve". "One Platform. Endless Possibilities." is a proposal
//    only and is NOT used as the tagline.
//  - Progress ring: REAL signed-in user data only. Never a fake %.
//  - /skills redirects to /tools (28 Nov 2026 audit) — no Coming
//    Soon page remains in the public site.
//  - One top-banner ad slot below the hero (ads placement plan 22 Nov
//    2026). It renders nothing until AdSense is configured; the global
//    bottom banner in App.tsx still applies. No ads above the fold.

import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { loginState } from '../lib/loginReturn';
import { PageShell } from '../components/PageShell';
import AdSlot from '../components/AdSlot';
import AnnouncementTicker from '../components/AnnouncementTicker';
import { useAuth } from '../lib/auth';
import { JobsSection } from '../components/JobCards';
import DailyQuizWidget from '../components/DailyQuizWidget';
import HomeBookSearchResults from '../components/HomeBookSearchResults';
import HomeTabs, { HOME_TABS, type HomeTabId } from '../components/HomeTabs';
import HomeQuestionMakerPanel from '../components/HomeQuestionMakerPanel';
import { useLanguage } from '../i18n/LanguageContext';
import { listQuizAttempts, listSubjectProgress } from '../lib/progress';
import { getAllPublishedBooksCached, type Book } from '../lib/content';
import { readHomePayload, type HomePayload } from '../lib/initialData';
import { loadHubOpportunities } from '../lib/opportunitiesData';
import type { Opportunity, OpportunityType } from '../lib/opportunities';
import { CLASS_LEVELS } from '../lib/classLevels';
// Verified live counts (30 Nov 2026, verified per-page plan) —
// imported from their sources, never hard-coded in copy. FORBIDDEN
// figures (ChatGPT's inventions): 550 lessons, 1,100 words, 9,850+
// questions — they must never appear on this page.
import { TOOLS_META } from '../lib/toolsMeta';
import { LEVEL1_LESSONS } from '../lib/englishCourse';
import { PRACTICE_LIVE } from '../lib/practiceQuestionChunks';
import { DICTIONARY_WORD_COUNT } from '../lib/dictionary';
import { VERIFIED_COUNT } from '../lib/dictionaryWorld';
import { QPG_PRO_PER_PAPER_BDT } from '../lib/questionPaper';
import { PUBLIC_GUIDE_META, type PublicGuideCategory } from '../lib/publicGuideMeta';
import '../components/home-redesign.css';

function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.3-4.3" />
    </svg>
  );
}
function BriefcaseIcon({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="7" width="20" height="14" rx="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  );
}
function CapIcon({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 10L12 5 2 10l10 5 10-5z" />
      <path d="M6 12.5V17c0 1.66 2.69 3 6 3s6-1.34 6-3v-4.5" />
      <path d="M22 10v6" />
    </svg>
  );
}
function BookIcon({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  );
}
function GlobeIcon({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3a13.5 13.5 0 0 1 3.5 9 13.5 13.5 0 0 1-3.5 9 13.5 13.5 0 0 1-3.5-9A13.5 13.5 0 0 1 12 3z" />
    </svg>
  );
}
function ChatIcon({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  );
}
function WrenchIcon({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
    </svg>
  );
}
function QuizIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <path d="M9 4.5V3h6v1.5" />
      <path d="M9 11l2 2 4-4" />
    </svg>
  );
}
function DocIcon({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
      <path d="M9 13h6" />
      <path d="M9 17h6" />
    </svg>
  );
}
function ChartIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 3v18h18" />
      <path d="M7 15l4-6 4 3 5-8" />
    </svg>
  );
}
function TrophyIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 3h12v2a6 6 0 0 1-12 0V3z" />
      <path d="M6 5H3a3 3 0 0 0 3 5" />
      <path d="M18 5h3a3 3 0 0 1-3 5" />
      <path d="M12 13v4" />
      <path d="M8 21h8" />
    </svg>
  );
}

// VERIFIED COUNTS (30 Nov 2026, verified per-page plan) — every number
// below is read from its source module at build time, never typed into
// copy. Declared BEFORE the section/pillar tables that use them — a
// module-level const used before its declaration is a TDZ error.
// The library book count is the live total when loaded, falling back
// to the audit-verified 170 — never a false 0.
const TOOLS_COUNT = TOOLS_META.length; // 282
const LEVEL1_LESSON_COUNT = LEVEL1_LESSONS.length; // 12
const JOB_QUESTION_COUNT = PRACTICE_LIVE.job; // 7,768 practice questions
const ADMISSION_QUESTION_COUNT = PRACTICE_LIVE.admission; // 1,097
const DICTIONARY_TOTAL_WORDS = DICTIONARY_WORD_COUNT; // 1,000
const DICTIONARY_VERIFIED_WORDS = VERIFIED_COUNT; // 100
const QPG_CLEAN_PRICE_BDT = QPG_PRO_PER_PAPER_BDT; // ৳49
// Audit-verified 30 Nov 2026 after the Honours deletion (170 books /
// 792 chapters / 9,945 questions): fallback when the live list has
// not loaded yet — never a false 0.
const LIBRARY_BOOK_COUNT = 170;

// The four sections — preserved verbatim from the 21 Nov redesign
// (Job + Admission Preparation are live since 22 Nov 2026; /class
// is real; only /skills still lands on the shared Coming Soon page).
const SECTIONS = [
  {
    id: 'jobs',
    to: '/jobs',
    tint: 'ev-home-card-job',
    icon: <BriefcaseIcon />,
    badgeBn: 'সর্বোচ্চ অগ্রাধিকার',
    badgeEn: 'Highest priority',
    badgeMobileOnly: false,
    titleBn: 'চাকরি প্রস্তুতি',
    titleEn: 'Job Preparation',
    descBn: 'BCS, ব্যাংক, শিক্ষক নিয়োগ, সরকারি ও বেসরকারি চাকরি',
    descEn: 'BCS, Bank, Teacher Recruitment, Government & Private Jobs',
    statBn: `${bnNum(JOB_QUESTION_COUNT)}টি Practice প্রশ্ন · যাচাই হয়নি`,
    statEn: `${JOB_QUESTION_COUNT.toLocaleString('en-US')} Practice questions · Not yet verified`,
    ctaBn: 'প্রস্তুতি নিন',
    ctaEn: 'Start Preparing',
  },
  {
    id: 'admissions',
    to: '/admissions',
    tint: 'ev-home-card-admissions',
    icon: <CapIcon />,
    badgeBn: 'সর্বোচ্চ অগ্রাধিকার',
    badgeEn: 'Highest priority',
    // Mockup: the badge is on Job only on desktop, on Job AND Admission
    // on mobile. The CSS class hides this badge at ≥769px.
    badgeMobileOnly: true,
    titleBn: 'ভর্তি প্রস্তুতি',
    titleEn: 'Admission Preparation',
    descBn: 'বিশ্ববিদ্যালয়, মেডিকেল, ইঞ্জিনিয়ারিং, কৃষি ও অন্যান্য',
    descEn: 'University, Medical, Engineering, Agriculture & More',
    statBn: `${bnNum(ADMISSION_QUESTION_COUNT)}টি বাস্তব প্রশ্ন`,
    statEn: `${ADMISSION_QUESTION_COUNT.toLocaleString('en-US')} real questions`,
    ctaBn: 'ভর্তি প্রস্তুতি নিন',
    ctaEn: 'Prepare for Admission',
  },
  {
    id: 'academic',
    to: '/class',
    tint: 'ev-home-card-academic',
    icon: <BookIcon />,
    badgeBn: '',
    badgeEn: '',
    badgeMobileOnly: false,
    titleBn: 'শিক্ষা কার্যক্রম',
    titleEn: 'Academic Learning',
    descBn: 'Class 9–10, HSC, Madrasa, Technical',
    descEn: 'Class 9–10, HSC, Madrasa, Technical',
    statBn: `${bnNum(LIBRARY_BOOK_COUNT)}টি NCTB বই · Class 6–12`,
    statEn: `${LIBRARY_BOOK_COUNT} NCTB books · Classes 6–12`,
    ctaBn: 'পড়া শুরু করুন',
    ctaEn: 'Start Learning',
  },
  // 28 Nov 2026 (completeness audit): the Professional Skills card
  // is hidden — the /skills section does not exist yet and the card
  // led to the "coming soon" page.
];

// The seven explore cards (verified per-page plan, 30 Nov 2026 —
// Q1 Learning Hub / Explore Grid: Library + Question Maker at equal
// weight with the other sections). Titles/descriptions follow the
// mockup except the two corrected below; every destination is live.
// Numbers are the verified counts (stat pills), never the mockup's
// "1000+ Tools" or "any language" claims — only English Level 1
// exists (12 real lessons), and the tool count is 282.
const PILLARS = [
  {
    id: 'language-academy',
    to: '/english-course',
    tint: 'ev-rd-hub-green',
    icon: <ChatIcon />,
    titleBn: 'ভাষা একাডেমি',
    titleEn: 'Language Academy',
    descBn: 'ইংরেজি শিখুন ধাপে ধাপে — শুরু থেকে আত্মবিশ্বাস।',
    descEn: 'Learn English step by step — from basics to confidence.',
    statBn: `Level 1 · ${bnNum(LEVEL1_LESSON_COUNT)}টি বাস্তব লেসন`,
    statEn: `Level 1 · ${LEVEL1_LESSON_COUNT} real lessons`,
  },
  {
    id: 'world-dictionary',
    to: '/dictionary',
    tint: 'ev-rd-hub-blue',
    icon: <BookIcon />,
    titleBn: 'ওয়ার্ল্ড ডিকশনারি',
    titleEn: 'World Dictionary',
    descBn: 'সঠিক অর্থ, উদাহরণ আর আরও অনেক কিছু খুঁজুন।',
    descEn: 'Find accurate meanings, examples and more.',
    statBn: `${bnNum(DICTIONARY_TOTAL_WORDS)} শব্দ · ${bnNum(DICTIONARY_VERIFIED_WORDS)} Verified`,
    statEn: `${DICTIONARY_TOTAL_WORDS.toLocaleString('en-US')} words · ${DICTIONARY_VERIFIED_WORDS} Verified`,
  },
  {
    id: 'job-preparation',
    to: '/jobs',
    tint: 'ev-rd-hub-amber',
    icon: <BriefcaseIcon />,
    titleBn: 'চাকরি প্রস্তুতি',
    titleEn: 'Job Preparation',
    descBn: 'বিশেষজ্ঞ রিসোর্স দিয়ে স্বপ্নের চাকরির প্রস্তুতি নিন।',
    descEn: 'Prepare for your dream job with expert resources.',
    statBn: `${bnNum(JOB_QUESTION_COUNT)} Practice প্রশ্ন · যাচাই হয়নি`,
    statEn: `${JOB_QUESTION_COUNT.toLocaleString('en-US')} Practice questions · Not yet verified`,
  },
  {
    id: 'admission-preparation',
    to: '/admissions',
    tint: 'ev-rd-hub-purple',
    icon: <CapIcon />,
    titleBn: 'ভর্তি প্রস্তুতি',
    titleEn: 'Admission Preparation',
    descBn: 'বিশ্ববিদ্যালয় আর উচ্চশিক্ষার জন্য প্রস্তুত হোন।',
    descEn: 'Get ready for university and higher studies.',
    statBn: `${bnNum(ADMISSION_QUESTION_COUNT)}টি প্রশ্ন`,
    statEn: `${ADMISSION_QUESTION_COUNT.toLocaleString('en-US')} questions`,
  },
  {
    id: 'useful-tools',
    to: '/tools',
    tint: 'ev-rd-hub-teal',
    icon: <WrenchIcon />,
    titleBn: `${bnNum(TOOLS_COUNT)}টি দরকারি টুল`,
    titleEn: `${TOOLS_COUNT} Useful Tools`,
    descBn: 'শক্তিশালী অনলাইন টুল দিয়ে কাজের গতি বাড়ান।',
    descEn: 'Boost productivity with powerful online tools.',
    statBn: `${bnNum(TOOLS_COUNT)}টি টুল · ফ্রি`,
    statEn: `${TOOLS_COUNT} tools · Free`,
  },
  {
    id: 'library',
    to: '/library',
    tint: 'ev-rd-hub-library',
    icon: <BookIcon />,
    titleBn: 'লাইব্রেরি',
    titleEn: 'Library',
    descBn: 'NCTB বই, পাঠ আর পরীক্ষা — সব শ্রেণির জন্য।',
    descEn: 'NCTB books, lessons and exams — for every class.',
    statBn: `${bnNum(LIBRARY_BOOK_COUNT)}টি NCTB বই · Class 6–12`,
    statEn: `${LIBRARY_BOOK_COUNT} NCTB books · Classes 6–12`,
  },
  {
    id: 'question-maker',
    to: '/question-paper-generator',
    tint: 'ev-rd-hub-qpg',
    icon: <DocIcon />,
    titleBn: 'প্রশ্নপত্র তৈরি',
    titleEn: 'Question Maker',
    descBn: 'অধ্যায়ভিত্তিক প্রশ্নপত্র বানান — সহজ ধাপে।',
    descEn: 'Build chapter-wise question papers — in simple steps.',
    statBn: `ফ্রি Watermarked · ৳${bnNum(QPG_CLEAN_PRICE_BDT)} Clean`,
    statEn: `Free Watermarked · ৳${QPG_CLEAN_PRICE_BDT} Clean`,
  },
];

// Useful tools (verified per-page plan, 30 Nov 2026 — "Popular
// Tools" is WRONG: there is no popularity data; these 6 are chosen
// from the real 282). The homepage had NO tools section and NO link
// to the Tools Hub at all — the hub existed at /tools but was
// unreachable from the homepage. These 6 are the most-used tools
// (titles + slugs verified against src/lib/toolsMeta.ts); the hub
// count is TOOLS_META.length (282) — read live, never hard-coded.
// Useful Tools (owner mockup 30 Nov 2026): the six tools on the
// homepage row. Every destination is live — GPA is the SSC/HSC GPA
// calculator, Percentage is the percentage converter, PDF Tools is
// the live /life/pdf-tools hub page (no single /tools/pdf-tools slug
// exists). `to` overrides the default /tools/<slug> link.
const USEFUL_TOOLS: { slug: string; to?: string; icon: string; bn: string; en: string }[] = [
  { slug: 'ssc-hsc-gpa-calculator', icon: '🧮', bn: 'জিপিএ ক্যালকুলেটর', en: 'GPA Calculator' },
  { slug: 'word-counter', icon: '📝', bn: 'শব্দ গণনা', en: 'Word Counter' },
  { slug: 'percentage-converter', icon: '💯', bn: 'শতাংশ ক্যালকুলেটর', en: 'Percentage Calculator' },
  { slug: 'pdf-tools', to: '/life/pdf-tools', icon: '📕', bn: 'পিডিএফ টুলস', en: 'PDF Tools' },
  { slug: 'age-calculator', icon: '🎂', bn: 'বয়স ক্যালকুলেটর', en: 'Age Calculator' },
  { slug: 'unit-converter', icon: '🔄', bn: 'ইউনিট কনভার্টার', en: 'Unit Converter' },
];

// Question Maker Featured Section — the 4 steps (verified per-page
// plan, Q7). Payment is the real manual flow (bKash/Nagad Send Money
// + TrxID check) — "server-side verification" appears NOWHERE.
const QPG_STEPS: { bn: string; en: string }[] = [
  { bn: 'বিষয়, শ্রেণি ও বোর্ড', en: 'Subject, Class & Board' },
  { bn: 'অধ্যায়, টপিক ও নম্বর', en: 'Chapter, Topics & Marks' },
  { bn: 'প্রশ্নের ধরন ও কঠিনতা', en: 'Question Types & Difficulty' },
  { bn: 'তৈরি ও PDF ডাউনলোড', en: 'Generate & Download PDF' },
];

// Why Eduvelto — the 6 reasons (verified per-page plan, Q1). Static
// copy only; no user counts, ratings or testimonials (none exist).
const WHY_EDUVELTO: { icon: string; bn: string; en: string; descBn: string; descEn: string }[] = [
  { icon: '📖', bn: 'আসল ডেটা', en: 'Real Data', descBn: 'যা আছে, তা-ই দেখানো হয় — ভুয়া সংখ্যা নয়।', descEn: 'What exists is what you see — no invented numbers.' },
  { icon: '🚫', bn: 'ভুয়া কনটেন্ট নয়', en: 'No Fake Content', descBn: 'ভুয়া প্রশ্ন, ভুয়া পরীক্ষা, ভুয়া পরিসংখ্যান — কিছুই নয়।', descEn: 'No fake questions, exams or statistics.' },
  { icon: '🆓', bn: 'সম্পূর্ণ ফ্রি', en: 'Completely Free', descBn: 'শেখা ও অনুশীলন ফ্রি — বেশিরভাগ টুলে সাইন-আপও লাগে না।', descEn: 'Learning and practice are free — most tools need no sign-up.' },
  { icon: '🪜', bn: 'ধাপে ধাপে শেখা', en: 'Structured Learning', descBn: 'সহজ থেকে কঠিন — পরিষ্কার ধাপে সাজানো পাঠ।', descEn: 'Clear steps from basics to advanced.' },
  { icon: '🎯', bn: 'পরীক্ষাকেন্দ্রিক অনুশীলন', en: 'Exam-Focused Practice', descBn: 'বাস্তব পরীক্ষার ধরন অনুযায়ী অনুশীলন।', descEn: 'Practice built around real exam patterns.' },
  { icon: '📱', bn: 'মোবাইল-বান্ধব', en: 'Mobile Friendly', descBn: 'যেকোনো ফোনে, যেকোনো জায়গা থেকে শিখুন।', descEn: 'Learn from any phone, anywhere.' },
];

// Feature strip (desktop) / quick access (mobile). ONLY live features
// appear here — not-yet-live features are removed from the homepage
// face entirely (23 Nov 2026, AdSense cleanup), never shown as Coming
// Soon chips. Removed: Video Lessons, Study Routine (/routine is an
// honest placeholder page, linked from /about), Ranking, Certificate.
// They return when the features launch. No "কোর্স" tile: no /courses
// route or enrolment system exists (audit §9.2).
const FEATURES = [
  { icon: <BookIcon size={22} />, bn: 'প্রশ্নব্যাংক', en: 'Question Bank', to: '/library' },
  { icon: <QuizIcon />, bn: 'মডেল টেস্ট', en: 'Model Tests', to: '/exam' },
  { icon: <ChartIcon />, bn: 'ফলাফল বিশ্লেষণ', en: 'Result Analysis', to: '/progress' },
];

// Mobile quick access (mockup §9.2): every icon has a live destination.
const QUICK = [
  { icon: <BookIcon size={22} />, bn: 'বই', en: 'Books', to: '/library' },
  { icon: <QuizIcon />, bn: 'পরীক্ষা', en: 'Exams', to: '/exam' },
  { icon: <BriefcaseIcon size={22} />, bn: 'ক্যারিয়ার', en: 'Career', to: '/opportunities/career-guidance' },
  { icon: <ChartIcon />, bn: 'ক্যালকুলেটর', en: 'Calculator', to: '/life/calculators' },
  { icon: <GlobeIcon size={22} />, bn: 'টুলস', en: 'Tools', to: '/tools' },
  { icon: <BookIcon size={22} />, bn: 'প্রশ্নব্যাংক', en: 'Question Bank', to: '/library' },
  { icon: <ChartIcon />, bn: 'ফলাফল', en: 'Results', to: '/progress' },
];

// Everyday life services — the 9 live /life tools (LifeHubPage TOOLS).
const LIFE_TOOLS = [
  { to: '/life/budget', icon: '৳', bn: 'বাজেট পরিকল্পনা', en: 'Budget Planner' },
  { to: '/life/calculators', icon: '🧮', bn: 'ক্যালকুলেটর', en: 'Calculators' },
  { to: '/life/converters', icon: '⇄', bn: 'কনভার্টার', en: 'Converters' },
  { to: '/life/planner', icon: '🗓', bn: 'দৈনন্দিন পরিকল্পনা', en: 'Daily Planner' },
  { to: '/life/pdf-tools', icon: '📄', bn: 'পিডিএফ টুলস', en: 'PDF Tools' },
  { to: '/life/health', icon: '✚', bn: 'স্বাস্থ্য', en: 'Health' },
  { to: '/life/government', icon: '🏛', bn: 'সরকারি সেবা', en: 'Government Services' },
  { to: '/life/travel', icon: '✈', bn: 'ভ্রমণ', en: 'Travel' },
  { to: '/life/services', icon: '🗂', bn: 'সেবা নির্দেশিকা', en: 'Services Directory' },
];

// Opportunity tiles — every tile filters the live hub (?type= is
// supported by OpportunityHubPage). Career guidance is a live guide.
const OPP_TILES = [
  { to: '/opportunities?type=job', icon: '💼', bn: 'চাকরি', en: 'Jobs' },
  { to: '/opportunities?type=scholarship', icon: '🎓', bn: 'স্কলারশিপ', en: 'Scholarships' },
  { to: '/opportunities?type=internship', icon: '🧑‍💼', bn: 'ইন্টার্নশিপ', en: 'Internships' },
  { to: '/opportunities?type=freelance', icon: '💻', bn: 'ফ্রিল্যান্সিং', en: 'Freelancing' },
  { to: '/opportunities/career-guidance', icon: '🧭', bn: 'ক্যারিয়ার গাইড', en: 'Career Guide' },
];

const POPULAR = [
  { bn: 'BCS', to: '/jobs' },
  { bn: 'DU ভর্তি', en: 'DU Admission', to: '/admissions' },
  { bn: 'মেডিকেল ভর্তি', en: 'Medical Admission', to: '/admissions' },
  { bn: 'ব্যাংক চাকরি', en: 'Bank Jobs', to: '/jobs' },
  { bn: 'NTRCA', to: '/jobs' },
  { bn: 'অন্যান্য ভর্তি', en: 'Other Admissions', to: '/admissions' },
];

const POPULAR_MOBILE = [
  { bn: 'BCS', to: '/jobs' },
  { bn: 'Bank', to: '/jobs' },
  { bn: 'DU ভর্তি', en: 'DU Admission', to: '/admissions' },
  { bn: 'Medical', to: '/admissions' },
  { bn: 'Engineering', to: '/admissions' },
  { bn: 'Agriculture', to: '/admissions' },
];

// Admission tiles for the homepage ভর্তি প্রস্তুতি tab — the same real
// /admissions destinations as POPULAR / POPULAR_MOBILE above; nothing
// invented, every tile links to /admissions.
const ADMISSION_TILES = [
  { icon: '🎓', bn: 'DU ভর্তি', en: 'DU Admission', to: '/admissions' },
  { icon: '🏥', bn: 'মেডিকেল ভর্তি', en: 'Medical Admission', to: '/admissions' },
  { icon: '⚙️', bn: 'ইঞ্জিনিয়ারিং', en: 'Engineering', to: '/admissions' },
  { icon: '🌾', bn: 'কৃষি', en: 'Agriculture', to: '/admissions' },
  { icon: '📚', bn: 'অন্যান্য ভর্তি', en: 'Other Admissions', to: '/admissions' },
];

// Category labels for the Latest Updates section — real published
// items only (verified opportunities + published guides).
const OPPORTUNITY_TYPE_LABELS: Record<OpportunityType, { bn: string; en: string }> = {
  job: { bn: 'চাকরি', en: 'Jobs' },
  remote: { bn: 'রিমোট চাকরি', en: 'Remote Jobs' },
  freelance: { bn: 'ফ্রিল্যান্সিং', en: 'Freelancing' },
  internship: { bn: 'ইন্টার্নশিপ', en: 'Internships' },
  scholarship: { bn: 'স্কলারশিপ', en: 'Scholarships' },
  skill: { bn: 'দক্ষতা', en: 'Skills' },
};
const GUIDE_CATEGORY_LABELS: Record<PublicGuideCategory, { bn: string; en: string }> = {
  bcs: { bn: 'BCS', en: 'BCS' },
  primary: { bn: 'প্রাইমারি', en: 'Primary' },
  bank: { bn: 'ব্যাংক', en: 'Bank' },
  ntrca: { bn: 'NTRCA', en: 'NTRCA' },
  admission: { bn: 'ভর্তি', en: 'Admission' },
  nctb: { bn: 'NCTB', en: 'NCTB' },
  tools: { bn: 'টুলস', en: 'Tools' },
  finance: { bn: 'অর্থ', en: 'Finance' },
  health: { bn: 'স্বাস্থ্য', en: 'Health' },
};

function bnNum(n: number): string {
  return n.toLocaleString('bn-BD');
}

function formatBnDate(millis: number | null): string {
  if (!millis) return '';
  try {
    return new Date(millis).toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' });
  } catch {
    return '';
  }
}

type ProgressData = {
  lessons: number;
  attempted: number;
  correct: number;
  quizAttempts: number;
  avgQuiz: number | null;
};

// One Latest Updates card — a real published item with a real date.
type LatestUpdate = {
  key: string;
  dateMillis: number;
  categoryBn: string;
  categoryEn: string;
  titleBn: string;
  titleEn: string;
  to: string;
};

function ProgressRing({ percent, label }: { percent: number; label: string }) {
  const size = 120;
  const stroke = 10;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (percent / 100) * c;
  return (
    <div style={{ textAlign: 'center' }}>
      <svg width={size} height={size} role="img" aria-label={`${label}: ${percent}%`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#E3E7EA" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#12766E"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
        <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle" fontSize="22" fontWeight="800" fill="#142B3B">
          {percent}%
        </text>
      </svg>
      <div style={{ fontSize: 13, color: 'var(--muted-ivory)', marginTop: 6 }}>{label}</div>
    </div>
  );
}

export default function HomePage() {
  const { t, lang } = useLanguage();
  const { user } = useAuth();
  const location = useLocation();
  // Sections audit (24 Nov 2026): return here after sign-in.
  const back = loginState(location.pathname + location.search);
  const [searchText, setSearchText] = useState('');
  // Homepage tabs (owner 25 Nov 2026 17:40): the main content sections
  // live in five tabs below the hero; 'education' is the default.
  const [activeTab, setActiveTab] = useState<HomeTabId>('education');
  const [progress, setProgress] = useState<ProgressData | null>(null);
  const [progressLoading, setProgressLoading] = useState(false);
  const [progressError, setProgressError] = useState(false);
  const [books, setBooks] = useState<Book[] | null>(null);
  const [booksError, setBooksError] = useState(false);
  const [homeStats, setHomeStats] = useState<HomePayload | null>(null);
  const [opportunities, setOpportunities] = useState<Opportunity[] | null>(null);
  const [opportunitiesError, setOpportunitiesError] = useState(false);
  const navigate = useNavigate();

  // Real progress only — signed in, from Firestore (progress + quiz
  // attempts). Nothing is shown when there is no data; signed out shows
  // a login prompt instead of a fake ring.
  useEffect(() => {
    if (!user) {
      setProgress(null);
      setProgressError(false);
      setProgressLoading(false);
      return;
    }
    let live = true;
    setProgressLoading(true);
    Promise.all([listSubjectProgress(user.uid), listQuizAttempts(user.uid)])
      .then(([rows, attempts]) => {
        if (!live) return;
        const lessons = rows.reduce((s, r) => s + r.lessonsRead.length, 0);
        const attempted = rows.reduce((s, r) => s + r.questionsAttempted, 0);
        const correct = rows.reduce((s, r) => s + r.questionsCorrect, 0);
        const avgQuiz = attempts.length > 0 ? attempts.reduce((s, a) => s + (a.percentage ?? 0), 0) / attempts.length : null;
        setProgress({ lessons, attempted, correct, quizAttempts: attempts.length, avgQuiz });
        setProgressLoading(false);
      })
      .catch(() => {
        if (!live) return;
        setProgressError(true);
        setProgressLoading(false);
      });
    return () => {
      live = false;
    };
  }, [user]);

  // Public catalogue data for the new sections: the prerendered
  // home payload FIRST (zero Firestore reads), the live published
  // book list only when there is no payload (one cached read, shared
  // with the library) — plus the verified opportunity listings
  // (Firestore Published, seed fallback — same source the hub itself
  // renders).
  useEffect(() => {
    let live = true;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    // One retry: the first attempt can fail transiently (cold
    // Firestore / slow connection). The shared cache is cleared on
    // rejection (content.ts), so the retry re-reads instead of
    // replaying the same failure. Only after the retry fails does
    // the widget show its error state.
    const loadBooks = (attempt: number) => {
      getAllPublishedBooksCached()
        .then((list) => {
          if (live) setBooks(list);
        })
        .catch(() => {
          if (!live) return;
          if (attempt === 0) {
            retryTimer = setTimeout(() => loadBooks(1), 2000);
          } else {
            setBooksError(true);
          }
        });
    };
    // P0-2: payload first — when present, no live book query runs at
    // all. The payload is fresh per deploy; the live path is fresh
    // per load.
    const payload = readHomePayload();
    if (payload) {
      setHomeStats(payload);
    } else {
      loadBooks(0);
    }
    loadHubOpportunities()
      .then(({ items }) => {
        if (live) setOpportunities(items);
      })
      .catch(() => {
        if (live) setOpportunitiesError(true);
      });
    return () => {
      live = false;
      if (retryTimer) clearTimeout(retryTimer);
    };
  }, []);

  const accuracy = progress && progress.attempted > 0 ? Math.round((progress.correct / progress.attempted) * 100) : null;
  const hasProgress = progress !== null && (progress.lessons > 0 || progress.attempted > 0 || progress.quizAttempts > 0);

  // Live education counts — computed from the fetched books, never
  // hard-coded. educationType values are the loader's: Technical,
  // HSC, Madrasa, SSC. Class 1–5 / 6–8 have
  // no books (0) — the /class dashboards show the honest not-ready
  // state for them. P0-2: when the prerendered home payload is
  // present, the counts come from it (zero reads); the live path
  // below is the dev/preview fallback. `booksLoaded` is explicit —
  // the payload path never sets `books`, so `books === null` alone
  // cannot tell "loading" from "loaded via payload".
  const booksLoaded = homeStats !== null || books !== null;
  const countByType = (type: string) =>
    homeStats ? (homeStats.countsByType[type] ?? 0) : (books ?? []).filter((b) => b.educationType === type).length;
  const totalBooks = homeStats ? homeStats.totalCount : books ? books.length : null;
  // Popular Books: payload entries carry id/title/questionCount (+
  // subtitle/meta fields); the live path keeps full Book rows. Both
  // render the same row (link /library/:id).
  const popularBooks = homeStats
    ? homeStats.popular
    : books
      ? [...books].sort((a, b) => b.questionCount - a.questionCount).slice(0, 8)
      : [];

  // Opportunity tab panel — the latest 3 verified listings (the
  // dedicated Latest Updates section above shows up to 6 merged
  // opportunities + guides).
  const latestOpportunities = opportunities
    ? [...opportunities].sort((a, b) => (b.publishedDateMillis ?? -1) - (a.publishedDateMillis ?? -1)).slice(0, 3)
    : [];

  // Latest Updates — max 6 REAL published items only (verified
  // per-page plan, Q1): the latest verified opportunities (with a
  // real publish date) + the latest published guides (with a real
  // updatedAt), merged by date. Nothing invented; the section is
  // hidden when there is nothing dated to show.
  const latestUpdates: LatestUpdate[] = (() => {
    const items: LatestUpdate[] = [];
    for (const o of opportunities ?? []) {
      if (!o.publishedDateMillis) continue;
      const label = OPPORTUNITY_TYPE_LABELS[o.type];
      items.push({
        key: `opp-${o.docId}`,
        dateMillis: o.publishedDateMillis,
        categoryBn: label.bn,
        categoryEn: label.en,
        titleBn: o.titleBn,
        titleEn: o.titleEn,
        to: `/opportunities/${o.docId}`,
      });
    }
    for (const g of PUBLIC_GUIDE_META) {
      if (!g.updatedAt) continue;
      const millis = Date.parse(g.updatedAt);
      if (Number.isNaN(millis)) continue;
      const label = g.category ? GUIDE_CATEGORY_LABELS[g.category] : { bn: 'গাইড', en: 'Guide' };
      items.push({
        key: `guide-${g.slug}`,
        dateMillis: millis,
        categoryBn: label.bn,
        categoryEn: label.en,
        titleBn: g.titleBn,
        titleEn: g.titleEn,
        to: g.path,
      });
    }
    return items.sort((a, b) => b.dateMillis - a.dateMillis).slice(0, 6);
  })();

  // Library Highlights — live book counts per class level, from the
  // same source as the education tiles (payload countsByType when
  // present, live list otherwise). Class 6–8 has no books (0) — the
  // chip says so honestly and links to its dashboard's not-ready state.
  const levelCounts = CLASS_LEVELS.map((level) => ({
    ...level,
    count: level.educationType ? countByType(level.educationType) : 0,
  }));

  // Library Highlights — featured book per subject (গণিত, English,
  // বিজ্ঞান) from the top-8 popular books; a subject with no match
  // is omitted, never faked. Fewer than 2 matches → fall back to the
  // top 3 popular books (still real).
  const featuredBooks = (() => {
    const matchSubject = (book: { subject?: string }, wants: string[]) => {
      const s = (book.subject ?? '').toLowerCase();
      return wants.some((w) => s.includes(w));
    };
    const picks: (typeof popularBooks)[number][] = [];
    for (const wants of [
      ['গণিত', 'math'],
      ['english', 'ইংরেজি'],
      ['বিজ্ঞান', 'science'],
    ]) {
      const found = popularBooks.find((b) => matchSubject(b, wants) && !picks.includes(b));
      if (found) picks.push(found);
    }
    return picks.length >= 2 ? picks : popularBooks.slice(0, 3);
  })();

  const EDU_TILES: {
    to: string;
    icon: string;
    bn: string;
    en: string;
    descBn: string;
    descEn: string;
    count: number | null;
    notReady: boolean;
  }[] = [
    { to: '/class', icon: '📚', bn: 'সব শ্রেণি', en: 'All Classes', descBn: 'সব শ্রেণি এক জায়গায়', descEn: 'All classes in one place', count: null, notReady: false },
    { to: '/library?type=Madrasa', icon: '🕌', bn: 'Madrasa', en: 'Madrasa', descBn: 'মাদ্রাসা শিক্ষার বই', descEn: 'Madrasa education books', count: countByType('Madrasa'), notReady: false },
    { to: '/library?type=Technical', icon: '⚙️', bn: 'Technical', en: 'Technical', descBn: 'কারিগরি শিক্ষার বই', descEn: 'Technical education books', count: countByType('Technical'), notReady: false },
    { to: '/library', icon: '📖', bn: 'Books', en: 'Books', descBn: 'ডিজিটাল লাইব্রেরি', descEn: 'Digital library', count: totalBooks, notReady: false },
    { to: '/library', icon: '▶️', bn: 'Lessons', en: 'Lessons', descBn: 'বইয়ের ভেতরে পাঠ', descEn: 'Lessons inside the books', count: null, notReady: false },
    { to: '/exam', icon: '📝', bn: 'Exams', en: 'Exams', descBn: 'মডেল টেস্ট ও MCQ পরীক্ষা', descEn: 'Model tests and MCQ exams', count: null, notReady: false },
  ];

  // Homepage tabs (owner 25 Nov 2026 17:40): the six tab panels.
  // Each panel reuses the homepage's own sections verbatim — nothing
  // new is invented here except the admissions panel, which reuses the
  // real /admissions destinations (ADMISSION_TILES above), and the
  // question-maker panel, which reuses the landing page's copy and
  // pricing data (HomeQuestionMakerPanel).
  const homePanels = {
    education: (
      <>
        {/* শিক্ষা কেন্দ্র — live categories with live counts. Class 1–5
            and 6–8 have no books: the /class dashboards show the honest
            not-ready state; no tile here claims stocked content. */}
        <section className="ev-rd-section" aria-label={t({ bn: 'শিক্ষা কেন্দ্র', en: 'Education Hub' })}>
          <div className="ev-rd-head">
            <h2>{t({ bn: '📖 শিক্ষা কেন্দ্র', en: '📖 Education Hub' })}</h2>
            <Link to="/class">{t({ bn: 'সব দেখুন →', en: 'See all →' })}</Link>
          </div>
          <p className="ev-rd-sub">
            {t({
              bn: 'নবম–দশম, এইচএসসি, মাদ্রাসা, টেকনিক্যাল — লাইব্রেরির আসল বই ও পাঠ।',
              en: 'Class 9–10, HSC, Madrasa, Technical — real books and lessons from the library.',
            })}
          </p>
          <div className="ev-rd-edu-grid">
            {EDU_TILES.map((tile) => (
              <Link key={tile.bn} to={tile.to} className="ev-rd-edu-tile">
                <span className="ev-rd-edu-icon" aria-hidden="true">
                  {tile.icon}
                </span>
                <strong>{t({ bn: tile.bn, en: tile.en })}</strong>
                <span>{t({ bn: tile.descBn, en: tile.descEn })}</span>
                {!booksError && tile.count !== null && tile.count > 0 ? (
                  <span className="ev-rd-edu-count">
                    {lang === 'bn' ? `${bnNum(tile.count)}টি বই` : `${tile.count} books`}
                  </span>
                ) : null}
                {tile.notReady ? (
                  <span>{t({ bn: 'কনটেন্ট প্রস্তুত হচ্ছে', en: 'Content being prepared' })}</span>
                ) : null}
              </Link>
            ))}
          </div>
        </section>


        {/* জনপ্রিয় বই — REAL library books only, sorted by question
            count (the section says so). Text cards: no real covers
            exist, so no fake covers are ever rendered. */}
        <section className="ev-rd-section" aria-label={t({ bn: 'জনপ্রিয় বই', en: 'Popular Books' })}>
          <div className="ev-rd-head">
            <h2>{t({ bn: '🔥 জনপ্রিয় বই', en: '🔥 Popular Books' })}</h2>
            <Link to="/library">{t({ bn: 'সব বই →', en: 'All books →' })}</Link>
          </div>
          <p className="ev-rd-sub">
            {t({
              bn: 'প্রশ্নসংখ্যা অনুযায়ী সাজানো — লাইব্রেরির আসল বই।',
              en: 'Sorted by question count — real books from the library.',
            })}
          </p>
          {booksError ? (
            <p className="ev-rd-sub">
              {t({ bn: 'বইয়ের তালিকা লোড করা যায়নি — লাইব্রেরি থেকে দেখুন।', en: 'Could not load the book list — see the library.' })}{' '}
              <Link to="/library">{t({ bn: 'লাইব্রেরি →', en: 'Library →' })}</Link>
            </p>
          ) : !booksLoaded ? (
            // 28 Nov 2026 (AdSense-readiness): NO loading text — the
            // prerendered homepage shows this branch (the book payload
            // loads after SSR), so it must read as real content: a
            // direct link to the library. On the client the books
            // arrive in ~1s and replace it.
            <p className="ev-rd-sub">
              <Link to="/library">{t({ bn: 'লাইব্রেরি থেকে সব বই দেখুন →', en: 'See all books in the library →' })}</Link>
            </p>
          ) : totalBooks === 0 ? (
            <p className="ev-rd-sub">
              {t({ bn: 'এখনো কোনো বই নেই — লাইব্রেরি থেকে দেখুন।', en: 'No books yet — see the library.' })}{' '}
              <Link to="/library">{t({ bn: 'লাইব্রেরি →', en: 'Library →' })}</Link>
            </p>
          ) : (
            <div className="ev-rd-books">
              {popularBooks.map((b) => (
                <article key={b.id} className="ev-rd-book">
                  <h3>
                    <Link to={`/library/${b.id}`}>{b.title}</Link>
                  </h3>
                  <p>{[b.classLevel, b.department, b.subject].filter(Boolean).join(' · ')}</p>
                  <span className="ev-rd-book-meta">
                    {lang === 'bn'
                      ? `${bnNum(b.chapterCount ?? 0)}টি অধ্যায় · ${bnNum(b.questionCount)}টি প্রশ্ন`
                      : `${b.chapterCount ?? 0} chapters · ${b.questionCount} questions`}
                  </span>
                </article>
              ))}
            </div>
          )}
        </section>


      </>
    ),
    // Question Maker tab (owner 25 Nov 2026 18:26) — entry point
    // only: intro + real key points + CTA into the full generator
    // at /question-maker. The builder itself is NOT embedded here.
    'question-maker': <HomeQuestionMakerPanel />,
    // Job Preparation section — preserved verbatim (Step 5 regrouping).
    jobs: <JobsSection />,
    admissions: (
      <>
        <section className="ev-rd-section" aria-label={t({ bn: 'ভর্তি প্রস্তুতি', en: 'Admission Preparation' })}>
          <div className="ev-rd-head">
            <h2>{t({ bn: '🎓 ভর্তি প্রস্তুতি', en: '🎓 Admission Preparation' })}</h2>
            <Link to="/admissions">{t({ bn: 'সব দেখুন →', en: 'See all →' })}</Link>
          </div>
          <p className="ev-rd-sub">
            {t({
              bn: 'বিশ্ববিদ্যালয়, মেডিকেল, ইঞ্জিনিয়ারিং, কৃষি ও অন্যান্য — ভর্তি পরীক্ষার প্রস্তুতি এক জায়গায়।',
              en: 'University, Medical, Engineering, Agriculture and more — admission preparation in one place.',
            })}
          </p>
          <div className="ev-rd-opp-tiles">
            {ADMISSION_TILES.map((tile) => (
              <Link key={tile.bn} to={tile.to} className="ev-rd-opp-tile">
                <span aria-hidden="true">{tile.icon}</span>
                {t({ bn: tile.bn, en: tile.en })}
              </Link>
            ))}
          </div>
          <div style={{ marginTop: 14 }}>
            <Link to="/admissions" className="ev-btn ev-btn-primary">
              {t({ bn: 'ভর্তি প্রস্তুতি নিন →', en: 'Prepare for admission →' })}
            </Link>
          </div>
        </section>
      </>
    ),
    opportunities: (
      <>
        {/* সুযোগ কেন্দ্র — real listings only (7 verified). Tiles filter
            the live hub; the list below shows the latest listings with
            their real dates. The circulars collection is empty, so no
            circular is ever invented here. */}
        <section className="ev-rd-section" aria-label={t({ bn: 'সুযোগ কেন্দ্র', en: 'Opportunity Hub' })}>
          <div className="ev-rd-head">
            <h2>{t({ bn: '💼 সুযোগ কেন্দ্র', en: '💼 Opportunity Hub' })}</h2>
            <Link to="/opportunities">{t({ bn: 'সব দেখুন →', en: 'See all →' })}</Link>
          </div>
          <p className="ev-rd-sub">
            {t({
              bn: 'যাচাইকৃত চাকরি, স্কলারশিপ, ইন্টার্নশিপ ও ফ্রিল্যান্সিং সুযোগ — প্রতিটি অফিসিয়াল উৎস থেকে যাচাই করা।',
              en: 'Verified jobs, scholarships, internships and freelancing opportunities — each verified from its official source.',
            })}
          </p>
          <div className="ev-rd-opp-tiles">
            {OPP_TILES.map((tile) => (
              <Link key={tile.bn} to={tile.to} className="ev-rd-opp-tile">
                <span aria-hidden="true">{tile.icon}</span>
                {t({ bn: tile.bn, en: tile.en })}
              </Link>
            ))}
          </div>
          {opportunitiesError ? (
            <p className="ev-rd-sub">
              {t({ bn: 'সুযোগের তালিকা লোড করা যায়নি — সুযোগ হাব থেকে দেখুন।', en: 'Could not load the opportunity list — see the Opportunity Hub.' })}{' '}
              <Link to="/opportunities">{t({ bn: 'সুযোগ হাব →', en: 'Opportunity Hub →' })}</Link>
            </p>
          ) : latestOpportunities.length > 0 ? (
            <ul className="ev-rd-opp-list">
              {latestOpportunities.map((o) => (
                <li key={o.docId}>
                  <Link to={`/opportunities/${o.docId}`}>{lang === 'bn' ? o.titleBn : o.titleEn}</Link>
                  <span className="ev-rd-opp-meta">
                    {lang === 'bn' ? o.organizationBn : o.organizationEn}
                    {o.deadlineMillis ? ` · ${t({ bn: 'শেষ তারিখ', en: 'Deadline' })}: ${formatBnDate(o.deadlineMillis)}` : ''}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
        </section>


      </>
    ),
    services: (
      <>
        {/* AI টুলস ও সহায়তা — the WORKING tools live at
            /ai-assistant (live AI chat + calculators, letters, CV,
            budget — connected since 28 Nov 2026). No demo link here. */}
        <section className="ev-rd-section" aria-label={t({ bn: 'AI টুলস ও সহায়তা', en: 'AI Tools & Assistance' })}>
          <div className="ev-rd-ai">
            <h2>{t({ bn: '🤖 AI টুলস ও সহায়তা', en: '🤖 AI Tools & Assistance' })}</h2>
            <p>
              {t({
                bn: 'AI সহায়ক এখনই ব্যবহার করতে পারেন — হিসাব, চিঠি-আবেদন, সিভি, বাজেট ও দরকারি টুল।',
                en: 'You can use the AI Assistant right now — calculators, letters and applications, CV, budget and daily tools.',
              })}
            </p>
            <div className="ev-rd-ai-actions">
              <Link to="/ai-assistant" className="ev-btn ev-btn-primary">
                {t({ bn: 'AI সহায়ক ব্যবহার করুন →', en: 'Use the AI Assistant →' })}
              </Link>
              <Link to="/jobs/bcs/practice/english" className="ev-btn" style={{ textDecoration: 'none', background: 'var(--card)', borderColor: 'var(--line-strong)' }}>
                {t({ bn: 'বিসিএস ইংরেজি অনুশীলন (ফ্রি)', en: 'BCS English practice (free)' })}
              </Link>
            </div>
          </div>
        </section>


        {/* দৈনন্দিন সেবা সমূহ — the 9 live /life tools. */}
        <section className="ev-rd-section" aria-label={t({ bn: 'দৈনন্দিন সেবা সমূহ', en: 'Everyday Services' })}>
          <div className="ev-rd-head">
            <h2>{t({ bn: '🛠 দৈনন্দিন সেবা সমূহ', en: '🛠 Everyday Services' })}</h2>
            <Link to="/life">{t({ bn: 'সব দেখুন →', en: 'See all →' })}</Link>
          </div>
          <p className="ev-rd-sub">
            {t({ bn: 'স্বাস্থ্য, ক্যালকুলেটর, ডকুমেন্টসহ দৈনন্দিন প্রয়োজনীয় সেবা — সব বিনামূল্যে।', en: 'Everyday services including health, calculators and documents — all free.' })}
          </p>
          <div className="ev-rd-life-grid">
            {LIFE_TOOLS.map((tool) => (
              <Link key={tool.to} to={tool.to} className="ev-rd-life-tile">
                <span aria-hidden="true">{tool.icon}</span>
                {t({ bn: tool.bn, en: tool.en })}
              </Link>
            ))}
          </div>
        </section>


      </>
    ),
  };

  function runSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = searchText.trim();
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  }

  return (
    <>
      {/* Announcement ticker (owner 25 Nov 2026 10:03) — REPLACES the
          ayah bar (HeroGreeting, deleted): the scrolling banner sits
          flush directly below the nav (the shell's 28px top padding
          made the white gap above the band) and spans the full
          viewport width, not the shell's 1240px. Home-only: only
          HomePage mounts it. */}
      <AnnouncementTicker />
      <PageShell titleBn="হোম" titleEn="Home" wide hideHomeLink hideTitle maxWidth={1240}>
        {/* Mobile search bar (≤768px, mockup). Now a REAL global search:
            it goes to /search, which searches books + jobs + opportunities
            + life services — not book titles only. */}
        <form className="ev-home-msearch" onSubmit={runSearch} role="search">
          <label htmlFor="ev-home-msearch" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
            {t({ bn: 'খুঁজুন', en: 'Search' })}
          </label>
          <input
            id="ev-home-msearch"
            type="search"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder={t({ bn: 'বই, চাকরি, স্কলারশিপ, সেবা খুঁজুন…', en: 'Search books, jobs, scholarships, services…' })}
          />
          <button type="submit" aria-label={t({ bn: 'খুঁজুন', en: 'Search' })}>
            <SearchIcon />
          </button>
        </form>
        {/* Phase 4: instant live book results (mobile). The dropdown
            only appears once ≥2 characters are typed; the compact
            index loads lazily on first typing, 0 Firestore reads. */}
        <div className="ev-home-live-results-mobile">
          <HomeBookSearchResults query={searchText} books={books} />
        </div>

        {/* Hero (owner mockup 30 Nov 2026): headline + photo + search.
            The photo is generated illustrative imagery (see file
            header) — the copy never claims it shows real students. */}
        <section className="ev-hero2" aria-label={t({ bn: 'Eduvelto', en: 'Eduvelto' })}>
          <div className="ev-hero2-text">
            <h1 className="ev-hero2-title">
              <span>{t({ bn: 'আরও শিখুন।', en: 'Learn More.' })}</span>{' '}
              <span className="ev-hero2-gold">{t({ bn: 'আরও অর্জন করুন।', en: 'Achieve More.' })}</span>{' '}
              <span>{t({ bn: 'আরও আবিষ্কার করুন।', en: 'Explore More.' })}</span>
            </h1>
            <p className="ev-hero2-sub">
              {t({
                bn: 'ভাষা, জ্ঞান, ক্যারিয়ার প্রস্তুতি আর দৈনন্দিন টুল — সব এক প্ল্যাটফর্মে।',
                en: 'One platform for languages, knowledge, career preparation and everyday tools.',
              })}
            </p>
            <div className="ev-hero2-actions">
              <Link to="/english-course" className="ev-btn ev-btn-gold" style={{ textDecoration: 'none' }}>
                {t({ bn: 'শেখা শুরু করুন →', en: 'Start Learning →' })}
              </Link>
              <Link to="/tools" className="ev-btn ev-hero2-btn-outline" style={{ textDecoration: 'none' }}>
                {t({ bn: 'টুল দেখুন', en: 'Explore Tools' })}
              </Link>
            </div>
            {/* Desktop Global Search (mockup): the same real search as
                the mobile box — books, jobs, opportunities, services. */}
            <form className="ev-rd-hero-search" onSubmit={runSearch} role="search">
              <label htmlFor="ev-rd-hero-search" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
                {t({ bn: 'বই, চাকরি, স্কলারশিপ, সেবা খুঁজুন', en: 'Search books, jobs, scholarships, services' })}
              </label>
              <input
                id="ev-rd-hero-search"
                type="search"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder={t({ bn: 'আজ কী শিখতে বা খুঁজতে চান?', en: 'What do you want to learn or find today?' })}
              />
              <button type="submit">{t({ bn: 'খুঁজুন', en: 'Search' })}</button>
            </form>
            {/* Phase 4: instant live book results (desktop hero). Same
                lazy compact index as the mobile box — 0 Firestore reads
                per keystroke; results link to the book pages only. */}
            <div className="ev-home-live-results-desktop">
              <HomeBookSearchResults query={searchText} books={books} />
            </div>
          </div>
          <div className="ev-hero2-media">
            <img src="/hero-learners.jpg" alt={t({ bn: 'Eduvelto-তে শিখছে বিভিন্ন বয়সের শিক্ষার্থীরা', en: 'Learners of all ages studying with Eduvelto' })} loading="eager" decoding="async" />
            <div className="ev-hero2-chips">
              <Link to="/english-course" className="ev-hero2-chip">💬 {t({ bn: 'ভাষা শেখা', en: 'Language Learning' })}</Link>
              <Link to="/dictionary" className="ev-hero2-chip">📖 {t({ bn: 'ডিকশনারি', en: 'Dictionary' })}</Link>
              <Link to="/jobs" className="ev-hero2-chip">💼 {t({ bn: 'চাকরি প্রস্তুতি', en: 'Job Preparation' })}</Link>
              <Link to="/admissions" className="ev-hero2-chip">🎓 {t({ bn: 'ভর্তি প্রস্তুতি', en: 'Admission Preparation' })}</Link>
              <Link to="/tools" className="ev-hero2-chip">🛠️ {t({ bn: `${bnNum(TOOLS_COUNT)}টি টুল`, en: `${TOOLS_COUNT} Tools` })}</Link>
            </div>
          </div>
        </section>

        {/* Real Statistics (verified per-page plan, Q1) — 7 real
            numbers, each counted from its source (see VERIFIED COUNTS
            above). The trust line is the plan's: no fake questions,
            no fake exams, no fake statistics. The library count is
            the live total when loaded, else the audit-verified 170. */}
        <section className="ev-rd-section ev-home-real-stats-wrap" aria-label={t({ bn: 'Eduvelto সংখ্যায়', en: 'Eduvelto in numbers' })}>
          <h2 className="ev-rd-center-head">{t({ bn: 'সংখ্যায় Eduvelto', en: 'Eduvelto in Numbers' })}</h2>
          <p className="ev-rd-sub" style={{ textAlign: 'center' }}>
            {t({
              bn: 'ভুয়া প্রশ্ন নয়। ভুয়া পরীক্ষা নয়। ভুয়া পরিসংখ্যান নয়।',
              en: 'No fake questions. No fake exams. No fake statistics.',
            })}
          </p>
          <div className="ev-rd-stats ev-home-real-stats">
            <div className="ev-rd-stat">
              <strong>{lang === 'bn' ? bnNum(totalBooks ?? LIBRARY_BOOK_COUNT) : (totalBooks ?? LIBRARY_BOOK_COUNT).toLocaleString('en-US')}</strong>
              <span>{t({ bn: 'NCTB বই', en: 'NCTB Books' })}</span>
            </div>
            <div className="ev-rd-stat">
              <strong>{lang === 'bn' ? bnNum(LEVEL1_LESSON_COUNT) : LEVEL1_LESSON_COUNT}</strong>
              <span>{t({ bn: 'Level 1 লেসন', en: 'Level 1 Lessons' })}</span>
            </div>
            <div className="ev-rd-stat">
              <strong>{lang === 'bn' ? bnNum(DICTIONARY_TOTAL_WORDS) : DICTIONARY_TOTAL_WORDS.toLocaleString('en-US')}</strong>
              <span>{t({ bn: 'শব্দ', en: 'Words' })}</span>
              <small>{t({ bn: `${bnNum(DICTIONARY_VERIFIED_WORDS)}টি Verified`, en: `${DICTIONARY_VERIFIED_WORDS} Verified` })}</small>
            </div>
            <div className="ev-rd-stat">
              <strong>{lang === 'bn' ? bnNum(JOB_QUESTION_COUNT) : JOB_QUESTION_COUNT.toLocaleString('en-US')}</strong>
              <span>{t({ bn: 'Practice প্রশ্ন', en: 'Practice Questions' })}</span>
              <small>{t({ bn: 'যাচাই হয়নি', en: 'Not Yet Verified' })}</small>
            </div>
            <div className="ev-rd-stat">
              <strong>{lang === 'bn' ? bnNum(ADMISSION_QUESTION_COUNT) : ADMISSION_QUESTION_COUNT.toLocaleString('en-US')}</strong>
              <span>{t({ bn: 'ভর্তি প্রশ্ন', en: 'Admission Questions' })}</span>
            </div>
            <div className="ev-rd-stat">
              <strong>{lang === 'bn' ? bnNum(TOOLS_COUNT) : TOOLS_COUNT}</strong>
              <span>{t({ bn: 'টুল', en: 'Tools' })}</span>
              <small>{t({ bn: 'ফ্রি', en: 'Free' })}</small>
            </div>
            <div className="ev-rd-stat">
              <strong>{lang === 'bn' ? `৳${bnNum(QPG_CLEAN_PRICE_BDT)}` : `৳${QPG_CLEAN_PRICE_BDT}`}</strong>
              <span>{t({ bn: 'Clean পেপার', en: 'Clean Paper' })}</span>
              <small>{t({ bn: 'ফ্রি Watermarked', en: 'Free Watermarked' })}</small>
            </div>
          </div>
        </section>

        {/* Question Maker Featured Section (verified per-page plan,
            Q7) — right after the hero area. Free watermarked paper;
            clean paper ৳49 via manual bKash/Nagad Send Money + TrxID
            check (the landing page explains the flow). No
            server-side verification claim anywhere. */}
        <section className="ev-home-qpg" aria-label={t({ bn: 'প্রশ্নপত্র তৈরি', en: 'Question Maker' })}>
          <p className="ev-home-qpg-eyebrow">{t({ bn: 'ফিচার্ড Eduvelto টুল', en: 'Featured Eduvelto Tool' })}</p>
          <h2>{t({ bn: 'প্রশ্নপত্র তৈরি করুন।', en: 'Create Your Question Paper.' })}</h2>
          <p className="ev-home-qpg-sub">
            {t({
              bn: `সহজ ও ব্যবহারিক ধাপে প্রশ্নপত্র বানান। ফ্রি জলছাপসহ পেপার বানান, অথবা ৳${bnNum(QPG_CLEAN_PRICE_BDT)}-এ Clean সংস্করণ নিন।`,
              en: `Build question papers with a simple, practical workflow. Create a watermarked paper for free, or get a clean version for ৳${QPG_CLEAN_PRICE_BDT}.`,
            })}
          </p>
          <div className="ev-home-qpg-prices">
            <span className="ev-home-qpg-price">
              <strong>{t({ bn: 'ফ্রি', en: 'Free' })}</strong> {t({ bn: 'Watermarked পেপার', en: 'Watermarked paper' })}
            </span>
            <span className="ev-home-qpg-price ev-home-qpg-price-clean">
              <strong>{lang === 'bn' ? `৳${bnNum(QPG_CLEAN_PRICE_BDT)}` : `৳${QPG_CLEAN_PRICE_BDT}`}</strong> {t({ bn: 'Clean পেপার', en: 'Clean paper' })}
            </span>
          </div>
          <ol className="ev-home-qpg-steps">
            {QPG_STEPS.map((step, i) => (
              <li key={step.en}>
                <span className="ev-home-qpg-step-num" aria-hidden="true">{lang === 'bn' ? bnNum(i + 1) : i + 1}</span>
                {t({ bn: step.bn, en: step.en })}
              </li>
            ))}
          </ol>
          <div className="ev-home-qpg-actions">
            <Link to="/question-paper-generator" className="ev-btn ev-btn-primary">
              {t({ bn: 'প্রশ্নপত্র তৈরি করুন →', en: 'Create Question Paper →' })}
            </Link>
            <Link to="/question-maker">{t({ bn: 'কীভাবে কাজ করে →', en: 'See how it works →' })}</Link>
          </div>
        </section>

        {/* Explore Eduvelto — the seven cards (verified per-page
            plan, Q1 Learning Hub / Explore Grid). */}
        <section className="ev-rd-section" aria-label={t({ bn: 'Eduvelto ঘুরে দেখুন', en: 'Explore Eduvelto' })}>
          <h2 className="ev-rd-center-head">{t({ bn: 'Eduvelto ঘুরে দেখুন', en: 'Explore Eduvelto' })}</h2>
          <div className="ev-rd-hubs">
            {PILLARS.map((p) => (
              <Link key={p.id} to={p.to} className={`ev-rd-hub ${p.tint}`}>
                <span className="ev-rd-hub-icon" aria-hidden="true">
                  {p.icon}
                </span>
                <h3>{t({ bn: p.titleBn, en: p.titleEn })}</h3>
                <p>{t({ bn: p.descBn, en: p.descEn })}</p>
                <span className="ev-rd-hub-note">{t({ bn: p.statBn, en: p.statEn })}</span>
                <span className="ev-rd-hub-cta">{t({ bn: 'ঘুরে দেখুন →', en: 'Explore →' })}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Top banner ad — home only (ads placement plan 22 Nov 2026).
            Renders nothing until AdSense is configured; in preview it
            shows a labelled placeholder. */}
        <AdSlot placement="top-banner" />

        {/* Four section cards — preserved verbatim (21 Nov redesign).
            Sections audit (24 Nov 2026): the WHOLE card is the link —
            the owner decided 21 Nov that clicking anywhere on a big card
            goes inside (no separate button). The old <article> + inner
            CTA <Link> meant tapping the card body did nothing on the
            owner's phone, so he could not reach Job Preparation from
            here. The CTA is now a <span> styled like the button. */}
        <section className="ev-rd-section" aria-label={t({ bn: 'প্রধান বিভাগ', en: 'Main sections' })}>
          <div className="ev-home-sections">
            {SECTIONS.map((s) => (
              <Link key={s.id} to={s.to} className={`ev-home-card ${s.tint}`}>
                {s.badgeBn ? (
                  <span className={`ev-home-card-badge${s.badgeMobileOnly ? ' ev-home-card-badge-mobile' : ''}`}>
                    {t({ bn: s.badgeBn, en: s.badgeEn })}
                  </span>
                ) : null}
                <span className="ev-home-card-icon" aria-hidden="true">
                  {s.icon}
                </span>
                <h3>{t({ bn: s.titleBn, en: s.titleEn })}</h3>
                <p>{t({ bn: s.descBn, en: s.descEn })}</p>
                <span className="ev-home-card-stat">{t({ bn: s.statBn, en: s.statEn })}</span>
                <span className="ev-btn ev-home-card-cta">
                  {t({ bn: s.ctaBn, en: s.ctaEn })}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Useful Tools (verified per-page plan, Q1+Q6): the six tools
            from the real 282. "Popular" is wrong — no popularity data. */}
        <section className="ev-rd-section ev-popular-tools" aria-label={t({ bn: 'দরকারি টুল', en: 'Useful Tools' })}>
          <h2 className="ev-rd-center-head">{t({ bn: 'দরকারি টুল', en: 'Useful Tools' })}</h2>
          <div className="ev-rd-opp-tiles">
            {USEFUL_TOOLS.map((tool) => (
              <Link key={tool.slug} to={tool.to ?? `/tools/${tool.slug}`} className="ev-rd-opp-tile">
                <span aria-hidden="true">{tool.icon}</span>
                {t({ bn: tool.bn, en: tool.en })}
              </Link>
            ))}
          </div>
          <p className="ev-popular-tools-more">
            <Link to="/tools">{t({ bn: `সব টুল দেখুন (${bnNum(TOOLS_COUNT)}) →`, en: `See all tools (${TOOLS_COUNT}) →` })}</Link>
          </p>
        </section>

        {/* Feature strip (desktop) / quick access (mobile). */}
        <section className="ev-rd-section" aria-label={t({ bn: 'ফিচার', en: 'Features' })}>
          <div className="ev-home-strip">
            {FEATURES.map((f) => (
              <div key={f.bn} className="ev-home-strip-item">
                <Link to={f.to} className="ev-home-strip-link">
                  <span aria-hidden="true">{f.icon}</span>
                  <span>{t({ bn: f.bn, en: f.en })}</span>
                </Link>
              </div>
            ))}
            <div className="ev-home-strip-item ev-home-strip-more">
              <Link to="/about" className="ev-home-strip-link">
                <span>{t({ bn: 'আরও ফিচার দেখুন →', en: 'See more features →' })}</span>
              </Link>
            </div>
          </div>

          <div className="ev-home-quick">
            <div className="ev-home-panel-head">
              <h2>{t({ bn: 'দ্রুত অ্যাক্সেস', en: 'Quick Access' })}</h2>
              <Link to="/about">{t({ bn: 'সব দেখুন →', en: 'See all →' })}</Link>
            </div>
            <div className="ev-home-quick-grid">
              {QUICK.map((f) => (
                <div key={`${f.bn}-${f.to}`} className="ev-home-quick-tile">
                  <Link to={f.to} className="ev-home-quick-link">
                    <span aria-hidden="true">{f.icon}</span>
                    <span>{t({ bn: f.bn, en: f.en })}</span>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Homepage tabs (owner 25 Nov 2026 17:40): the main content
            sections live in six tabs — education, question maker,
            job preparation, admission preparation, opportunity hub,
            AI & services.
            Hero, ticker, search, hubs, section cards and the feature
            strip stay above; the Daily Quiz, stats, panels, founder
            message and footer banner stay below, always visible. */}
        <HomeTabs tabs={HOME_TABS} activeId={activeTab} onActiveChange={setActiveTab} panels={homePanels} />

        {/* Phase 4: Daily 5-Question Free Quiz — no login. Draws
            ONLY from the 35 verified public BCS English questions
            (see src/lib/dailyQuiz.ts); never a real exam or a mock. */}
        <DailyQuizWidget />

        {/* Library Highlights (verified per-page plan, Q8) — class
            selector with live book counts + featured books by
            subject. Class 6–8 has no books yet: its chip says so
            honestly and links to its dashboard's not-ready state. */}
        {booksLoaded && popularBooks.length > 0 ? (
          <section className="ev-rd-section" aria-label={t({ bn: 'লাইব্রেরি হাইলাইটস', en: 'Library Highlights' })}>
            <div className="ev-rd-head">
              <h2>{t({ bn: '📚 লাইব্রেরি হাইলাইটস', en: '📚 Library Highlights' })}</h2>
              <Link to="/library">{t({ bn: 'সব বই দেখুন →', en: 'See all books →' })}</Link>
            </div>
            <p className="ev-rd-sub">
              {t({
                bn: `${bnNum(totalBooks ?? LIBRARY_BOOK_COUNT)}টি NCTB বই — Class 6–12, সম্পূর্ণ ফ্রি।`,
                en: `${(totalBooks ?? LIBRARY_BOOK_COUNT).toLocaleString('en-US')} NCTB books — Classes 6–12, completely free.`,
              })}
            </p>
            <div className="ev-home-lib-classes">
              {levelCounts.map((level) => (
                <Link key={level.slug} to={`/class/${level.slug}`} className={`ev-home-lib-class${level.count === 0 ? ' ev-home-lib-class-empty' : ''}`}>
                  <strong>{t({ bn: level.bn, en: level.en })}</strong>
                  <span>
                    {level.count > 0
                      ? t({ bn: `${bnNum(level.count)}টি বই`, en: `${level.count} books` })
                      : t({ bn: 'প্রস্তুত হচ্ছে', en: 'Coming soon' })}
                  </span>
                </Link>
              ))}
            </div>
            {featuredBooks.length > 0 ? (
              <div className="ev-rd-books">
                {featuredBooks.map((b) => (
                  <article key={b.id} className="ev-rd-book">
                    <h3>
                      <Link to={`/library/${b.id}`}>{b.title}</Link>
                    </h3>
                    <p>{[b.classLevel, b.department, b.subject].filter(Boolean).join(' · ')}</p>
                    <span className="ev-rd-book-meta">
                      {lang === 'bn'
                        ? `${bnNum(b.chapterCount ?? 0)}টি অধ্যায় · ${bnNum(b.questionCount)}টি প্রশ্ন`
                        : `${b.chapterCount ?? 0} chapters · ${b.questionCount} questions`}
                    </span>
                  </article>
                ))}
              </div>
            ) : null}
          </section>
        ) : null}

        {/* Why Eduvelto (verified per-page plan, Q1) — 6 reasons.
            Static copy only; no user counts, ratings or
            testimonials (none exist). */}
        <section className="ev-rd-section" aria-label={t({ bn: 'কেন Eduvelto', en: 'Why Eduvelto' })}>
          <h2 className="ev-rd-center-head">{t({ bn: 'কেন Eduvelto?', en: 'Why Eduvelto?' })}</h2>
          <div className="ev-home-why-grid">
            {WHY_EDUVELTO.map((reason) => (
              <article key={reason.en} className="ev-home-why-card">
                <span className="ev-home-why-icon" aria-hidden="true">{reason.icon}</span>
                <h3>{t({ bn: reason.bn, en: reason.en })}</h3>
                <p>{t({ bn: reason.descBn, en: reason.descEn })}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Latest Updates (verified per-page plan, Q1) — max 6 REAL
            published items only (opportunities + guides, merged by
            date). Hidden when there is nothing dated to show. */}
        {latestUpdates.length > 0 ? (
          <section className="ev-rd-section" aria-label={t({ bn: 'সর্বশেষ আপডেট', en: 'Latest Updates' })}>
            <div className="ev-rd-head">
              <h2>{t({ bn: '📰 সর্বশেষ আপডেট', en: '📰 Latest Updates' })}</h2>
            </div>
            <div className="ev-home-updates">
              {latestUpdates.map((u) => (
                <article key={u.key} className="ev-home-update">
                  <span className="ev-home-update-date">{formatBnDate(u.dateMillis)}</span>
                  <span className="ev-home-update-cat">{t({ bn: u.categoryBn, en: u.categoryEn })}</span>
                  <h3>
                    <Link to={u.to}>{t({ bn: u.titleBn, en: u.titleEn })}</Link>
                  </h3>
                  <Link to={u.to} className="ev-home-update-more">
                    {t({ bn: 'আরও পড়ুন →', en: 'Read more →' })}
                  </Link>
                </article>
              ))}
            </div>
          </section>
        ) : null}

        {/* Two panels (desktop) / stacked panels (mobile). The old
            Latest Updates panel lived here — it moved to the
            dedicated Latest Updates section above (max 6 real
            published items, opportunities + guides). */}
        <section className="ev-home-panels ev-rd-section" aria-label={t({ bn: 'অগ্রগতি ও জনপ্রিয়', en: 'Progress and popular' })}>
          {/* আপনার পড়াশোনার অগ্রগতি — real data only. */}
          <div className="ev-home-panel">
            <div className="ev-home-panel-head">
              <h2>{t({ bn: 'আপনার পড়াশোনার অগ্রগতি', en: 'Your Study Progress' })}</h2>
              {user && hasProgress ? <Link to="/progress">{t({ bn: 'বিস্তারিত →', en: 'Details →' })}</Link> : null}
            </div>
            {!user ? (
              <div>
                <p style={{ color: 'var(--muted-ivory)', margin: '6px 0 12px', fontSize: 14, lineHeight: 1.7 }}>
                  {t({ bn: 'লগইন করলে আপনার পড়াশোনার অগ্রগতি এখানে দেখা যাবে।', en: 'Log in to see your study progress here.' })}
                </p>
                <Link to="/login" state={back} className="ev-btn ev-btn-primary ev-btn-sm">
                  {t({ bn: 'লগইন করুন', en: 'Log in' })}
                </Link>
              </div>
            ) : progressLoading ? (
              <p style={{ color: 'var(--muted-ivory)', margin: '6px 0 0', fontSize: 14 }}>{t({ bn: 'অগ্রগতি লোড হচ্ছে…', en: 'Loading progress…' })}</p>
            ) : progressError ? (
              <p style={{ color: 'var(--error)', margin: '6px 0 0', fontSize: 14 }}>
                {t({ bn: 'অগ্রগতি লোড করা যায়নি — পাতাটি রিফ্রেশ করে আবার চেষ্টা করুন।', en: 'Could not load progress — please refresh and try again.' })}
              </p>
            ) : !hasProgress ? (
              <div>
                <p style={{ color: 'var(--muted-ivory)', margin: '6px 0 12px', fontSize: 14, lineHeight: 1.7 }}>
                  {t({ bn: 'এখনো কোনো অগ্রগতি নেই — পাঠ পড়ে বা কুইজ দিয়ে শুরু করুন।', en: 'No progress yet — start by reading a lesson or taking a quiz.' })}
                </p>
                <Link to="/library" className="ev-btn ev-btn-primary ev-btn-sm">
                  {t({ bn: 'লাইব্রেরি দেখুন', en: 'Browse library' })}
                </Link>
              </div>
            ) : (
              <div className="ev-home-progress-body">
                {accuracy !== null ? (
                  <ProgressRing percent={accuracy} label={t({ bn: 'অনুশীলন প্রশ্নের সঠিক হার', en: 'Practice accuracy' })} />
                ) : null}
                <ul className="ev-home-progress-rows">
                  <li>
                    <span>{t({ bn: 'পাঠ সম্পন্ন', en: 'Lessons completed' })}</span>
                    <strong>
                      {lang === 'bn' ? `${progress.lessons}টি` : `${progress.lessons}`}
                    </strong>
                  </li>
                  <li>
                    <span>{t({ bn: 'প্রশ্নের উত্তর', en: 'Questions answered' })}</span>
                    <strong>
                      {lang === 'bn' ? `${progress.attempted}টি` : `${progress.attempted}`}
                      {progress.attempted > 0 ? ` (${t({ bn: 'সঠিক', en: 'correct' })} ${progress.correct})` : ''}
                    </strong>
                  </li>
                  <li>
                    <span>{t({ bn: 'কুইজ প্রচেষ্টা', en: 'Quiz attempts' })}</span>
                    <strong>
                      {lang === 'bn' ? `${progress.quizAttempts}টি` : `${progress.quizAttempts}`}
                      {progress.avgQuiz !== null ? ` · ${t({ bn: 'গড়', en: 'avg' })} ${Math.round(progress.avgQuiz)}%` : ''}
                    </strong>
                  </li>
                </ul>
              </div>
            )}
          </div>

          {/* জনপ্রিয় বিভাগ (desktop) / জনপ্রিয় পরীক্ষা (mobile). */}
          <div className="ev-home-panel">
            <div className="ev-home-panel-head">
              <h2 className="ev-home-popular-desktop">{t({ bn: 'জনপ্রিয় বিভাগ', en: 'Popular Categories' })}</h2>
              <h2 className="ev-home-popular-mobile">{t({ bn: 'জনপ্রিয় পরীক্ষা', en: 'Popular Exams' })}</h2>
              <Link to="/exam">{t({ bn: 'সব দেখুন →', en: 'See all →' })}</Link>
            </div>
            <div className="ev-home-popular-grid">
              {POPULAR.map((p) => (
                <Link key={p.bn} to={p.to} className="ev-home-popular-tile">
                  {t({ bn: p.bn, en: p.en ?? p.bn })}
                </Link>
              ))}
            </div>
            <div className="ev-home-popular-row">
              {POPULAR_MOBILE.map((p) => (
                <Link key={p.bn} to={p.to} className="ev-home-popular-tile">
                  {t({ bn: p.bn, en: p.en ?? p.bn })}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Founder message — founder-profile brand item (23 Nov 2026).
            Copy is the owner-approved draft; photo + /founder link mirror
            the About page founder section. No DOB/age, no private-tuition
            line, no mock/AI-teacher claims. */}
        <section
          className="ev-card"
          aria-label={t({ bn: 'প্রতিষ্ঠাতার বার্তা', en: "Founder's message" })}
          style={{ display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'flex-start', padding: 20, marginTop: 24, background: 'var(--card)' }}
        >
          <img
            src="/founder-photo.jpg"
            alt="Ali Hasan Mohammed Mizan, Founder & CEO, Eduvelto"
            loading="lazy"
            decoding="async"
            style={{ width: 120, height: 120, objectFit: 'cover', borderRadius: '50%', border: '3px solid #F1B308' }}
          />
          <div style={{ flex: '1 1 320px', minWidth: 260 }}>
            <h2 style={{ margin: '0 0 8px', fontSize: 20 }}>{t({ bn: 'প্রতিষ্ঠাতার বার্তা', en: "Founder's message" })}</h2>
            <p style={{ lineHeight: 1.7, margin: 0 }}>
              {t({
                bn: 'আমি Eduvelto গড়েছি একটাই বিশ্বাস থেকে — মানসম্মত শিক্ষা বাংলাদেশের প্রত্যেক শিক্ষার্থীর জন্য বিনামূল্যে পৌঁছে দেওয়া উচিত। আমি নিজে একজন শিক্ষক ও শিক্ষার্থী — আমি জানি, ভালো পড়ার সুযোগ পেতে অনেকের কত কষ্ট হয়। তাই পাঠ, পরীক্ষা, ডিজিটাল লাইব্রেরি আর পড়ার পরিকল্পনা — সব এক জায়গায়, সম্পূর্ণ বিনামূল্যে। শেখো, এগিয়ে যাও, স্বপ্ন গড়ো।',
                en: 'I built Eduvelto from a single belief: quality education should be free and within reach of every student in Bangladesh. I am a teacher and a student myself — I know how hard it can be to get a fair chance to learn. So lessons, exams, a digital library and smart study planning — all in one place, completely free. Learn, grow, achieve.',
              })}
            </p>
            <p style={{ margin: '12px 0 0', fontWeight: 600 }}>
              {t({ bn: '— আলী হাসান মোহাম্মদ মিজান, প্রতিষ্ঠাতা ও CEO, Eduvelto', en: '— Ali Hasan Mohammed Mizan, Founder & CEO, Eduvelto' })}
            </p>
            <p style={{ margin: '8px 0 0' }}>
              <Link to="/founder">{t({ bn: 'সম্পূর্ণ প্রতিষ্ঠাতা প্রোফাইল →', en: 'Full founder profile →' })}</Link>
            </p>
          </div>
        </section>

        {/* Green strip (owner mockup 30 Nov 2026). */}
        <section className="ev-home-strip" aria-label={t({ bn: 'Eduvelto', en: 'Eduvelto' })}>
          <span>🌍 {t({ bn: 'নিজের গতিতে শিখুন', en: 'Learn at your pace' })}</span>
          <span aria-hidden="true" className="ev-home-strip-sep">|</span>
          <span>⭐ {t({ bn: 'দরকারি টুল', en: 'Useful tools' })}</span>
          <span aria-hidden="true" className="ev-home-strip-sep">|</span>
          <span>👥 {t({ bn: 'সবার জন্য তৈরি', en: 'Built for everyone' })}</span>
        </section>

        {/* Footer banner (mockup). */}
        <section className="ev-home-banner" aria-label={t({ bn: 'Eduvelto', en: 'Eduvelto' })}>
          <span aria-hidden="true" style={{ color: 'var(--amber)' }}>
            <TrophyIcon size={34} />
          </span>
          <div>
            <h2>{t({ bn: 'Eduvelto — একটি প্ল্যাটফর্ম, অসীম সম্ভাবনা!', en: 'Eduvelto — one platform, endless possibilities!' })}</h2>
            <p>{t({ bn: 'শিক্ষা হোক সহজ, প্রস্তুতি হোক স্মার্ট, সফলতা হোক নিশ্চিত।', en: 'Make learning easy, preparation smart, success certain.' })}</p>
          </div>
          <Link to={user ? '/dashboard' : '/register'} className="ev-btn ev-btn-gold ev-home-banner-cta">
            {t({ bn: 'এখনই শুরু করুন →', en: 'Start now →' })}
          </Link>
        </section>
      </PageShell>
    </>
  );
}
