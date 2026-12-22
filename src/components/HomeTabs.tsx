// Eduvelto — homepage tabs (owner 25 Nov 2026 17:40: "home page a tab
// koro sudnor kore sajiye" — make tabs on the home page and decorate
// it beautifully).
//
// The tab bar organises the homepage's main content sections into eight
// tabs (Education, Question Maker, Tools, Store, Job Preparation, Admission
// Preparation, Opportunity Hub, AI & Services). The hero, ticker,
// search, hub cards, section cards and feature strip stay above the
// tabs; the Daily Quiz, stats, panels, founder message and footer
// banner stay below them, always visible.
//
// All eight panels render in the PRERENDERED DOM (inactive ones
// hidden) so SEO content is unchanged. In the browser only the
// active (and previously visited) panels mount — PageSpeed phase 2
// (17 Dec 2026): mounting all eight hidden panels up front parsed
// the jobs/question-maker chunks and built hundreds of hidden DOM
// nodes during first paint. Labels are bilingual via useLanguage.
// The tab bar is a
// grid of Premium Interactive Navigation Cards (1 Dec 2026, owner
// brief): icon chip + title + short description per card, whole
// card clickable, no arrows. Arrow keys / Home / End move between
// tabs (WAI-ARIA tabs pattern). The description is aria-hidden so
// the accessible tab name stays the title only.

import type { ReactNode } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { Link } from './LangLink';

export type HomeTabId = 'education' | 'question-maker' | 'jobs' | 'admissions' | 'opportunities' | 'services' | 'tools' | 'store' | 'dictionary' | 'academy' | 'news';

export type HomeTabDef = {
  id: HomeTabId;
  icon: string;
  bn: string;
  en: string;
  descBn: string;
  descEn: string;
  href: string;
};

// The eight tabs — only sections that really exist on the homepage.
// No invented tabs, no invented content: every panel reuses the
// homepage's own sections and links. The question-maker tab (owner
// 25 Nov 2026 18:26: "question banai j setar akta tab dite bolci j")
// sits right after Education — the generator is the core education
// tool — and links into the full generator at /question-maker.
export const HOME_TABS: HomeTabDef[] = [
  { id: 'tools', icon: '🛠️', bn: 'টুলস', en: 'Tools', descBn: 'PDF, ছবি ও হিসাবের টুল', descEn: 'PDF, image & calculator tools', href: '/tools' },
  { id: 'store', icon: '🛒', bn: 'স্টোর', en: 'Store', descBn: 'নোট ও প্রশ্নব্যাংক PDF', descEn: 'Notes & question bank PDFs', href: '/store' },
  { id: 'jobs', icon: '💼', bn: 'চাকরি প্রস্তুতি', en: 'Job Preparation', descBn: 'চাকরির পরীক্ষার প্রস্তুতি', descEn: 'Job exam preparation', href: '/jobs' },
  { id: 'admissions', icon: '🎓', bn: 'ভর্তি প্রস্তুতি', en: 'Admission Preparation', descBn: 'ভর্তি পরীক্ষার প্রস্তুতি', descEn: 'Admission test preparation', href: '/admissions' },
  { id: 'dictionary', icon: '📖', bn: 'World Dictionary', en: 'World Dictionary', descBn: 'ইংরেজি শব্দের বাংলা অর্থ', descEn: 'English to Bangla meanings', href: '/dictionary' },
  { id: 'academy', icon: '🗣️', bn: 'Language Academy', en: 'Language Academy', descBn: 'স্পোকেন ইংলিশ ধাপে ধাপে', descEn: 'Spoken English step by step', href: '/english-course' },
  { id: 'question-maker', icon: '📝', bn: 'প্রশ্নপত্র তৈরি', en: 'Question Maker', descBn: 'প্রশ্নপত্র তৈরি করুন', descEn: 'Create question papers', href: '/question-maker' },
  { id: 'education', icon: '📚', bn: 'লাইব্রেরি', en: 'Library', descBn: 'বই, পাঠ ও বিষয়', descEn: 'Books, lessons & subjects', href: '/library' },
  { id: 'news', icon: '📰', bn: 'খবর', en: 'News', descBn: 'শিক্ষা ও পরীক্ষার খবর', descEn: 'Education & exam news', href: '/news' },
  { id: 'opportunities', icon: '🌟', bn: 'সুযোগ কেন্দ্র', en: 'Opportunity Hub', descBn: 'বৃত্তি, চাকরি ও সুযোগ', descEn: 'Scholarships, jobs & more', href: '/opportunities' },
  { id: 'services', icon: '🤖', bn: 'AI ও সেবা', en: 'AI & Services', descBn: 'AI সহায়ক ও দৈনন্দিন সেবা', descEn: 'AI assistant & everyday services', href: '/services' },
];

/** Pure arrow-key navigation over the tab list (wrap-around). */
export function getNextTabId(tabs: HomeTabDef[], currentId: HomeTabId, direction: 1 | -1): HomeTabId {
  const idx = tabs.findIndex((tab) => tab.id === currentId);
  const at = idx === -1 ? 0 : idx;
  return tabs[(at + direction + tabs.length) % tabs.length].id;
}


// Line icons (22 Dec 2026 list: emoji -> line icon). Simple stroke
// SVGs, currentColor, aria-hidden; no icon library dependency.
const TAB_ICON_PATHS: Record<HomeTabId, string> = {
  tools: 'M14.7 6.3a4.5 4.5 0 0 0-6 6L3 18l3 3 5.7-5.7a4.5 4.5 0 0 0 6-6L14 13l-3-3 3.7-3.7z',
  store: 'M3 4h2l2.4 12.2A2 2 0 0 0 9.4 18h8.9a2 2 0 0 0 2-1.6L22 8H6M9 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm9 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
  jobs: 'M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8zm6-2V5a3 3 0 0 1 3-3h0a3 3 0 0 1 3 3v1M3 13h18',
  admissions: 'M12 4L2 9l10 5 10-5-10-5zm-6 7.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5M22 9v5',
  dictionary: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4H6.5A2.5 2.5 0 0 0 4 6.5v13zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5',
  academy: 'M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.5 0-3-.4-4.2-1.1L3 20l1.1-5.3A8.5 8.5 0 1 1 21 11.5z',
  'question-maker': 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z',
  education: 'M2 5.5A2.5 2.5 0 0 1 4.5 3H11v18H4.5A2.5 2.5 0 0 0 2 23.5v-18zM22 5.5A2.5 2.5 0 0 0 19.5 3H13v18h6.5A2.5 2.5 0 0 1 22 23.5v-18z',
  news: 'M4 22h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v16a2 2 0 0 1-4 0V9M8 7h8M8 11h8M8 15h5',
  opportunities: 'M12 3l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9 6.6 19.8l1.1-6.1L3.2 9.4l6.1-.8L12 3z',
  services: 'M12 8V4M8 4h8M5 10h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM9 15h.01M15 15h.01',
};
function TabIcon({ id }: { id: HomeTabId }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={TAB_ICON_PATHS[id]} />
    </svg>
  );
}

export default function HomeTabs(props: {
  tabs: HomeTabDef[];
  activeId?: HomeTabId;
  onActiveChange?: (id: HomeTabId) => void;
  panels?: Record<HomeTabId, ReactNode>;
}) {
  const { t } = useLanguage();
  const { tabs } = props;
  // Redesign preview 22 Dec 2026: cards go straight to their own
  // page — no tab panel (extra click removed).
  return (
    <section className="ev-home-tabs" aria-label={t({ bn: 'Eduvelto-র সব সেবা', en: "All of Eduvelto's services" })}>
      <div className="ev-rd-head">
        <h2>{t({ bn: 'সবকিছু এক জায়গায়', en: 'Everything in one place' })}</h2>
      </div>
      <p className="ev-rd-sub">
        {t({
          bn: 'কার্ডে ক্লিক করলেই সরাসরি সেই পেজে যাবেন।',
          en: 'Click a card to go straight to that page.',
        })}
      </p>
      <nav className="ev-home-tabbar" aria-label={t({ bn: 'প্রধান বিভাগ', en: 'Main sections' })}>
        {tabs.map((tab) => (
          <Link key={tab.id} to={tab.href} className="ev-home-tab" style={{ textDecoration: 'none' }}>
            <span className="ev-home-tab-icon" aria-hidden="true"><TabIcon id={tab.id} /></span>
            <span className="ev-home-tab-title">{t({ bn: tab.bn, en: tab.en })}</span>
            <span className="ev-home-tab-desc">{t({ bn: tab.descBn, en: tab.descEn })}</span>
          </Link>
        ))}
      </nav>
    </section>
  );
}
