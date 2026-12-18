// Eduvelto — Education Ecosystem cross-links (Phase 3.6 batch 1,
// 18 Dec 2026).
//
// One shared strip so every study surface (class, library, learn,
// guides, exam, question maker, dictionary) points at the others
// instead of being a dead end. Static links only — no Firestore, no
// counts, no new content. Reading/exam pages keep their own login
// rules; this strip only links to their public entry points.

import { Link } from './LangLink';
import { useLanguage } from '../i18n/LanguageContext';

export const STUDY_ECOSYSTEM_LINKS = [
  { to: '/study', bn: 'পড়াশোনা হাব', en: 'Study hub' },
  { to: '/class', bn: 'শ্রেণিভিত্তিক পড়াশোনা', en: 'Study by class' },
  { to: '/library', bn: 'ডিজিটাল লাইব্রেরি', en: 'Digital Library' },
  { to: '/learn/practice', bn: 'অধ্যায়ভিত্তিক অনুশীলন', en: 'Chapter practice' },
  { to: '/exam', bn: 'পরীক্ষা', en: 'Exams' },
  { to: '/question-maker', bn: 'প্রশ্নপত্র তৈরি', en: 'Question Maker' },
  { to: '/learn', bn: 'পাঠ ও গাইড', en: 'Lessons and guides' },
  { to: '/guides', bn: 'স্টাডি গাইড', en: 'Study Guides' },
  { to: '/dictionary', bn: 'ডিকশনারি', en: 'Dictionary' },
  { to: '/english-course', bn: 'ইংরেজি কোর্স', en: 'English Course' },
] as const;

export default function StudyEcosystemLinks({
  exclude = [],
}: {
  /** Paths to omit (usually the current page). */
  exclude?: string[];
}) {
  const { lang, t } = useLanguage();
  const links = STUDY_ECOSYSTEM_LINKS.filter((l) => !exclude.includes(l.to));
  if (links.length === 0) return null;
  return (
    <nav
      aria-label={t({ bn: 'আরও পড়াশোনা', en: 'More study' })}
      style={{ marginTop: 28, borderTop: '1px solid var(--line, #e3e8f0)', paddingTop: 16 }}
    >
      <h2 style={{ fontSize: 17, margin: '0 0 10px', color: 'var(--heading)' }}>
        {t({ bn: 'আরও পড়াশোনা', en: 'More study' })}
      </h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 18px', fontSize: 15, lineHeight: 1.8 }}>
        {links.map((link) => (
          <Link key={link.to} to={link.to} style={{ fontWeight: 600 }}>
            {lang === 'bn' ? link.bn : link.en}
          </Link>
        ))}
      </div>
    </nav>
  );
}
