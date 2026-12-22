// Eduvelto — home, redesign (24 Nov 2026, owner brief 24 Nov 07:25).
//
// Layout (desktop ≥769px and mobile ≤768px share one component) —
// owner mockups 2 + 3 (30 Nov 2026, 21:36–21:37) + mockup 4 banner
// (21:46) + ticker below the hero (21:43):
//   NEW hero (full-bleed photo: globe + campus + student + glowing
//   book; headline + search + popular pills) → scroll banner
//   (AnnouncementTicker, mockup 4: dark-green Spotlight strip) →
//   Explore Eduvelto (7 REAL pillar cards, mockup-3 pastel row:
//   Language Academy / World Dictionary / Job Preparation /
//   Admission Preparation / Useful Tools / Library / Question
//   → 3-card row (Popular Tools / Latest Updates / promo)
//   → বিশেষ কোর্সসমূহ (English Level 1 real; L2–L5 coming soon)
//   → Question Maker Featured Section → top-banner ad → 3 section
//   cards (চাকরি / ভর্তি / শিক্ষা — preserved from the 21 Nov
//   redesign) → Useful Tools → feature strip / quick access → TABS (25 Nov 2026,
//   owner: "home page a tab koro sudnor kore sajiye"): the main
//   content sections live in six tabs — শিক্ষা (শিক্ষা কেন্দ্র +
//   জনপ্রিয় বই), প্রশ্নপত্র তৈরি (generator entry point, owner
//   25 Nov 2026 18:26), চাকরি প্রস্তুতি (Jobs section), ভর্তি
//   প্রস্তুতি (admission tiles), সুযোগ কেন্দ্র, AI ও সেবা (AI টুলস
//   + দৈনন্দিন সেবা). All six panels render in the DOM (inactive
//   ones hidden) so the prerendered content is unchanged. Below
//   the tabs, always visible: Daily Quiz → Library Highlights
//   (class selector + featured books) → Why Eduvelto → panels
//   (অগ্রগতি / জনপ্রিয়) → founder message → green strip → footer
//   banner. (The old standalone Latest Updates section moved into
//   the 3-card row — same real data, max 3 shown there.)
//
// NO-NUMBERS RULE (owner 1 Dec 2026, binding) — no displayed
// catalogue/statistic counts anywhere on this page: no tool, word,
// question, book or lesson totals. ChatGPT's invented figures —
// 550 lessons, 1,100 words, 9,850+ questions — are FORBIDDEN and
// must never appear here, in any language.
//
// HONESTY — the mockups contain sample/fake content; NONE of it ships:
//  - CONTENT RULE (owner mockups 2 + 3, 30 Nov 2026): the mockups'
//    labels are NOT all real — every card, course, update and link
//    on this page is one of his REAL sections (Language Academy,
//    World Dictionary, Job, Admission, Tools, Library, Question
//    Maker). The mockup's invented labels (Education Hub / Health /
//    Video / Social / Opportunity Hub / AI Life Assistant /
//    Everyday Life Services, invented update lines, invented
//    courses) NEVER ship.
//  - Hero photo (30 Nov 2026, owner mockups 2 + 3): the hero now
//    carries a full-bleed photo — generated for the mockup design
//    (public/hero-campus.jpg: globe + campus + student with a green
//    book + glowing open book). It is illustrative, not a photo of
//    real Eduvelto students; nothing in the copy claims it is. The
//    promo card reuses the graduation-cap photo
//    (public/hero-graduation.jpg). The old 24 Nov "NO photos" rule
//    is superseded by the owner's 30 Nov mockups.
//  - Stats section DELETED (owner 30 Nov 2026 21:08: "ata lagbe na
//    ata delate daw") — the "সংখ্যায় Eduvelto" strip is gone from
//    this page. No displayed counts remain on this page at all
//    (owner no-numbers rule, 1 Dec 2026).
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
//  - Headline (owner 30 Nov 2026): "Learn Without Limits, Grow
//    Beyond Horizons." — hero headline, footer tagline and homepage
//    meta description. The old "শেখো, এগিয়ে যাও, স্বপ্ন গড়ো।" /
//    "Learn • Grow • Achieve" tagline is retired.
//  - Progress ring: REAL signed-in user data only. Never a fake %.
//  - /skills redirects to /tools (28 Nov 2026 audit) — no Coming
//    Soon page remains in the public site.
//  - One top-banner ad slot below the hero (ads placement plan 22 Nov
//    2026). It renders nothing until AdSense is configured; the global
//    bottom banner in App.tsx still applies. No ads above the fold.

import { lazy, Suspense, useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Link } from '../components/LangLink';
import { loginState } from '../lib/loginReturn';
import { PageShell } from '../components/PageShell';
// AdSlot is lazy: ad code must not block first paint (PageSpeed, 16 Dec 2026).
const AdSlot = lazy(() => import('../components/AdSlot'));
// Audit fix (5 Dec 2026, slow pages): the ticker pulls TOOLS_META
// (~489 tool entries) into the main bundle, but it renders only here
// and below the hero — lazy-load it so the first paint does not wait
// for the tools metadata.
const AnnouncementTicker = lazy(() => import('../components/AnnouncementTicker'));
import { useAuth } from '../lib/auth';
// NOTE (speed phase 2, 17 Dec 2026): these three widgets were briefly
// React.lazy, but lazy components render their Suspense fallback in
// renderToString even when ssrReady preloads the module — the
// prerendered homepage lost the quiz/jobs/question-maker HTML
// (কুইজ ×5 → 0). The chunks are tiny (3–9 KB), so static imports win:
// full static HTML, negligible entry cost. HomeTabs still mounts
// inactive panels only on first activation in the browser.
import { JobsSection } from '../components/JobCards';
import DailyQuizWidget from '../components/DailyQuizWidget';
import HomeQuestionMakerPanel from '../components/HomeQuestionMakerPanel';
import HomeTabs, { HOME_TABS, type HomeTabId } from '../components/HomeTabs';
import CurrentAffairsSection from '../components/CurrentAffairsSection';
import { useLanguage } from '../i18n/LanguageContext';
// Speed (15 Dec 2026): progress/content/opportunitiesData are only
// used inside effects below, so they dynamic-import there — the
// opportunity seed alone is 70 KB source that every homepage visitor
// used to download in the entry chunk before first paint.
import type { Book } from '../lib/content';
import { readHomePayload, type HomePayload } from '../lib/initialData';
import type { Opportunity, OpportunityType } from '../lib/opportunities';
import { CLASS_LEVELS } from '../lib/classLevels';
// Verified live counts (30 Nov 2026, verified per-page plan) —
// imported from their sources, never hard-coded in copy. FORBIDDEN
// figures (ChatGPT's inventions): 550 lessons, 1,100 words, 9,850+
// questions — they must never appear on this page.
import { QPG_PRO_PER_PAPER_BDT } from '../lib/qpgPricing';
// Perf (12 Dec 2026): slim homepage rows only — full news/guide
// data (168 KB + 137 KB) stays in lazy routes, out of entry bundle.
import { HOME_GAMES, HOME_GUIDES, HOME_JOB_GROUPS, HOME_NEWS, HOME_STORE } from '../lib/homeSlim';
import type { PublicGuideCategory } from '../lib/publicGuideMeta';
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
function BuildingIcon({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 21h18" />
      <path d="M5 21V7l7-4 7 4v14" />
      <path d="M9 9h1.5M13.5 9H15M9 13h1.5M13.5 13H15M9 17h1.5M13.5 17H15" />
    </svg>
  );
}
function ChipIcon({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="6" y="6" width="12" height="12" rx="2" />
      <rect x="10" y="10" width="4" height="4" />
      <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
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
function TargetIcon({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}
function CheckIcon({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 22s8-3.6 8-10V5l-8-3-8 3v7c0 6.4 8 10 8 10z" />
      <path d="M9 11.5l2 2 4-4.5" />
    </svg>
  );
}

// QPG clean-paper price (functional price, KEEP per no-numbers rule).
const QPG_CLEAN_PRICE_BDT = QPG_PRO_PER_PAPER_BDT; // ৳49
// NOTE (Day-2 no-numbers, 1 Dec 2026): the old VERIFIED COUNTS block
// (tool / lesson / question / word / book totals) was removed with
// the rendered stat strings — counts are no longer displayed here.

// The section cards — Job + Admission Preparation (live since
// 22 Nov 2026). The class card was removed 22 Dec 2026 (owner
// order: class pages unrouted, /class 301s to admissions); the
// library question bank stays reachable via the Explore row and
// the education tab tiles below.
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
    statBn: ``,
    statEn: ``,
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
    statBn: ``,
    statEn: ``,
    ctaBn: 'ভর্তি প্রস্তুতি নিন',
    ctaEn: 'Prepare for Admission',
  },
  // 28 Nov 2026 (completeness audit): the Professional Skills card
  // is hidden — the /skills section does not exist yet and the card
  // led to the "coming soon" page.
];

// The eight explore cards (verified per-page plan, 30 Nov 2026 +
// Verified Answers, Day 4, 1 Dec 2026 —
// Q1 Learning Hub / Explore Grid: Library + Question Maker at equal
// weight with the other sections). Titles/descriptions follow the
// mockup except the two corrected below; every destination is live.
// No displayed counts (owner no-numbers rule, 1 Dec 2026) — the
// stat pills carry words only, never the mockup's "1000+ Tools"
// or "any language" claims. Only English Level 1 exists.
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
    statBn: `Level 1 · বাস্তব লেসন`,
    statEn: `Level 1 · real lessons`,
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
    statBn: ``,
    statEn: ``,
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
    statBn: ``,
    statEn: ``,
  },
  {
    id: 'admission-preparation',
    to: '/admissions',
    tint: 'ev-rd-hub-green',
    // Mockup 3 (30 Nov 2026): the pillar row rotates pale green /
    // pale blue / pale yellow across all eight cards — green, blue,
    // amber, green, blue, amber, green, blue (Verified Answers, Day 4,
    // 1 Dec 2026, continues the rotation). The old per-section tints
    // (purple, teal, library, qpg) are retired with the brand-tint
    // rule; the pastel tints are the mockup's own design.
    icon: <CapIcon />,
    titleBn: 'ভর্তি প্রস্তুতি',
    titleEn: 'Admission Preparation',
    descBn: 'বিশ্ববিদ্যালয় আর উচ্চশিক্ষার জন্য প্রস্তুত হোন।',
    descEn: 'Get ready for university and higher studies.',
    statBn: ``,
    statEn: ``,
  },
  {
    id: 'useful-tools',
    to: '/tools',
    tint: 'ev-rd-hub-blue',
    icon: <WrenchIcon />,
    titleBn: `দরকারি টুল`,
    titleEn: `Useful Tools`,
    descBn: 'শক্তিশালী অনলাইন টুল দিয়ে কাজের গতি বাড়ান।',
    descEn: 'Boost productivity with powerful online tools.',
    statBn: `টুল · ফ্রি`,
    statEn: `tools · Free`,
  },
  {
    id: 'library',
    to: '/library',
    tint: 'ev-rd-hub-amber',
    icon: <BookIcon />,
    titleBn: 'লাইব্রেরি',
    titleEn: 'Library',
    descBn: 'প্রশ্নব্যাংক, পাঠ আর পরীক্ষা — Class 8, 9–10, HSC, মাদ্রাসা ও কারিগরি।',
    descEn: 'Question banks, lessons and exams — Class 8, 9–10, HSC, Madrasa and Technical.',
    statBn: `লাইব্রেরির বই · Class 8, 9–10, HSC`,
    statEn: `Library books · Class 8, 9–10, HSC`,
  },
  {
    id: 'question-maker',
    to: '/question-paper-generator',
    tint: 'ev-rd-hub-green',
    icon: <DocIcon />,
    titleBn: 'প্রশ্নপত্র তৈরি',
    titleEn: 'Question Maker',
    descBn: 'অধ্যায়ভিত্তিক প্রশ্নপত্র বানান — সহজ ধাপে।',
    descEn: 'Build chapter-wise question papers — in simple steps.',
    statBn: `ফ্রি Watermarked · ৳${bnNum(QPG_CLEAN_PRICE_BDT)} Clean`,
    statEn: `Free Watermarked · ৳${QPG_CLEAN_PRICE_BDT} Clean`,
  },
  {
    id: 'answers',
    to: '/answers',
    tint: 'ev-rd-hub-blue',
    icon: <CheckIcon />,
    titleBn: 'প্রশ্নোত্তর',
    titleEn: 'Question Answers',
    descBn: 'কঠিন প্রশ্নের উত্তর — উৎসের লিংকসহ।',
    descEn: 'Answers to hard questions — with source links.',
    statBn: `প্রতিটি উত্তরে উৎসের লিংক`,
    statEn: `Source link with every answer`,
  },
];

// Global pillars (owner brief, 17 Dec 2026): the brand tagline
// "Learn Without Limits, Grow Beyond Horizons" stands on three
// pillars — Utility Tools, Study & Focus Hub, Brain Games. This
// compact trio sits below the Explore row and points at the live
// destinations (/tools hub, the Focus Workspace tool, /games hub).
// It frames the same real sections for a global audience; it does
// not duplicate the Explore cards' copy. No displayed counts
// (owner no-numbers rule, 1 Dec 2026) and no browser/no-upload
// privacy claim (owner ban, 16 Dec 2026).
const GLOBAL_PILLARS = [
  {
    id: 'utility-tools',
    to: '/tools',
    icon: <WrenchIcon />,
    titleBn: 'ইউটিলিটি টুলস',
    titleEn: 'Utility Tools',
    descBn: 'কাজ ও পড়াশোনার জন্য ক্যালকুলেটর, কনভার্টার আর PDF টুল।',
    descEn: 'Calculators, converters and PDF tools for work and study.',
    ctaBn: 'টুল খুলুন →',
    ctaEn: 'Open tools →',
  },
  {
    id: 'study-focus-hub',
    to: '/tools/focus-workspace',
    icon: <TargetIcon />,
    titleBn: 'স্টাডি ও ফোকাস হাব',
    titleEn: 'Study & Focus Hub',
    descBn: 'মনোযোগ দিয়ে পড়ার জন্য ফোকাস টাইমার ও শান্ত পরিবেশের শব্দ।',
    descEn: 'A focus timer with calm ambient sounds for concentrated study.',
    ctaBn: 'মনোযোগ শুরু করুন →',
    ctaEn: 'Start focusing →',
  },
  {
    id: 'brain-games',
    to: '/games',
    icon: <TrophyIcon />,
    titleBn: 'ব্রেইন গেমস',
    titleEn: 'Brain Games',
    descBn: 'মনকে সজাগ রাখতে শব্দ, সংখ্যা ও যুক্তির গেম।',
    descEn: 'Word, number and logic games to keep your mind sharp.',
    ctaBn: 'গেম খেলুন →',
    ctaEn: 'Play games →',
  },
];

// Core categories (owner brief, 22 Dec 2026 — homepage niche):
// Eduvelto's four main categories, shown first below the hero —
// Job Circular & Notice, Admission Corner, Question Bank and
// Education & Exam News. Every destination is a live route
// (verified in src/App.tsx, 22 Dec 2026): /jobs/circulars,
// /admissions, the job/admission practice-drafts banks (there is
// no standalone question-bank hub route — /library carries the
// library question banks) and /news. Admission sub-links go to
// the real unit pages (/admissions/du/ka, /admissions/medical/mbbs,
// /admissions/engineering/buet, /admissions/gst/a — profiles in
// src/lib/admissionUnitData.ts; DU/Medical/GST unit pages carry
// the verified marks pattern, BUET's profile has no marks table
// yet) plus the two existing pattern answer pages (DU Ka,
// Medical). No dedicated guideline/suggestion pages exist for
// DU/Medical/Engineering/GST admission — nothing is invented
// here; the gap is reported, not papered over. Store, tools and
// dictionary stay on the homepage below this section.
const CORE_CATEGORIES = [
  {
    id: 'job-circular-notice',
    to: '/jobs/circulars',
    icon: <BriefcaseIcon />,
    titleBn: 'চাকরি সার্কুলার ও নোটিশ',
    titleEn: 'Job Circular & Notice',
    descBn: 'সরকারি ও বেসরকারি চাকরির সার্কুলার, নোটিশ আর আবেদনের তথ্য।',
    descEn: 'Government and private job circulars, notices and application information.',
    ctaBn: 'সার্কুলার দেখুন →',
    ctaEn: 'See circulars →',
    links: [
      { to: '/jobs/circulars', bn: 'সব সার্কুলার', en: 'All circulars' },
      { to: '/jobs', bn: 'চাকরি প্রস্তুতি', en: 'Job preparation' },
      { to: '/jobs/calendar', bn: 'চাকরির ক্যালেন্ডার', en: 'Job calendar' },
    ],
  },
  {
    id: 'admission-corner',
    to: '/admissions',
    icon: <CapIcon />,
    titleBn: 'ভর্তি কর্নার',
    titleEn: 'Admission Corner',
    descBn: 'ঢাকা বিশ্ববিদ্যালয়, মেডিকেল, ইঞ্জিনিয়ারিং ও GST — ইউনিট পেজে পরীক্ষার ধরন ও প্রস্তুতি।',
    descEn: 'University of Dhaka, Medical, Engineering and GST — exam pattern and preparation on each unit page.',
    ctaBn: 'ভর্তি কর্নারে যান →',
    ctaEn: 'Go to Admission Corner →',
    links: [
      { to: '/admissions/du/ka', bn: 'ঢাকা বিশ্ববিদ্যালয় (ক ইউনিট)', en: 'University of Dhaka (Ka Unit)' },
      { to: '/admissions/medical/mbbs', bn: 'মেডিকেল (MBBS)', en: 'Medical (MBBS)' },
      { to: '/admissions/engineering/buet', bn: 'ইঞ্জিনিয়ারিং (BUET)', en: 'Engineering (BUET)' },
      { to: '/admissions/gst/a', bn: 'GST (এ ইউনিট)', en: 'GST (A Unit)' },
      { to: '/answers/du-ka-unit-pattern', bn: 'DU ক ইউনিটের মানবণ্টন', en: 'DU Ka Unit marks pattern' },
      { to: '/answers/medical-admission-pattern', bn: 'মেডিকেল ভর্তির মানবণ্টন', en: 'Medical admission marks pattern' },
    ],
  },
  {
    id: 'question-bank',
    to: '/library',
    icon: <BookIcon />,
    titleBn: 'প্রশ্ন ব্যাংক',
    titleEn: 'Question Bank',
    descBn: 'চাকরি ও ভর্তি পরীক্ষার প্রশ্ন অনুশীলন, সঙ্গে লাইব্রেরির প্রশ্নব্যাংক।',
    descEn: 'Question practice for job and admission exams, plus the library question banks.',
    ctaBn: 'প্রশ্ন ব্যাংক খুলুন →',
    ctaEn: 'Open the question bank →',
    links: [
      { to: '/jobs/practice-drafts', bn: 'চাকরির প্রশ্ন অনুশীলন', en: 'Job question practice' },
      { to: '/admissions/practice-drafts', bn: 'ভর্তির প্রশ্ন অনুশীলন', en: 'Admission question practice' },
      { to: '/library', bn: 'লাইব্রেরি প্রশ্নব্যাংক', en: 'Library question bank' },
    ],
  },
  {
    id: 'education-exam-news',
    to: '/news',
    icon: <DocIcon />,
    titleBn: 'শিক্ষা ও পরীক্ষার খবর',
    titleEn: 'Education & Exam News',
    descBn: 'শিক্ষা, ভর্তি ও পরীক্ষার খবর — উৎস ও তারিখসহ।',
    descEn: 'Education, admission and exam news — with source and date.',
    ctaBn: 'খবর পড়ুন →',
    ctaEn: 'Read the news →',
    links: [
      { to: '/news', bn: 'সব শিক্ষা ও পরীক্ষার খবর', en: 'All education & exam news' },
      { to: '/jobs/circulars', bn: 'চাকরি সার্কুলার', en: 'Job circulars' },
      { to: '/admissions', bn: 'ভর্তি কর্নার', en: 'Admission Corner' },
    ],
  },
];

// Useful tools (verified per-page plan, 30 Nov 2026 — "Popular
// Tools" is WRONG: there is no popularity data. The homepage had
// NO tools section and NO link to the Tools Hub at all — the hub
// existed at /tools but was unreachable from the homepage. These
// are the most-used tools (titles + slugs verified against
// src/lib/toolsMeta.ts). No tool count is displayed (owner
// no-numbers rule, 1 Dec 2026).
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
  { icon: '🆓', bn: 'শেখা ফ্রি', en: 'Free Learning', descBn: 'শেখা ও অনুশীলন ফ্রি — বেশিরভাগ টুলে সাইন-আপও লাগে না। স্টোরের PDF আলাদা করে কিনতে হয়।', descEn: 'Learning and practice are free — most tools need no sign-up. Store PDFs are bought separately.' },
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
  { to: '/services', icon: '🧾', bn: 'সেবা', en: 'Services' },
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

// Hero popular pills (owner mockups 2 + 3, 30 Nov 2026) — each pill
// links to a REAL destination, never a dead link. গণিত / বিজ্ঞান go
// to the real search (books + tools); ইংরেজি to the real course;
// স্বাস্থ্য to the health hub; চাকরি প্রস্তুতি to Jobs.
const POPULAR_HERO: { bn: string; en: string; to: string }[] = [
  { bn: 'গণিত', en: 'Mathematics', to: '/search?q=গণিত' },
  { bn: 'ইংরেজি', en: 'English', to: '/english-course' },
  { bn: 'ডিকশনারি', en: 'Dictionary', to: '/dictionary' },
  { bn: 'চাকরি প্রস্তুতি', en: 'Job Preparation', to: '/jobs' },
  { bn: 'ভর্তি প্রস্তুতি', en: 'Admission Preparation', to: '/admissions' },
];

// Popular Tools card (owner mockup 3, 30 Nov 2026): the mockup's
// five named tools, each a REAL tool page (slugs verified against
// src/lib/toolsMeta.ts) — scientific calculator, translate, unit
// converter, time-duration calculator, Bangla date converter.
// "আরও" → the full /tools hub.
const TRIO_TOOLS: { slug: string; icon: string; bn: string; en: string }[] = [
  { slug: 'scientific-calculator', icon: '🧮', bn: 'ক্যালকুলেটর', en: 'Calculator' },
  { slug: 'translate', icon: '🌐', bn: 'অনুবাদক', en: 'Translator' },
  { slug: 'unit-converter', icon: '🔄', bn: 'ইউনিট কনভার্টার', en: 'Unit Converter' },
  { slug: 'time-duration-calculator', icon: '⏱️', bn: 'সময় ক্যালকুলেটর', en: 'Time Calculator' },
  { slug: 'bangla-date-converter', icon: '📅', bn: 'তারিখ ক্যালেন্ডার', en: 'Date Calendar' },
];

// Digital Store highlight (owner 4 Dec 2026, "store ta highlight
// korp"): the three newest products — since 4 Dec 2026 the first
// three of the 5 written banks (p26–p28, store listing order); short factual
// names for the homepage cards; prices come from STORE_BDT at render
// time, never hard-coded here.
const STORE_NEW: { id: string; bn: string; en: string }[] = [
  { id: 'p34', bn: 'চলমান নিয়োগ নোট বান্ডল', en: 'Current Recruitment Notes Bundle' },
  { id: 'p32', bn: 'পুলিশ ক্যাডেট SI নোট', en: 'Police Cadet SI Note' },
  { id: 'p33', bn: 'বাংলাদেশ ব্যাংক AD নোট', en: 'Bangladesh Bank AD Note' },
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
  pdf: { bn: 'পিডিএফ', en: 'PDF' },
  tools: { bn: 'টুলস', en: 'Tools' },
  finance: { bn: 'অর্থ', en: 'Finance' },
  health: { bn: 'স্বাস্থ্য', en: 'Health' },
  government: { bn: 'সরকারি সুবিধা', en: 'Government Benefits' },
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
  const { user, loading: authLoading } = useAuth();
  const location = useLocation();
  // Sections audit (24 Nov 2026): return here after sign-in.
  const back = loginState(location.pathname + location.search);
  const [searchText, setSearchText] = useState('');
  // Typeahead (12 Dec 2026): real catalogue matches while typing,
  // loaded lazily so search code stays out of the entry bundle.
  const [suggestions, setSuggestions] = useState<{ to: string; titleBn: string; titleEn: string; metaBn: string; metaEn: string }[]>([]);
  useEffect(() => {
    const q = searchText.trim();
    if (q.length < 2) { setSuggestions([]); return; }
    let alive = true;
    const handle = window.setTimeout(() => {
      void import('../lib/globalSearch').then((m) => {
        if (alive) setSuggestions(m.searchStatic(q).slice(0, 6));
      }).catch(() => { if (alive) setSuggestions([]); });
    }, 250);
    return () => { alive = false; window.clearTimeout(handle); };
  }, [searchText]);
  // Homepage tabs (owner 25 Nov 2026 17:40): the main content sections
  // live in five tabs below the hero; 'education' is the default.
  const [activeTab, setActiveTab] = useState<HomeTabId>('education');
  const [progress, setProgress] = useState<ProgressData | null>(null);
  const [progressLoading, setProgressLoading] = useState(false);
  const [progressError, setProgressError] = useState(false);
  const [books, setBooks] = useState<Book[] | null>(null);
  const [booksError, setBooksError] = useState(false);
  // Synchronous payload init (12 Dec 2026): server-side this reads
  // the prerender's parked payload, client-side the embedded
  // __INITIAL_DATA__ block — so Popular Books / Library Highlights
  // are real content in the static HTML and on first paint, with
  // zero Firestore reads. Null only on SPA navigation / dev, where
  // the effect below falls back to the live book list.
  const [homeStats] = useState<HomePayload | null>(() => readHomePayload());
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
    import('../lib/progress')
      .then(({ listQuizAttempts, listSubjectProgress }) =>
        Promise.all([listSubjectProgress(user.uid), listQuizAttempts(user.uid)]),
      )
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
      import('../lib/content')
        .then(({ getAllPublishedBooksCached }) => getAllPublishedBooksCached())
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
    // P0-2: payload first — when present (read synchronously at
    // state init above), no live book query runs at all. The payload
    // is fresh per deploy; the live path is fresh per load.
    if (!homeStats) {
      loadBooks(0);
    }
    // 12 Dec 2026 perf: the opportunities query (Firestore channel,
    // measured ~3s on the live homepage) is below-the-fold content
    // (Latest Updates trio + a tab panel) — defer it to idle so it
    // never competes with first paint. The trio renders the static
    // guides first and merges opportunities in when they arrive.
    const loadOpportunities = () => {
      import('../lib/opportunitiesData')
        .then(({ loadHubOpportunities }) => loadHubOpportunities())
        .then(({ items }) => {
          if (live) setOpportunities(items);
        })
        .catch(() => {
          if (live) setOpportunitiesError(true);
        });
    };
    // PageSpeed batch 3 (17 Dec 2026): idle-with-3.5 s still landed
    // inside the mobile trace, dragging Firestore + the seed into
    // initial load. Load on first scroll/interaction (the section
    // is below the fold) or after 12 s for a reader who stays.
    let oppDone = false;
    const runOpportunities = () => {
      if (oppDone) return;
      oppDone = true;
      cleanupOpportunities();
      loadOpportunities();
    };
    const oppTimer = setTimeout(runOpportunities, 12000);
    const cleanupOpportunities = () => {
      clearTimeout(oppTimer);
      window.removeEventListener('scroll', runOpportunities);
      window.removeEventListener('pointerdown', runOpportunities);
      window.removeEventListener('keydown', runOpportunities);
    };
    window.addEventListener('scroll', runOpportunities, { passive: true });
    window.addEventListener('pointerdown', runOpportunities, { passive: true });
    window.addEventListener('keydown', runOpportunities);
    return () => {
      live = false;
      if (retryTimer) clearTimeout(retryTimer);
      cleanupOpportunities();
    };
    // homeStats is read once at state init and never changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
  // Latest Updates trio card shows the same merged data, max 3).
  const latestOpportunities = opportunities
    ? [...opportunities].sort((a, b) => (b.publishedDateMillis ?? -1) - (a.publishedDateMillis ?? -1)).slice(0, 3)
    : [];

  // Latest Updates — max 6 REAL published items only (verified
  // per-page plan, Q1): the latest verified opportunities (with a
  // real publish date) + the latest published guides (with a real
  // updatedAt), merged by date. Nothing invented. The trio card
  // below the pillar row shows the first 3 of these.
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
    for (const g of HOME_GUIDES) {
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
    { to: '/library', icon: '📚', bn: 'সব বই', en: 'All Books', descBn: 'লাইব্রেরির সব বই এক জায়গায়', descEn: 'All library books in one place', count: null, notReady: false },
    { to: '/library?type=Madrasa', icon: '🕌', bn: 'Madrasa', en: 'Madrasa', descBn: 'মাদ্রাসা শিক্ষার বই', descEn: 'Madrasa education books', count: countByType('Madrasa'), notReady: false },
    { to: '/library?type=Technical', icon: '⚙️', bn: 'Technical', en: 'Technical', descBn: 'কারিগরি শিক্ষার বই', descEn: 'Technical education books', count: countByType('Technical'), notReady: false },
    { to: '/library', icon: '📖', bn: 'Books', en: 'Books', descBn: 'ডিজিটাল লাইব্রেরি', descEn: 'Digital library', count: totalBooks, notReady: false },
    { to: '/library', icon: '▶️', bn: 'Lessons', en: 'Lessons', descBn: 'বইয়ের ভেতরে পাঠ', descEn: 'Lessons inside the books', count: null, notReady: false },
    { to: '/exam', icon: '📝', bn: 'Exams', en: 'Exams', descBn: 'মডেল টেস্ট ও MCQ পরীক্ষা', descEn: 'Model tests and MCQ exams', count: null, notReady: false },
  ];

  // Homepage tabs (owner 25 Nov 2026 17:40): the eight tab panels.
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
            <Link to="/library">{t({ bn: 'সব দেখুন →', en: 'See all →' })}</Link>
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
    'question-maker': (
      <Suspense fallback={null}>
        <HomeQuestionMakerPanel />
      </Suspense>
    ),
    tools: (
      <section className="ev-rd-section" aria-label={t({ bn: 'টুলস', en: 'Tools' })}>
        <div className="ev-rd-head">
          <h2>{t({ bn: '🛠️ টুলস', en: '🛠️ Tools' })}</h2>
          <Link to="/tools">{t({ bn: 'সব টুল দেখুন →', en: 'See all tools →' })}</Link>
        </div>
        <p className="ev-rd-sub">
          {t({
            bn: 'PDF, ছবি, হিসাব আর দৈনন্দিন কাজের দরকারি টুল — ফ্রি ব্যবহার করুন।',
            en: 'Useful tools for PDF, image, calculator and everyday tasks — free to use.',
          })}
        </p>
        <div className="ev-rd-opp-tiles">
          {USEFUL_TOOLS.map((tool) => (
            <Link key={tool.slug} to={tool.to ?? `/tools/${tool.slug}`} className="ev-rd-opp-tile">
              <span aria-hidden="true">{tool.icon}</span>
              {t({ bn: tool.bn, en: tool.en })}
            </Link>
          ))}
          <Link to="/tools/pdf-compressor" className="ev-rd-opp-tile">
            <span aria-hidden="true">📄</span>
            {t({ bn: 'PDF ছোট করুন', en: 'PDF Compressor' })}
          </Link>
          <Link to="/tools/image-compressor" className="ev-rd-opp-tile">
            <span aria-hidden="true">🖼️</span>
            {t({ bn: 'ছবি ছোট করুন', en: 'Image Compressor' })}
          </Link>
          <Link to="/tools" className="ev-rd-opp-tile">
            <span aria-hidden="true">🧰</span>
            {t({ bn: 'সব টুল', en: 'All Tools' })}
          </Link>
        </div>
      </section>
    ),
    store: (
      <section className="ev-rd-section" aria-label={t({ bn: 'স্টোর', en: 'Store' })}>
        <div className="ev-rd-head">
          <h2>{t({ bn: '🛒 ডিজিটাল স্টোর', en: '🛒 Digital Store' })}</h2>
          <Link to="/store">{t({ bn: 'স্টোরে যান →', en: 'Go to Store →' })}</Link>
        </div>
        <p className="ev-rd-sub">
          {t({
            bn: 'ভর্তি ও চাকরির প্রশ্নব্যাংক, নোট ও প্রস্তুতির PDF — ফ্রি নমুনা দেখে কিনুন।',
            en: 'Admission and job question banks, notes and preparation PDFs — see a free sample before buying.',
          })}
        </p>
        <div className="ev-rd-opp-tiles">
          <Link to="/store" className="ev-rd-opp-tile"><span aria-hidden="true">🛒</span>{t({ bn: 'সব PDF', en: 'All PDFs' })}</Link>
          <Link to="/admissions" className="ev-rd-opp-tile"><span aria-hidden="true">🎓</span>{t({ bn: 'ভর্তি প্রস্তুতি', en: 'Admission Preparation' })}</Link>
          <Link to="/jobs" className="ev-rd-opp-tile"><span aria-hidden="true">💼</span>{t({ bn: 'চাকরি প্রস্তুতি', en: 'Job Preparation' })}</Link>
        </div>
      </section>
    ),
    // Job Preparation section — preserved verbatim (Step 5 regrouping).
    jobs: (
      <Suspense fallback={null}>
        <JobsSection groups={HOME_JOB_GROUPS} />
      </Suspense>
    ),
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
              bn: 'চাকরি, স্কলারশিপ, ইন্টার্নশিপ ও ফ্রিল্যান্সিং সুযোগ — প্রতিটির সঙ্গে অফিসিয়াল উৎসের লিংক ও তারিখ দেওয়া থাকে।',
              en: 'Jobs, scholarships, internships and freelancing opportunities — each listed with its official-source link and date.',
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
      {/* Announcement ticker: mounted BELOW the hero (owner 30 Nov
          2026 21:43) — see the comment at its mount, after the hero
          section. Home-only: only HomePage mounts it. */}
      {/* Hero (owner mockups 2 + 3, 30 Nov 2026): full-bleed photo
          (globe + campus + student + glowing open book) with the
          owner's headline, real search and popular pills. The photo
          is generated illustrative imagery (see file header) — the
          copy never claims it shows real students. Full viewport
          width, outside the PageShell. The old hero (headline +
          CTAs + hero-learners.jpg + 5 chips) is retired with
          mockup 1 (21:36). */}
      <section className="ev-hero3" aria-label={t({ bn: 'Eduvelto', en: 'Eduvelto' })}>
        {/* Responsive hero (12 Dec 2026): WebP + width variants so
            phones stop downloading the 1600px JPEG; fetchPriority
            high because this is the LCP image. JPEG stays the
            fallback src/srcSet. */}
        <picture>
          <source
            type="image/webp"
            srcSet="/hero-campus-480.webp 480w, /hero-campus-640.webp 640w, /hero-campus-800.webp 800w, /hero-campus-960.webp 960w, /hero-campus-1200.webp 1200w, /hero-campus.webp 1600w"
            sizes="100vw"
          />
          <img
            className="ev-hero3-bg"
            src="/hero-campus.jpg"
            srcSet="/hero-campus-800.jpg 800w, /hero-campus-1200.jpg 1200w, /hero-campus.jpg 1600w"
            sizes="100vw"
            width={1600}
            height={686}
            alt={t({
              bn: 'Eduvelto — বাংলাদেশের শিক্ষার্থীদের জন্য ফ্রি শিক্ষা প্ল্যাটফর্মের ক্যাম্পাস চিত্র',
              en: 'Eduvelto — campus illustration for the free education platform for students in Bangladesh',
            })}
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        </picture>
        <div className="ev-hero3-overlay" aria-hidden="true" />
        <span className="ev-hero3-swoosh ev-hero3-swoosh-left" aria-hidden="true" />
        <span className="ev-hero3-swoosh ev-hero3-swoosh-left-gold" aria-hidden="true" />
        <span className="ev-hero3-swoosh ev-hero3-swoosh-right" aria-hidden="true" />
        <span className="ev-hero3-swoosh ev-hero3-swoosh-right-gold" aria-hidden="true" />
        <div className="ev-hero3-inner">
          <h1 className="ev-hero3-title">
            <span className="ev-hero3-title-green">{t({ bn: 'সীমা ছাড়িয়ে শিখুন,', en: 'Learn Without Limits,' })}</span>{' '}
            <span className="ev-hero3-title-blue">{t({ bn: 'দিগন্ত পেরিয়ে এগিয়ে যান।', en: 'Grow Beyond Horizons.' })}</span>
          </h1>
          <p className="ev-hero3-sub">
            {/* Brand tagline (owner brief, 17 Dec 2026) as the hero
                subheading, under the owner's headline. */}
            <span className="ev-hero3-tagline">
              {t({ bn: 'সীমা ছাড়িয়ে শিখুন, দিগন্ত পেরিয়ে এগিয়ে যান', en: 'Learn Without Limits, Grow Beyond Horizons' })}
            </span>
            {/* Niche statement (owner brief, 22 Dec 2026): the
                homepage opens by saying plainly what Eduvelto is —
                Bangladesh's free platform for university admission
                and government & private job preparation. The four
                core categories below the hero carry the same
                niche; store, tools and dictionary remain on the
                homepage after them. */}
            <span className="ev-hero3-niche">
              {t({
                bn: 'Eduvelto — বাংলাদেশে বিশ্ববিদ্যালয় ভর্তি ও সরকারি-বেসরকারি চাকরির প্রস্তুতির ফ্রি প্ল্যাটফর্ম। সঙ্গে প্রশ্ন ব্যাংক, শিক্ষা ও পরীক্ষার খবর, স্টোর, টুলস, ওয়ার্ল্ড ডিকশনারি ও ল্যাঙ্গুয়েজ একাডেমি (স্পোকেন ইংলিশ)।',
                en: 'Eduvelto — a free platform in Bangladesh for university admission and government & private job preparation, with a question bank, education & exam news, a store, tools, the World Dictionary and the Language Academy (Spoken English).',
              })}
            </span>
          </p>
          <form className="ev-hero3-search" onSubmit={runSearch} role="search">
            <label htmlFor="ev-hero3-search" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
              {t({ bn: 'যে কোনো বিষয়, টপিক বা সার্ভিস খুঁজুন', en: 'Search any subject, topic or service' })}
            </label>
            <SearchIcon />
            <input
              id="ev-hero3-search"
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder={t({ bn: 'যে কোনো বিষয়, টপিক বা সার্ভিস খুঁজুন...', en: 'Search any subject, topic or service...' })}
            />
            <button type="submit">🔍 {t({ bn: 'খুঁজুন', en: 'Search' })}</button>
          </form>
          {suggestions.length > 0 && (
            <ul
              aria-label={t({ bn: 'খোঁজার পরামর্শ', en: 'Search suggestions' })}
              style={{ listStyle: 'none', margin: '8px auto 0', padding: 6, maxWidth: 640, background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 14, textAlign: 'left', boxShadow: '0 12px 30px rgba(0,0,0,0.12)' }}
            >
              {suggestions.map((r) => (
                <li key={r.to + r.titleEn}>
                  <Link
                    to={r.to}
                    style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '9px 12px', borderRadius: 10, color: 'var(--ink)', textDecoration: 'none', fontWeight: 600 }}
                  >
                    <span>{t({ bn: r.titleBn, en: r.titleEn })}</span>
                    <span style={{ opacity: 0.7, fontSize: 13 }}>{t({ bn: r.metaBn, en: r.metaEn })}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <div className="ev-hero3-popular">
            <span className="ev-hero3-popular-label">★ {t({ bn: 'জনপ্রিয় বিষয়:', en: 'Popular topics:' })}</span>
            {POPULAR_HERO.map((p) => (
              <Link key={p.to} to={p.to} className="ev-hero3-pill">
                {t({ bn: p.bn, en: p.en })}
              </Link>
            ))}
          </div>
        </div>
        <div className="ev-hero3-floats" aria-hidden="true">
          <span className="ev-hero3-float ev-hero3-float-book"><BookIcon size={28} /></span>
          <span className="ev-hero3-float ev-hero3-float-cap"><CapIcon size={28} /></span>
          <span className="ev-hero3-float ev-hero3-float-globe"><GlobeIcon size={28} /></span>
          <span className="ev-hero3-float ev-hero3-float-building"><BuildingIcon size={28} /></span>
          <span className="ev-hero3-float ev-hero3-float-chip"><ChipIcon size={28} /></span>
        </div>
      </section>

      {/* Announcement ticker (owner 25 Nov 2026 10:03) — MOVED below
          the hero (owner 30 Nov 2026 21:43; it used to sit directly
          below the nav). Mockup 4 design (21:46): dark-green
          Spotlight strip. Full viewport width, home-only: only
          HomePage mounts it. Lazy (5 Dec 2026, audit fix #3) — the
          strip pops in once its chunk loads; nothing shows before. */}
      <Suspense fallback={null}>
        <AnnouncementTicker />
      </Suspense>
      <PageShell titleBn="হোম" titleEn="Home" wide hideHomeLink hideTitle maxWidth={1240}>

        {/* World Dictionary + Language Academy (owner order 22 Dec
            2026): both keep a clear, named place on the homepage —
            explicit cards with the exact English names in both
            languages, linking to the existing /dictionary and
            /english-course (Eduvelto Speak) pages. No URL change,
            nothing deleted or redirected. */}
        <section className="ev-rd-section" aria-label={t({ bn: 'World Dictionary ও Language Academy', en: 'World Dictionary and Language Academy' })}>
          <div className="ev-core-cats">
            <div className="ev-core-cat">
              <span className="ev-core-cat-icon" aria-hidden="true"><BookIcon /></span>
              <h3><Link to="/dictionary">World Dictionary</Link></h3>
              <p>{t({ bn: 'ওয়ার্ল্ড ডিকশনারি — ইংরেজি শব্দের বাংলা অর্থ, উদাহরণ, সমার্থক ও বিপরীত শব্দ।', en: 'English to Bangla meanings, examples, synonyms and antonyms.' })}</p>
              <Link to="/dictionary" className="ev-core-cat-cta">{t({ bn: 'World Dictionary খুলুন →', en: 'Open World Dictionary →' })}</Link>
            </div>
            <div className="ev-core-cat">
              <span className="ev-core-cat-icon" aria-hidden="true"><ChatIcon /></span>
              <h3><Link to="/english-course">Language Academy</Link></h3>
              <p>{t({ bn: 'ল্যাঙ্গুয়েজ একাডেমি — স্পোকেন ইংলিশ (Eduvelto Speak), ধাপে ধাপে ইংরেজি শিখুন।', en: 'Spoken English (Eduvelto Speak) — learn English step by step.' })}</p>
              <Link to="/english-course" className="ev-core-cat-cta">{t({ bn: 'Language Academy খুলুন →', en: 'Open Language Academy →' })}</Link>
            </div>
          </div>
        </section>

        {/* Core categories (owner brief, 22 Dec 2026): the four
            main categories of the homepage niche — Job Circular
            & Notice, Admission Corner, Question Bank, Education
            & Exam News — first below the hero, each linking to
            its real existing page with real sub-links. Store,
            tools and dictionary follow below (Explore row,
            Digital Store, trio) — nothing is removed. */}
        <section className="ev-rd-section" aria-label={t({ bn: 'মূল বিভাগ', en: 'Main categories' })}>
          <div className="ev-rd-head">
            <h2>{t({ bn: 'মূল বিভাগ', en: 'Main Categories' })}</h2>
          </div>
          <div className="ev-core-cats">
            {CORE_CATEGORIES.map((c) => (
              <div key={c.id} className="ev-core-cat">
                <span className="ev-core-cat-icon" aria-hidden="true">
                  {c.icon}
                </span>
                <h3>
                  <Link to={c.to}>{t({ bn: c.titleBn, en: c.titleEn })}</Link>
                </h3>
                <p>{t({ bn: c.descBn, en: c.descEn })}</p>
                <ul className="ev-core-cat-links">
                  {c.links.map((l) => (
                    <li key={l.to + l.en}>
                      <Link to={l.to}>{t({ bn: l.bn, en: l.en })}</Link>
                    </li>
                  ))}
                </ul>
                <Link to={c.to} className="ev-core-cat-cta">
                  {t({ bn: c.ctaBn, en: c.ctaEn })}
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* Daily Current Affairs (22 Dec 2026): dated, sourced list
            right after the four core categories; same component as
            the News hub, slim static data (no news-bank import). */}
        <CurrentAffairsSection />

        {/* Explore Eduvelto — the eight REAL pillar cards (owner
            mockup 3, 30 Nov 2026 + Verified Answers, Day 4, 1 Dec 2026): the mockup's pastel row, bilingual
            titles (Bangla on /bn, English on /en — 5 Dec 2026 redesign,
            owner-verified Gemini audit) and real subtitles, dark-green arrow. No displayed
            counts (owner no-numbers rule, 1 Dec 2026).
            No heading above the row — the mockup shows none. The
            mockup's invented labels (Education Hub / Health / Video
            / Social / Opportunity Hub / AI Life Assistant / Everyday
            Life Services) NEVER ship. */}
        <section className="ev-rd-section" aria-label={t({ bn: 'Eduvelto ঘুরে দেখুন', en: 'Explore Eduvelto' })}>
          <div className="ev-rd-hubs">
            {PILLARS.map((p) => (
              <Link key={p.id} to={p.to} className={`ev-rd-hub ${p.tint}`}>
                <span className="ev-rd-hub-icon" aria-hidden="true">
                  {p.icon}
                </span>
                <h2>{t({ bn: p.titleBn, en: p.titleEn })}</h2>
                <p>{t({ bn: p.descBn, en: p.descEn })}</p>
                {p.statBn ? <span className="ev-rd-hub-stat">{t({ bn: p.statBn, en: p.statEn })}</span> : null}
              </Link>
            ))}
          </div>
        </section>

        {/* Global pillars (owner brief, 17 Dec 2026): the three
            pillars under the brand tagline — Utility Tools, Study
            & Focus Hub, Brain Games — as one compact trio below
            the Explore row. Static JSX (prerender-safe), live
            destinations only, no displayed counts. */}
        <section className="ev-rd-section" aria-label={t({ bn: 'Eduvelto যেভাবে ব্যবহার করবেন', en: 'Ways to use Eduvelto' })}>
          <div className="ev-rd-head">
            <h2>{t({ bn: 'Eduvelto যেভাবে ব্যবহার করবেন', en: 'Ways to use Eduvelto' })}</h2>
          </div>
          <div className="ev-global-pillars">
            {GLOBAL_PILLARS.map((p) => (
              <Link key={p.id} to={p.to} className="ev-global-pillar">
                <span className="ev-global-pillar-icon" aria-hidden="true">
                  {p.icon}
                </span>
                <span className="ev-global-pillar-body">
                  <h3>{t({ bn: p.titleBn, en: p.titleEn })}</h3>
                  <p>{t({ bn: p.descBn, en: p.descEn })}</p>
                  <span className="ev-global-pillar-cta">{t({ bn: p.ctaBn, en: p.ctaEn })}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Digital Store (owner 4 Dec 2026, "store ta highlight
            korp"): a store section everyone can see, like the News
            and Games sections — the three newest products (Batch 1,
            live 4 Dec 2026) with their real prices, linking to the
            store. Prices come from STORE_BDT (single source). Placed
            after Explore, before the trio and above News (SEO
            Phase 4, 13 Dec 2026: tools and store above news). */}
        <section className="ev-rd-section" aria-label={t({ bn: 'ডিজিটাল স্টোর', en: 'Digital Store' })}>
          <div className="ev-rd-head">
            <h2>🛍️ {t({ bn: 'ডিজিটাল স্টোর', en: 'Digital Store' })}</h2>
            <Link to="/store">{t({ bn: 'সব প্রোডাক্ট →', en: 'All products →' })}</Link>
          </div>
          <p className="ev-rd-sub">
            {t({
              bn: 'ডিজিটাল প্রোডাক্ট — নতুনগুলো সহ। বিকাশ/নগদে কিনুন, কিনলেই ডাউনলোড।',
              en: 'Digital products — including the new ones. Pay with bKash/Nagad and download right away.',
            })}
          </p>
          <div className="ev-home-store">
            {STORE_NEW.map((p) => (
              <Link key={p.id} to={HOME_STORE[p.id].path} className="ev-home-store-item">
                <span className="ev-home-store-new">{t({ bn: 'নতুন', en: 'New' })}</span>
                <span className="ev-home-store-title">{t({ bn: p.bn, en: p.en })}</span>
                <span className="ev-home-store-price">
                  {lang === 'bn' ? `৳${bnNum(HOME_STORE[p.id].price)}` : `৳${HOME_STORE[p.id].price}`}
                </span>
                <span className="ev-home-store-cta">{t({ bn: 'স্টোরে দেখুন →', en: 'See in store →' })}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* 3-card row (owner mockup 3, 30 Nov 2026): Popular Tools
            (dark green, the mockup's five real tools), Latest
            Updates (the old standalone section moved here — same
            real data, max 3), promo (graduation photo, gold button
            → /register). */}
        <section className="ev-home-trio" aria-label={t({ bn: 'জনপ্রিয় টুলস, সর্বশেষ আপডেট ও শুরু করুন', en: 'Popular tools, latest updates and get started' })}>
          <div className="ev-home-trio-card ev-home-trio-tools">
            <div className="ev-home-trio-head">
              <h2>⭐ {t({ bn: 'জনপ্রিয় টুলস সমূহ', en: 'Popular Tools' })}</h2>
              <Link to="/tools">{t({ bn: 'সব দেখুন →', en: 'See all →' })}</Link>
            </div>
            <div className="ev-home-trio-tools-grid">
              {TRIO_TOOLS.map((tool) => (
                <Link key={tool.slug} to={`/tools/${tool.slug}`} className="ev-home-trio-tool">
                  <span className="ev-home-trio-tool-icon" aria-hidden="true">
                    {tool.icon}
                  </span>
                  <span>{t({ bn: tool.bn, en: tool.en })}</span>
                </Link>
              ))}
              <Link to="/tools" className="ev-home-trio-tool">
                <span className="ev-home-trio-tool-icon" aria-hidden="true">
                  ⋯
                </span>
                <span>{t({ bn: 'আরও', en: 'More' })}</span>
              </Link>
            </div>
          </div>
          <div className="ev-home-trio-card">
            <div className="ev-home-trio-head">
              <h2>📢 {t({ bn: 'সর্বশেষ আপডেট', en: 'Latest Updates' })}</h2>
              <Link to="/opportunities">{t({ bn: 'সব দেখুন →', en: 'See all →' })}</Link>
            </div>
            {latestUpdates.length > 0 ? (
              <ul className="ev-home-trio-updates">
                {latestUpdates.slice(0, 3).map((u) => (
                  <li key={u.key}>
                    <Link to={u.to}>{t({ bn: u.titleBn, en: u.titleEn })}</Link>
                    <span className="ev-home-trio-date">
                      {lang === 'bn'
                        ? formatBnDate(u.dateMillis)
                        : new Date(u.dateMillis).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="ev-home-trio-empty">
                {t({ bn: 'এখনো কোনো আপডেট নেই।', en: 'No updates yet.' })}
              </p>
            )}
          </div>
          <div className="ev-home-trio-card ev-home-trio-promo">
            <div className="ev-home-trio-promo-body">
              <h2>🏆 {t({ bn: 'শিক্ষা, এগিয়ে যান', en: 'Education, move forward' })}</h2>
              <p>
                {t({
                  bn: 'Eduvelto-এর সাথে আপনার সাফল্যের পথে — ফ্রি পাঠ, পরীক্ষা আর টুল, সব এক জায়গায়।',
                  en: 'Your path to success with Eduvelto — free lessons, exams and tools, all in one place.',
                })}
              </p>
              <Link to="/register" className="ev-home-trio-promo-cta">
                {t({ bn: 'এখনই শুরু করুন →', en: 'Start now →' })}
              </Link>
            </div>
            <picture style={{ display: 'contents' }}>
              <source
                type="image/webp"
                srcSet="/hero-graduation-480.webp 480w, /hero-graduation-640.webp 640w, /hero-graduation-960.webp 960w"
                sizes="(max-width: 768px) 40vw, 200px"
              />
              <img
                className="ev-home-trio-promo-img"
                src="/hero-graduation.jpg"
                width={960}
                height={640}
                alt={t({ bn: 'স্নাতকের টুপি ও বই', en: 'Graduation cap and books' })}
                loading="lazy"
                decoding="async"
              />
            </picture>
          </div>
        </section>

        {/* Eduvelto News on the homepage (owner 2 Dec 2026 07:21:
            "home page a tab rhako sobai deke moto" — a News section
            everyone can see, not just the nav tab). Latest 4 stories,
            newest first; the whole card is the link. No displayed
            counts (owner no-numbers rule, 1 Dec 2026). Placed after
            the trio (SEO Phase 4, 13 Dec 2026: tools and store sit
            above news — hubs → store → trio → news → courses → QPG). */}
        <section className="ev-rd-section" aria-label={t({ bn: 'শিক্ষার খবর', en: 'Education News' })}>
          <div className="ev-rd-head">
            <h2>📰 {t({ bn: 'শিক্ষার খবর', en: 'Education News' })}</h2>
            <Link to="/news">{t({ bn: 'সব খবর →', en: 'All news →' })}</Link>
          </div>
          <div className="ev-home-news">
            {HOME_NEWS.map((n) => (
                <Link key={n.slug} to={`/news/${n.slug}`} className="ev-home-news-item">
                  <span className="ev-home-news-cat">{t({ bn: n.categoryBn, en: n.categoryEn })}</span>
                  <span className="ev-home-news-title">{t({ bn: n.headlineBn, en: n.headlineEn })}</span>
                  <span className="ev-home-news-summary">{t({ bn: n.summaryBn, en: n.summaryEn })}</span>
                  <span className="ev-home-news-date">
                    {new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    }).format(new Date(`${n.date}T00:00:00`))}
                  </span>
                </Link>
              ))}
          </div>
        </section>

        {/* Free public lessons/guides (AdSense checklist Priority 3,
            22 Dec 2026): direct homepage links to original articles a
            logged-out reader can open in full — the homepage already
            linked news + tool guides, but no lesson/article. Bangla
            links the indexable /bn/learn articles; English links the
            indexable English guides/answers (en/learn article bodies
            are Bangla and noindexed, so they are not linked here).
            No counts (owner no-numbers rule). */}
        <section className="ev-rd-section" aria-label={t({ bn: 'ফ্রি পাঠ ও গাইড', en: 'Free Lessons and Guides' })}>
          <div className="ev-rd-head">
            <h2>📚 {t({ bn: 'ফ্রি পাঠ ও গাইড — লগইন ছাড়াই পড়ুন', en: 'Free Lessons & Guides — Read Without Login' })}</h2>
            <Link to="/learn">{t({ bn: 'সব পাঠ ও গাইড →', en: 'All lessons & guides →' })}</Link>
          </div>
          <div className="ev-home-news">
            {(lang === 'bn'
              ? [
                  { to: '/learn/bcs-english-tense', title: 'বিসিএস ইংরেজি টেন্স — পাঠ' },
                  { to: '/learn/english-grammar-basics', title: 'ইংরেজি ব্যাকরণ — Parts of Speech ও Tense' },
                  { to: '/learn/bcs-preparation-guide', title: 'বিসিএস প্রিলিমিনারি প্রস্তুতি গাইড' },
                  { to: '/learn/exam-day-strategy', title: 'পরীক্ষার দিনের কৌশল' },
                ]
              : [
                  { to: '/guides/bcs-exam-pattern-strategy-guide', title: 'BCS Examination Pattern & Strategy' },
                  { to: '/answers/bank-job-exam-pattern', title: 'Bank Job Exam Pattern' },
                  { to: '/guides/nctb-books-study-method', title: 'How to Study NCTB Books' },
                  { to: '/learn', title: 'Lessons & Guides — Free Preparation' },
                ]
            ).map((item) => (
              <Link key={item.to} to={item.to} className="ev-home-news-item">
                <span className="ev-home-news-title">{item.title}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Dictionary & News card (13 Dec 2026, owner: live-score
            strip removed — feed unreliable; same card slot/design,
            dictionary + education news instead). */}
        <section className="ev-card" aria-label={t({ bn: 'ডিকশনারি ও খবর', en: 'Dictionary and News' })} style={{ padding: 20, marginTop: 24 }}>
          <div className="ev-rd-head">
            <h2>📖 {t({ bn: 'ডিকশনারি ও খবর', en: 'Dictionary & News' })}</h2>
            <Link to="/dictionary">{t({ bn: 'ডিকশনারি খুলুন →', en: 'Open dictionary →' })}</Link>
          </div>
          <p style={{ margin: '8px 0 0' }}>
            {t({
              bn: 'ইংরেজি শব্দের বাংলা অর্থ, উচ্চারণ ও উদাহরণ দেখুন — আর প্রতিদিনের শিক্ষার খবর পড়ুন।',
              en: 'Look up Bangla meanings, pronunciation and examples for English words — and read daily education news.',
            })}{' '}
            <Link to="/news">{t({ bn: 'শিক্ষার খবর →', en: 'Education news →' })}</Link>
          </p>
        </section>

        {/* Eduvelto Games on the homepage (owner 2 Dec 2026 09:12:
            "Eduvelto games highlights korte hobe website a" — a
            Games section everyone can see, like the News section).
            Only games that exist are linked — never a dead link.
            Placed after News (Phase 4 order: store/tools above news).
            5 Dec 2026 redesign (owner-verified Gemini audit): the
            homepage shows only the 4 brain games below — the full
            17-game list lives on /games (link in the section head).
            HOMEPAGE_GAMES is the allow-list; the hub is untouched. */}
        <section className="ev-rd-section" aria-label={t({ bn: 'Eduvelto গেমস', en: 'Eduvelto Games' })}>
          <div className="ev-rd-head">
            <h2>🎮 {t({ bn: 'Eduvelto গেমস', en: 'Eduvelto Games' })}</h2>
            <Link to="/games">{t({ bn: 'সব গেম →', en: 'All games →' })}</Link>
          </div>
          <div className="ev-home-games">
            {HOME_GAMES.map((g) => (
              <Link key={g.id} to={g.path} className="ev-home-game-item">
                <span className="ev-home-game-icon" aria-hidden="true">
                  {g.icon}
                </span>
                <span className="ev-home-game-title">{t({ bn: g.nameBn, en: g.nameEn })}</span>
                <span className="ev-home-game-desc">{t({ bn: g.descBn, en: g.descEn })}</span>
                <span className="ev-home-game-cta">{t({ bn: 'খেলুন →', en: 'Play →' })}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* বিশেষ কোর্সসমূহ (owner mockup 3, 30 Nov 2026; Batch 6,
            3 Dec 2026): ONLY real, complete courses — Eduvelto Speak
            is THE English course (25 units, 75 lessons, exams).
            Never invent a course card. */}
        <section className="ev-rd-section" aria-label={t({ bn: 'বিশেষ কোর্সসমূহ', en: 'Featured Courses' })}>
          <div className="ev-rd-head">
            <h2>📖 {t({ bn: 'বিশেষ কোর্সসমূহ', en: 'Featured Courses' })}</h2>
            <Link to="/english-course">{t({ bn: 'সব কোর্স দেখুন →', en: 'See all courses →' })}</Link>
          </div>
          <div className="ev-home-courses">
            <Link to="/english-course" className="ev-home-course ev-home-course-green">
              <h3>{t({ bn: 'ইংরেজি কোর্স — Eduvelto Speak', en: 'English Course — Eduvelto Speak' })}</h3>
              <p>
                {t({
                  bn: `২৫টি ইউনিট · ৭৫টি ছোট পাঠ · পরীক্ষা সহ`,
                  en: `25 units · 75 tiny lessons · with exams`,
                })}
              </p>
              <span className="ev-home-course-meta">{t({ bn: 'শিখতে শুরু করুন →', en: 'Start learning →' })}</span>
            </Link>
          </div>
        </section>

        {/* Question Maker Featured Section (verified per-page plan,
            Q7) — after the Featured Courses section (owner mockup 3,
            30 Nov 2026: the mockup's visible sequence must not be
            broken). Free watermarked paper;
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

        {/* Top banner ad — home only (ads placement plan 22 Nov 2026).
            Renders nothing until AdSense is configured; in preview it
            shows a labelled placeholder. */}
        <Suspense fallback={null}>
          <AdSlot placement="top-banner" />
        </Suspense>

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
                {s.statBn ? <span className="ev-home-card-stat">{t({ bn: s.statBn, en: s.statEn })}</span> : null}
                <span className="ev-btn ev-home-card-cta">
                  {t({ bn: s.ctaBn, en: s.ctaEn })}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Useful Tools (verified per-page plan, Q1+Q6): "Popular" is
            wrong — no popularity data. No tool count is displayed. */}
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
            <Link to="/tools">{t({ bn: `সব টুল দেখুন →`, en: `See all tools →` })}</Link>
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
            sections live in eight tabs — education, question maker, tools, store,
            job preparation, admission preparation, opportunity hub,
            AI & services.
            Hero, ticker, search, hubs, section cards and the feature
            strip stay above; the Daily Quiz, stats, panels, founder
            message and footer banner stay below, always visible. */}
        <HomeTabs tabs={HOME_TABS} activeId={activeTab} onActiveChange={setActiveTab} panels={homePanels} />

        {/* Phase 4: Daily 5-Question Free Quiz — no login. Draws
            ONLY from the 35 verified public BCS English questions
            (see src/lib/dailyQuiz.ts); never a real exam or a mock. */}
        <Suspense fallback={<div aria-hidden="true" style={{ minHeight: 320 }} />}>
          <DailyQuizWidget />
        </Suspense>

        {/* Library Highlights (verified per-page plan, Q8) — class
            selector. The featured-books grid was removed 12 Dec 2026:
            it re-rendered a subset of the Popular Books titles
            already shown above on the same page. Class 6–8 has no
            books yet: its chip says so honestly and links to its
            dashboard's not-ready state. */}
        {booksLoaded && popularBooks.length > 0 ? (
          <section className="ev-rd-section" aria-label={t({ bn: 'লাইব্রেরি হাইলাইটস', en: 'Library Highlights' })}>
            <div className="ev-rd-head">
              <h2>{t({ bn: '📚 লাইব্রেরি হাইলাইটস', en: '📚 Library Highlights' })}</h2>
              <Link to="/library">{t({ bn: 'সব বই দেখুন →', en: 'See all books →' })}</Link>
            </div>
            <p className="ev-rd-sub">
              {t({
                bn: `লাইব্রেরির প্রশ্নব্যাংক — Class 8, 9–10 ও HSC, বিনামূল্যে (সম্পূর্ণ বই ফ্রি লগইনে)।`,
                en: `Library question banks — Class 8, 9–10 and HSC, free to read (full book with a free sign-in).`,
              })}
            </p>
            <div className="ev-home-lib-classes">
              {/* Empty class levels are hidden, not shown as
                  "coming soon" (AdSense final audit 19 Dec 2026). */}
              {levelCounts
                .filter((level) => level.count > 0)
                .map((level) => (
                  <Link key={level.slug} to={`/class/${level.slug}`} className="ev-home-lib-class">
                    <strong>{t({ bn: level.bn, en: level.en })}</strong>
                  </Link>
                ))}
            </div>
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

        {/* Two panels (desktop) / stacked panels (mobile). The old
            standalone Latest Updates section lived here — it moved
            into the 3-card row below the pillar row (owner mockup 3,
            30 Nov 2026: same real data, max 3 shown there). */}
        <section className="ev-home-panels ev-rd-section" aria-label={t({ bn: 'অগ্রগতি ও জনপ্রিয়', en: 'Progress and popular' })}>
          {/* আপনার পড়াশোনার অগ্রগতি — real data only. */}
          <div className="ev-home-panel">
            <div className="ev-home-panel-head">
              <h2>{t({ bn: 'আপনার পড়াশোনার অগ্রগতি', en: 'Your Study Progress' })}</h2>
              {user && hasProgress ? <Link to="/progress">{t({ bn: 'বিস্তারিত →', en: 'Details →' })}</Link> : null}
            </div>
            {/* Audit fix (5 Dec 2026): while auth is still resolving,
                `user` is null, so this showed the login prompt to a
                signed-in user. Show the loading line until auth settles;
                the login prompt appears only when nobody is signed in.
                Server render (12 Dec 2026): auth never resolves during
                prerender, so the static HTML shipped a stuck
                "loading progress…" line to crawlers/no-JS. SSR renders
                the signed-out prompt (real content); the client still
                shows the loading line while auth settles. */}
            {authLoading && typeof window !== 'undefined' ? (
              <p style={{ color: 'var(--muted-ivory)', margin: '6px 0 0', fontSize: 14 }}>{t({ bn: 'অগ্রগতি লোড হচ্ছে…', en: 'Loading progress…' })}</p>
            ) : !user ? (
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
          <picture style={{ display: 'contents' }}>
            <source
              type="image/webp"
              srcSet="/founder-photo-240.webp 240w, /founder-photo-360.webp 360w"
              sizes="120px"
            />
            <img
              src="/founder-photo.jpg"
              width={120}
              height={120}
              alt="Ali Hasan Mohammed Mizan, Founder & CEO, Eduvelto"
              loading="lazy"
              decoding="async"
              style={{ width: 120, height: 120, objectFit: 'cover', borderRadius: '50%', border: '3px solid #D9A441' }}
            />
          </picture>
          <div style={{ flex: '1 1 320px', minWidth: 260 }}>
            <h2 style={{ margin: '0 0 8px', fontSize: 20 }}>{t({ bn: 'প্রতিষ্ঠাতার বার্তা', en: "Founder's message" })}</h2>
            <p style={{ lineHeight: 1.7, margin: 0 }}>
              {t({
                bn: 'আমি Eduvelto গড়েছি একটাই বিশ্বাস থেকে — মানসম্মত শিক্ষা বাংলাদেশের প্রত্যেক শিক্ষার্থীর জন্য বিনামূল্যে পৌঁছে দেওয়া উচিত। আমি নিজে একজন শিক্ষক ও শিক্ষার্থী — আমি জানি, ভালো পড়ার সুযোগ পেতে অনেকের কত কষ্ট হয়। তাই পাঠ, পরীক্ষা, ডিজিটাল লাইব্রেরি আর পড়ার পরিকল্পনা — সব এক জায়গায়, সম্পূর্ণ বিনামূল্যে। সীমা ছাড়িয়ে শিখুন, দিগন্ত পেরিয়ে এগিয়ে যান।',
                en: 'I built Eduvelto from a single belief: quality education should be free and within reach of every student in Bangladesh. I am a teacher and a student myself — I know how hard it can be to get a fair chance to learn. So lessons, exams, a digital library and smart study planning — all in one place, completely free. Learn Without Limits, Grow Beyond Horizons.',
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
