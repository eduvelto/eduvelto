// Eduvelto — English Course hub (Worker C, 30 Nov 2026; Day 3, 1 Dec 2026;
// AdSense fix, 1 Dec 2026: only complete levels are shown —
// unbuilt levels are not displayed and their routes redirect here).
//
// Public, static data only (src/lib/englishCourse.ts) — zero
// Firestore reads, no login. Levels 1–2 are complete. Route
// (central integration): /english-course under /:lang.

import { Link } from 'react-router-dom';
import { PageShell } from '../components/PageShell';
import { Breadcrumb } from '../components/Breadcrumb';
import { Card, Chip, LinkButton } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';
import {
  COURSE_HUB_PATH,
  COURSE_LEVELS,
  ENGLISH_COURSE_CERTIFICATE_PATH,
  ENGLISH_COURSE_GRAMMAR_PATH,
  LEVEL1_LESSONS,
  LEVEL2_LESSONS,
} from '../lib/englishCourse';

export default function EnglishCourseHubPage() {
  const { lang } = useLanguage();
  const totalMinutes = LEVEL1_LESSONS.reduce((s, l) => s + l.minutes, 0);
  const totalMinutesL2 = LEVEL2_LESSONS.reduce((s, l) => s + l.minutes, 0);
  return (
    <PageShell titleBn="ইংরেজি কোর্স" titleEn="English Course" wide maxWidth={960}>
      <Breadcrumb items={[{ label: lang === 'bn' ? 'ইংরেজি কোর্স' : 'English Course' }]} />
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 20px', fontSize: 15, lineHeight: 1.7 }}>
        {lang === 'bn'
          ? 'একদম শুরু থেকে ইংরেজি শেখার কোর্স — বাংলায় ব্যাখ্যা, ইংরেজি উদাহরণ ও অনুশীলনসহ। লেভেল ১ (বেসিক) ও লেভেল ২ (এলিমেন্টারি) সম্পূর্ণ প্রস্তুত — প্রতিটিতে আসল সংলাপ, বলার মিশন ও পরীক্ষা আছে।'
          : 'An English course from the very start — Bangla explanations with English examples and practice. Level 1 (Basic) and Level 2 (Elementary) are complete — each with real dialogues, speaking missions and an exam.'}
      </p>
      <p style={{ color: 'var(--muted)', margin: '0 0 24px', fontSize: 14 }}>
        {lang === 'bn'
          ? `লেভেল ১: মোট প্রায় ${totalMinutes} মিনিট · ছবি বর্ণনা, ১৪ দিনের বলার চ্যালেঞ্জ ও ২০ প্রশ্নের পরীক্ষা সহ। লেভেল ২: মোট প্রায় ${totalMinutesL2} মিনিট · আসল সংলাপ, বলার মিশন ও ২০ প্রশ্নের পরীক্ষা সহ।`
          : `Level 1: about ${totalMinutes} minutes in total · with picture description, a 14-day speaking challenge and a 20-question exam. Level 2: about ${totalMinutesL2} minutes in total · with real dialogues, speaking missions and a 20-question exam.`}
      </p>
      <div style={{ display: 'grid', gap: 12 }}>
        {COURSE_LEVELS.filter((level) => level.status === 'complete').map((level) => (
          <Card key={level.slug}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 17 }}>
                <Link to={level.path}>{lang === 'bn' ? level.titleBn : level.titleEn}</Link>
              </span>
              <Chip tone="blue">{lang === 'bn' ? 'সম্পূর্ণ' : 'Complete'}</Chip>
            </div>
            <p style={{ margin: '0 0 8px', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
              {lang === 'bn' ? level.summaryBn : level.summaryEn}
            </p>
            <p style={{ margin: 0, color: 'var(--muted)', fontSize: 14 }}>
              {lang === 'bn'
                ? `পাঠ: ${level.lessonTitlesBn.slice(0, 3).join(' · ')} …`
                : `Lessons: ${level.lessonTitlesEn.slice(0, 3).join(' · ')} …`}
            </p>
          </Card>
        ))}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 24 }}>
        <LinkButton to="/english-course/level-1" variant="primary">
          {lang === 'bn' ? 'লেভেল ১ শুরু করুন' : 'Start Level 1'}
        </LinkButton>
        <LinkButton to="/english-course/level-2" variant="outline">
          {lang === 'bn' ? 'লেভেল ২' : 'Level 2'}
        </LinkButton>
        <LinkButton to="/english-course/speak" variant="primary">
          {lang === 'bn' ? 'খেলে শিখুন — Eduvelto Speak' : 'Learn by playing — Eduvelto Speak'}
        </LinkButton>
        <LinkButton to={ENGLISH_COURSE_GRAMMAR_PATH} variant="outline">
          {lang === 'bn' ? 'ব্যাকরণ' : 'Grammar'}
        </LinkButton>
        <LinkButton to={ENGLISH_COURSE_CERTIFICATE_PATH} variant="outline">
          {lang === 'bn' ? 'সার্টিফিকেট' : 'Certificate'}
        </LinkButton>
      </div>
      <p style={{ fontSize: 14, lineHeight: 1.7, marginTop: 16 }}>
        {lang === 'bn' ? 'আরও দেখুন: ' : 'See also: '}
        <Link to="/learn/english-grammar-basics">
          {lang === 'bn' ? 'ইংরেজি ব্যাকরণের মৌলিক বিষয়' : 'English grammar basics'}
        </Link>
        {' · '}
        <Link to="/learn/spoken-english-practice">
          {lang === 'bn' ? 'ইংরেজিতে কথা বলার অনুশীলন' : 'Spoken English practice'}
        </Link>
      </p>
    </PageShell>
  );
}

// Re-exported so the test can assert the hub path constant matches.
export { COURSE_HUB_PATH };
