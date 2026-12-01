// Eduvelto — English Course level page (Worker C, 30 Nov 2026; Day 3, 1 Dec 2026).
//
// One explicit route per level (see App.tsx integration note):
// /english-course/level-<n>, chosen by the `level` prop — never
// by a raw URL slug. Levels 1–2 list their 12 full lessons plus
// exam links (Level 1 also has picture-description and the
// 14-day challenge). Levels 3–5 list lesson TITLES ONLY with an
// honest "coming soon" note — no lesson content exists for them
// and none is faked.

import { Link } from 'react-router-dom';
import { PageShell, EmptyState } from '../components/PageShell';
import { Breadcrumb } from '../components/Breadcrumb';
import { AlertBox, Card, Chip, LinkButton } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';
import {
  LEVEL1_CHALLENGES_PATH,
  LEVEL1_EXAM,
  LEVEL1_EXAM_PATH,
  LEVEL1_LESSONS,
  LEVEL1_PICTURE_PATH,
  LEVEL2_EXAM,
  LEVEL2_EXAM_PATH,
  LEVEL2_LESSONS,
  courseLevelBySlug,
} from '../lib/englishCourse';

export default function EnglishCourseLevelPage({ level }: { level: string }) {
  const { lang } = useLanguage();
  const data = courseLevelBySlug(level);
  if (!data) {
    return (
      <PageShell titleBn="পাতা পাওয়া যায়নি" titleEn="Page not found">
        <EmptyState bn="এই ঠিকানায় কোনো লেভেল নেই।" en="There is no level at this address." />
        <LinkButton to="/english-course" variant="primary">
          {lang === 'bn' ? 'ইংরেজি কোর্স' : 'English Course'}
        </LinkButton>
      </PageShell>
    );
  }
  const isL1 = data.level === 1;
  const isL2 = data.level === 2;
  const complete = isL1 || isL2;
  const lessons = isL1 ? LEVEL1_LESSONS : isL2 ? LEVEL2_LESSONS : [];
  const exam = isL1 ? LEVEL1_EXAM : LEVEL2_EXAM;
  const examPath = isL1 ? LEVEL1_EXAM_PATH : LEVEL2_EXAM_PATH;
  const titles = lang === 'bn' ? data.lessonTitlesBn : data.lessonTitlesEn;
  return (
    <PageShell titleBn={data.titleBn} titleEn={data.titleEn} wide maxWidth={960}>
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'ইংরেজি কোর্স' : 'English Course', to: '/english-course' },
          { label: data.titleBn },
        ]}
      />
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 16px', fontSize: 15, lineHeight: 1.7 }}>
        {lang === 'bn' ? data.summaryBn : data.summaryEn}
      </p>
      {complete ? (
        <>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
            {isL1 ? (
              <>
                <LinkButton to={LEVEL1_PICTURE_PATH} variant="outline">
                  {lang === 'bn' ? `ছবি বর্ণনা` : `Picture description`}
                </LinkButton>
                <LinkButton to={LEVEL1_CHALLENGES_PATH} variant="outline">
                  {lang === 'bn' ? '১৪ দিনের বলার চ্যালেঞ্জ' : '14-day speaking challenge'}
                </LinkButton>
              </>
            ) : null}
            <LinkButton to={examPath} variant="primary">
              {lang === 'bn'
                ? `লেভেল ${isL1 ? '১' : '২'} পরীক্ষা (${exam.length}টি প্রশ্ন)`
                : `Level ${isL1 ? 1 : 2} exam (${exam.length} questions)`}
            </LinkButton>
            <LinkButton to="/english-course/certificate" variant="outline">
              {lang === 'bn' ? 'সার্টিফিকেট' : 'Certificate'}
            </LinkButton>
          </div>
          <h2 style={{ fontSize: 19, margin: '0 0 12px', color: 'var(--heading)' }}>
            {lang === 'bn' ? 'পাঠসমূহ' : 'Lessons'}
          </h2>
          <div style={{ display: 'grid', gap: 12 }}>
            {lessons.map((lesson) => (
              <Card key={lesson.slug}>
                <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 17 }}>
                  <Link to={lesson.path}>
                    {lesson.order}. {lang === 'bn' ? lesson.titleBn : lesson.titleEn}
                  </Link>
                </div>
                <p style={{ margin: '8px 0 0', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
                  {lang === 'bn' ? lesson.summaryBn : lesson.summaryEn}
                </p>
                <p style={{ margin: '6px 0 0', color: 'var(--muted)', fontSize: 13 }}>
                  {lang === 'bn' ? `প্রায় ${lesson.minutes} মিনিট` : `About ${lesson.minutes} minutes`}
                </p>
              </Card>
            ))}
          </div>
        </>
      ) : (
        <>
          <AlertBox tone="info">
            {lang === 'bn'
              ? 'এই লেভেলের পাঠের বিষয়বস্তু এখনো তৈরি হয়নি। নিচে শুধু পাঠের তালিকা দেওয়া আছে — লেভেল ১ ও ২ শেষ করে অপেক্ষা করুন।'
              : 'This level’s lesson content is not written yet. Only the lesson list is shown below — finish Levels 1 and 2 and wait for the next levels.'}
          </AlertBox>
          <h2 style={{ fontSize: 19, margin: '20px 0 12px', color: 'var(--heading)' }}>
            {lang === 'bn' ? 'পাঠের তালিকা (শুধু শিরোনাম)' : 'Lesson list (titles only)'}
          </h2>
          <div style={{ display: 'grid', gap: 12 }}>
            {titles.map((title, i) => (
              <Card key={title}>
                <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 16 }}>
                  {i + 1}. {title}
                </div>
                <p style={{ margin: '6px 0 0', color: 'var(--muted)', fontSize: 14 }}>
                  <Chip tone="outline">{lang === 'bn' ? 'শীঘ্রই আসছে' : 'Coming soon'}</Chip>
                </p>
              </Card>
            ))}
          </div>
          <div style={{ marginTop: 24 }}>
            <LinkButton to="/english-course/level-1" variant="primary">
              {lang === 'bn' ? 'লেভেল ১-এ ফিরে যান' : 'Back to Level 1'}
            </LinkButton>
          </div>
        </>
      )}
    </PageShell>
  );
}
