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
            <span className="ev-home-tab-icon" aria-hidden="true">{tab.icon}</span>
            <span className="ev-home-tab-title">{t({ bn: tab.bn, en: tab.en })}</span>
            <span className="ev-home-tab-desc">{t({ bn: tab.descBn, en: tab.descEn })}</span>
          </Link>
        ))}
      </nav>
    </section>
  );
}
