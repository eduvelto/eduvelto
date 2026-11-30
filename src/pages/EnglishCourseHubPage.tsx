// Eduvelto — English Course hub (Worker C, 30 Nov 2026).
//
// Public, static data only (src/lib/englishCourse.ts) — zero
// Firestore reads, no login. Only Level 1 is complete; Levels
// 2–5 are shown as outlines with an honest "coming soon" label
// and NO fake content. Route (central integration):
// /english-course under /:lang.

import { Link } from 'react-router-dom';
import { PageShell } from '../components/PageShell';
import { Breadcrumb } from '../components/Breadcrumb';
import { Card, Chip, LinkButton } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';
import { COURSE_HUB_PATH, COURSE_LEVELS, LEVEL1_LESSONS } from '../lib/englishCourse';

export default function EnglishCourseHubPage() {
  const { lang } = useLanguage();
  const totalMinutes = LEVEL1_LESSONS.reduce((s, l) => s + l.minutes, 0);
  return (
    <PageShell titleBn="ইংরেজি কোর্স" titleEn="English Course" wide maxWidth={960}>
      <Breadcrumb items={[{ label: lang === 'bn' ? 'ইংরেজি কোর্স' : 'English Course' }]} />
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 20px', fontSize: 15, lineHeight: 1.7 }}>
        {lang === 'bn'
          ? 'একদম শুরু থেকে ইংরেজি শেখার ৫ স্তরের কোর্স — বাংলায় ব্যাখ্যা, ইংরেজি উদাহরণ ও অনুশীলনসহ। লেভেল ১ (বেসিক) সম্পূর্ণ প্রস্তুত; লেভেল ২–৫-এর রূপরেখা ও পাঠের তালিকা দেওয়া আছে, পাঠের বিষয়বস্তু এখনো তৈরি হয়নি।'
          : 'A 5-level English course from the very start — Bangla explanations with English examples and practice. Level 1 (Basic) is complete; Levels 2–5 show their outline and lesson lists, and their lesson content is not written yet.'}
      </p>
      <p style={{ color: 'var(--muted)', margin: '0 0 24px', fontSize: 14 }}>
        {lang === 'bn'
          ? `লেভেল ১: ${LEVEL1_LESSONS.length}টি পাঠ · মোট প্রায় ${totalMinutes} মিনিট · ছবি বর্ণনা, ১৪ দিনের বলার চ্যালেঞ্জ ও ২০ প্রশ্নের পরীক্ষা সহ।`
          : `Level 1: ${LEVEL1_LESSONS.length} lessons · about ${totalMinutes} minutes in total · with picture description, a 14-day speaking challenge and a 20-question exam.`}
      </p>
      <div style={{ display: 'grid', gap: 12 }}>
        {COURSE_LEVELS.map((level) => (
          <Card key={level.slug}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 17 }}>
                <Link to={level.path}>{lang === 'bn' ? level.titleBn : level.titleEn}</Link>
              </span>
              {level.status === 'complete' ? (
                <Chip tone="blue">{lang === 'bn' ? 'সম্পূর্ণ' : 'Complete'}</Chip>
              ) : (
                <Chip tone="outline">{lang === 'bn' ? 'শীঘ্রই আসছে' : 'Coming soon'}</Chip>
              )}
            </div>
            <p style={{ margin: '0 0 8px', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
              {lang === 'bn' ? level.summaryBn : level.summaryEn}
            </p>
            <p style={{ margin: 0, color: 'var(--muted)', fontSize: 14 }}>
              {lang === 'bn'
                ? `${level.lessonTitlesBn.length}টি পাঠ: ${level.lessonTitlesBn.slice(0, 3).join(' · ')} …`
                : `${level.lessonTitlesEn.length} lessons: ${level.lessonTitlesEn.slice(0, 3).join(' · ')} …`}
            </p>
          </Card>
        ))}
      </div>
      <div style={{ marginTop: 24 }}>
        <LinkButton to="/english-course/level-1" variant="primary">
          {lang === 'bn' ? 'লেভেল ১ শুরু করুন' : 'Start Level 1'}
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
