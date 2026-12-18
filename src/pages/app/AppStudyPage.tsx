// Eduvelto app — Study screen (Phase 3.5 pilot, 18 Dec 2026).
//
// Simple reuse links into the existing online study surfaces
// (website study hub, class study, library, guides, English
// course). Online-only by design: study content lives on
// eduvelto.com, nothing is bundled or cached here. The /app family
// is robots-disallowed and carries the noindex fallback SEO.
//
// Bangla-aware (Phase 3.6 batch D–G): the app shell itself stays
// English (enforceAppEnglish), but the study surfaces it links OUT
// to follow the user's saved website language — a Bangla reader
// lands on /bn/... with Bangla labels instead of being forced into
// /en/... . The saved choice lives in localStorage
// ('eduvelto-language', LanguageContext STORAGE_KEY) and is NOT
// overwritten by the app, so reading it here is safe. No saved
// choice (or SSR) defaults to English, matching the site default.

import { useState } from 'react';

export type AppStudyLang = 'bn' | 'en';

/** Saved website language for outbound study links. */
export function appStudyLang(
  storage: Pick<Storage, 'getItem'> | null =
    typeof window === 'undefined' ? null : window.localStorage,
): AppStudyLang {
  try {
    return storage?.getItem('eduvelto-language') === 'bn' ? 'bn' : 'en';
  } catch {
    return 'en';
  }
}

const LINKS: Array<{
  path: string;
  label: Record<AppStudyLang, string>;
  desc: Record<AppStudyLang, string>;
}> = [
  { path: '/study', label: { en: 'Study hub', bn: 'পড়াশোনার হাব' }, desc: { en: 'Class study, books, guides and English — one starting point.', bn: 'শ্রেণির পড়া, বই, গাইড আর ইংরেজি — এক জায়গা থেকে শুরু।' } },
  { path: '/class', label: { en: 'Study by class', bn: 'শ্রেণি অনুযায়ী পড়ুন' }, desc: { en: 'Pick your class level and start reading.', bn: 'নিজের শ্রেণি বেছে পড়া শুরু করুন।' } },
  { path: '/library', label: { en: 'Digital Library', bn: 'ডিজিটাল লাইব্রেরি' }, desc: { en: 'Read books by class and subject.', bn: 'শ্রেণি ও বিষয় অনুযায়ী বই পড়ুন।' } },
  { path: '/guides', label: { en: 'Study Guides', bn: 'স্টাডি গাইড' }, desc: { en: 'In-depth guides by topic.', bn: 'বিষয়ভিত্তিক বিস্তারিত গাইড।' } },
  { path: '/learn', label: { en: 'Lessons and Guides', bn: 'পাঠ ও গাইড' }, desc: { en: 'Preparation guides and lessons.', bn: 'প্রস্তুতির গাইড আর পাঠ।' } },
  { path: '/english-course', label: { en: 'English Course', bn: 'ইংরেজি কোর্স' }, desc: { en: 'Learn and practise English step by step.', bn: 'ধাপে ধাপে ইংরেজি শিখুন ও অনুশীলন করুন।' } },
  { path: '/dictionary', label: { en: 'Dictionary', bn: 'অভিধান' }, desc: { en: 'Word meanings, pronunciation and examples.', bn: 'শব্দের অর্থ, উচ্চারণ আর উদাহরণ।' } },
  { path: '/learn/practice', label: { en: 'Chapter Practice', bn: 'অধ্যায়ভিত্তিক অনুশীলন' }, desc: { en: 'Practise chapter by chapter with explanations.', bn: 'ব্যাখ্যাসহ অধ্যায় ধরে অনুশীলন করুন।' } },
  { path: '/exam', label: { en: 'Exams', bn: 'পরীক্ষা' }, desc: { en: 'Model tests and MCQ exams — log in to take an exam.', bn: 'মডেল টেস্ট আর MCQ পরীক্ষা — পরীক্ষা দিতে লগইন করুন।' } },
  { path: '/question-maker', label: { en: 'Question Maker', bn: 'Question Maker' }, desc: { en: 'Build chapter-wise question papers.', bn: 'অধ্যায়ভিত্তিক প্রশ্নপত্র বানান।' } },
];

export default function AppStudyPage() {
  const [lang] = useState<AppStudyLang>(() => appStudyLang());
  return (
    <main style={{ maxWidth: 480, margin: '0 auto', padding: '20px 16px 96px' }}>
      <h1 style={{ fontSize: 24, fontWeight: 800, margin: '0 0 8px', color: '#0f172a' }}>
        {lang === 'bn' ? 'পড়াশোনা' : 'Study'}
      </h1>
      <p style={{ margin: '0 0 18px', fontSize: 14, lineHeight: 1.7, color: '#475569' }}>
        {lang === 'bn'
          ? 'Learn Without Limits, Grow Beyond Horizons. পড়াশোনার পেজগুলো Eduvelto-তে অনলাইনে খোলে — পড়তে ইন্টারনেট সংযোগ লাগবে।'
          : 'Learn Without Limits, Grow Beyond Horizons. Study pages open online on Eduvelto — an internet connection is needed to read them.'}
      </p>
      <div style={{ display: 'grid', gap: 12 }}>
        {LINKS.map((link) => (
          <a
            key={link.path}
            href={`/${lang}${link.path}`}
            style={{
              display: 'block',
              padding: '14px 16px',
              borderRadius: 16,
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              textDecoration: 'none',
            }}
          >
            <span style={{ display: 'block', fontWeight: 800, fontSize: 16, color: '#0a3d2c' }}>
              {link.label[lang]}
            </span>
            <span style={{ display: 'block', marginTop: 4, fontSize: 13, lineHeight: 1.6, color: '#475569' }}>
              {link.desc[lang]}
            </span>
          </a>
        ))}
      </div>
    </main>
  );
}
