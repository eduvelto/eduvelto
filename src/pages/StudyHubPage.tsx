// Eduvelto — Study hub pilot (Phase 3.5, 18 Dec 2026).
//
// One entry point that reuses the EXISTING study surfaces — class
// levels (src/lib/classLevels.ts), the public guide metadata
// (src/lib/publicGuideMeta.ts, light half only), the library and the
// English course. No new content system, no Firestore reads, no
// counts. A section renders only when its data is non-empty, so the
// hub can never show an empty shelf. Reading/studying itself stays
// behind the existing pages' own rules.

import { Link } from '../components/LangLink';
import { PageShell } from '../components/PageShell';
import { Card } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';
import { CLASS_LEVELS } from '../lib/classLevels';
import { PUBLIC_GUIDE_META } from '../lib/publicGuideMeta';

const HUB_LINKS = [
  {
    to: '/library',
    bn: 'ডিজিটাল লাইব্রেরি',
    en: 'Digital Library',
    descBn: 'বই পড়ুন শ্রেণি ও বিষয় অনুযায়ী।',
    descEn: 'Read books by class and subject.',
  },
  {
    to: '/learn',
    bn: 'পাঠ ও গাইড',
    en: 'Lessons and Guides',
    descBn: 'প্রস্তুতি গাইড ও পাঠ এক জায়গায়।',
    descEn: 'Preparation guides and lessons in one place.',
  },
  {
    to: '/guides',
    bn: 'স্টাডি গাইড',
    en: 'Study Guides',
    descBn: 'বিষয়ভিত্তিক বিস্তারিত পড়ার গাইড।',
    descEn: 'In-depth study guides by topic.',
  },
  {
    to: '/english-course',
    bn: 'ইংরেজি কোর্স',
    en: 'English Course',
    descBn: 'ধাপে ধাপে ইংরেজি শেখা ও অনুশীলন।',
    descEn: 'Learn and practise English step by step.',
  },
  {
    to: '/learn/practice',
    bn: 'অধ্যায়ভিত্তিক অনুশীলন',
    en: 'Chapter Practice',
    descBn: 'অধ্যায় অনুযায়ী অনুশীলন — লগইন করে উত্তর দিন, সঠিক উত্তর ও ব্যাখ্যা দেখুন।',
    descEn: 'Practise chapter by chapter — sign in to answer and see the correct answer and explanation.',
  },
  {
    to: '/exam',
    bn: 'পরীক্ষা',
    en: 'Exams',
    descBn: 'মডেল টেস্ট ও MCQ পরীক্ষা — লগইন করে পরীক্ষা দিন।',
    descEn: 'Model tests and MCQ exams — log in to take an exam.',
  },
  {
    to: '/question-maker',
    bn: 'প্রশ্নপত্র তৈরি',
    en: 'Question Maker',
    descBn: 'শিক্ষক ও কোচিংয়ের জন্য অধ্যায়ভিত্তিক প্রশ্নপত্র বানান।',
    descEn: 'Build chapter-wise question papers for teachers and coaching.',
  },
  {
    to: '/dictionary',
    bn: 'ডিকশনারি',
    en: 'Dictionary',
    descBn: 'শব্দের অর্থ, উচ্চারণ ও উদাহরণ।',
    descEn: 'Word meanings, pronunciation and examples.',
  },
];

export default function StudyHubPage() {
  const { lang, t } = useLanguage();
  const guides = PUBLIC_GUIDE_META.filter(
    (g) => g.path.startsWith('/guides/') && (g.descriptionBn || g.descriptionEn),
  ).slice(0, 6);
  const lessons = PUBLIC_GUIDE_META.filter((g) => g.path.startsWith('/learn/')).slice(0, 6);

  return (
    <PageShell titleBn="পড়াশোনা" titleEn="Study" wide maxWidth={1240}>
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 20px', fontSize: 15, lineHeight: 1.7 }}>
        {t({
          bn: 'সীমা ছাড়িয়ে শিখুন, দিগন্ত পেরিয়ে এগিয়ে যান। শ্রেণিভিত্তিক পড়াশোনা, বই, গাইড আর ইংরেজি কোর্স — Eduvelto-র পড়ার সব জায়গা এখান থেকে শুরু করুন, সম্পূর্ণ বিনামূল্যে।',
          en: 'Learn Without Limits, Grow Beyond Horizons. Start here for class-wise study, books, guides and the English course — every Eduvelto study surface in one place, completely free.',
        })}
      </p>

      {CLASS_LEVELS.length > 0 ? (
        <>
          <h2 style={{ fontSize: 19, margin: '0 0 12px', color: 'var(--heading)' }}>
            {t({ bn: 'শ্রেণি অনুযায়ী পড়ুন', en: 'Study by class' })}
          </h2>
          <div style={{ display: 'grid', gap: 12, marginBottom: 24 }}>
            {CLASS_LEVELS.map((level) => (
              <Card key={level.slug}>
                <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 17 }}>
                  <Link to={`/class/${level.slug}`} style={{ fontWeight: 700 }}>
                    {lang === 'bn' ? level.bn : level.en}
                  </Link>
                </div>
                <p style={{ margin: '8px 0 0', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
                  {lang === 'bn' ? level.tagBn : level.tagEn}
                </p>
              </Card>
            ))}
          </div>
        </>
      ) : null}

      <h2 style={{ fontSize: 19, margin: '0 0 12px', color: 'var(--heading)' }}>
        {t({ bn: 'পড়ার জায়গা', en: 'Study places' })}
      </h2>
      <div style={{ display: 'grid', gap: 12, marginBottom: 24 }}>
        {HUB_LINKS.map((hub) => (
          <Card key={hub.to}>
            <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 17 }}>
              <Link to={hub.to} style={{ fontWeight: 700 }}>
                {lang === 'bn' ? hub.bn : hub.en}
              </Link>
            </div>
            <p style={{ margin: '8px 0 0', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
              {lang === 'bn' ? hub.descBn : hub.descEn}
            </p>
          </Card>
        ))}
      </div>

      {guides.length > 0 ? (
        <>
          <h2 style={{ fontSize: 19, margin: '0 0 12px', color: 'var(--heading)' }}>
            {t({ bn: 'স্টাডি গাইড থেকে শুরু করুন', en: 'Start with a study guide' })}
          </h2>
          <div style={{ display: 'grid', gap: 12, marginBottom: 24 }}>
            {guides.map((guide) => (
              <Card key={guide.slug}>
                <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 17 }}>
                  <Link to={guide.path} style={{ fontWeight: 700 }}>
                    {lang === 'bn' ? guide.titleBn : guide.titleEn}
                  </Link>
                </div>
                <p style={{ margin: '8px 0 0', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
                  {lang === 'bn' ? guide.descriptionBn : guide.descriptionEn}
                </p>
              </Card>
            ))}
          </div>
        </>
      ) : null}

      {lessons.length > 0 ? (
        <>
          <h2 style={{ fontSize: 19, margin: '0 0 12px', color: 'var(--heading)' }}>
            {t({ bn: 'পাঠ ও প্রস্তুতি গাইড', en: 'Lessons and preparation guides' })}
          </h2>
          <div style={{ display: 'grid', gap: 12 }}>
            {lessons.map((guide) => (
              <Card key={guide.slug}>
                <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 17 }}>
                  <Link to={guide.path} style={{ fontWeight: 700 }}>
                    {lang === 'bn' ? guide.titleBn : guide.titleEn}
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </>
      ) : null}
    </PageShell>
  );
}
