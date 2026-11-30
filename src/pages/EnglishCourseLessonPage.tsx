// Eduvelto — English Course Level 1 lesson page (Worker C, 30 Nov 2026).
//
// One explicit route per lesson (see App.tsx integration note):
// /english-course/level-1/lesson/<slug>, chosen by the `lesson`
// prop — never by a raw URL slug. Static data only (meta in
// src/lib/englishCourse.ts, bodies in
// src/lib/englishCourseLevel1Bodies.ts) — zero Firestore reads,
// no login. Each lesson: Bangla explanation + English
// explanation, English examples with Bangla meanings, vocabulary
// and a short practice exercise with model answers.

import { Link } from 'react-router-dom';
import { PageShell, EmptyState } from '../components/PageShell';
import { Breadcrumb } from '../components/Breadcrumb';
import { Card, LinkButton } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';
import { LEVEL1_LESSONS, level1LessonBySlug } from '../lib/englishCourse';
import { LEVEL1_LESSON_BODIES } from '../lib/englishCourseLevel1Bodies';

export default function EnglishCourseLessonPage({ lesson }: { lesson: string }) {
  const { lang } = useLanguage();
  const meta = level1LessonBySlug(lesson);
  const body = meta ? LEVEL1_LESSON_BODIES[meta.slug] : undefined;
  if (!meta || !body) {
    return (
      <PageShell titleBn="পাতা পাওয়া যায়নি" titleEn="Page not found">
        <EmptyState bn="এই ঠিকানায় কোনো পাঠ নেই।" en="There is no lesson at this address." />
        <LinkButton to="/english-course/level-1" variant="primary">
          {lang === 'bn' ? 'লেভেল ১' : 'Level 1'}
        </LinkButton>
      </PageShell>
    );
  }
  const idx = LEVEL1_LESSONS.findIndex((l) => l.slug === meta.slug);
  const prev = idx > 0 ? LEVEL1_LESSONS[idx - 1] : undefined;
  const next = idx < LEVEL1_LESSONS.length - 1 ? LEVEL1_LESSONS[idx + 1] : undefined;
  const explanation = lang === 'en' ? body.explanationEn : body.explanationBn;
  return (
    <PageShell titleBn={`${meta.order}. ${meta.titleBn}`} titleEn={`${meta.order}. ${meta.titleEn}`}>
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'ইংরেজি কোর্স' : 'English Course', to: '/english-course' },
          { label: lang === 'bn' ? 'লেভেল ১ — বেসিক' : 'Level 1 — Basic', to: '/english-course/level-1' },
          { label: meta.titleBn },
        ]}
      />
      <p style={{ fontSize: 14, color: 'var(--muted-ivory)', margin: '0 0 16px' }}>
        {lang === 'bn' ? `প্রায় ${meta.minutes} মিনিট · পাঠ ${meta.order} / ${LEVEL1_LESSONS.length}` : `About ${meta.minutes} minutes · Lesson ${meta.order} of ${LEVEL1_LESSONS.length}`}
      </p>
      {explanation.map((p, i) => (
        <p key={i} style={{ fontSize: 16, lineHeight: 1.75 }}>{p}</p>
      ))}

      <h2 style={{ fontSize: 20, margin: '28px 0 12px' }}>
        {lang === 'bn' ? 'উদাহরণ' : 'Examples'}
      </h2>
      <div style={{ display: 'grid', gap: 8 }}>
        {body.examples.map((ex, i) => (
          <Card key={i}>
            <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 16 }}>{ex.en}</div>
            <div style={{ color: 'var(--muted)', fontSize: 14, marginTop: 4 }}>{ex.bn}</div>
          </Card>
        ))}
      </div>

      <h2 style={{ fontSize: 20, margin: '28px 0 12px' }}>
        {lang === 'bn' ? 'শব্দভান্ডার' : 'Vocabulary'}
      </h2>
      <div style={{ display: 'grid', gap: 8 }}>
        {body.vocabulary.map((v, i) => (
          <p key={i} style={{ margin: 0, fontSize: 15, lineHeight: 1.7 }}>
            <strong>{v.en}</strong> — {v.bn}
          </p>
        ))}
      </div>

      <h2 style={{ fontSize: 20, margin: '28px 0 12px' }}>
        {lang === 'bn' ? 'অনুশীলন' : 'Practice'}
      </h2>
      <p style={{ fontSize: 14, color: 'var(--muted)', margin: '0 0 12px' }}>
        {lang === 'bn'
          ? 'প্রতিটি প্রশ্নের উত্তর নিজে বলার চেষ্টা করুন, তারপর নমুনা উত্তরের সঙ্গে মিলিয়ে দেখুন।'
          : 'Try to answer each question yourself first, then check against the model answer.'}
      </p>
      <div style={{ display: 'grid', gap: 12 }}>
        {body.practice.map((item, i) => (
          <Card key={i}>
            <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 15 }}>
              {i + 1}. {lang === 'bn' ? item.questionBn : item.questionEn}
            </div>
            <div style={{ color: 'var(--muted)', fontSize: 14, marginTop: 6, lineHeight: 1.7 }}>
              {lang === 'bn' ? `নমুনা উত্তর: ${item.answerEn}` : `Model answer: ${item.answerEn}`}
              <br />
              <span>{item.answerBn}</span>
            </div>
          </Card>
        ))}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 28 }}>
        {prev ? (
          <LinkButton to={prev.path} variant="outline">
            {lang === 'bn' ? `← ${prev.titleBn}` : `← ${prev.titleEn}`}
          </LinkButton>
        ) : null}
        {next ? (
          <LinkButton to={next.path} variant="primary">
            {lang === 'bn' ? `${next.titleBn} →` : `${next.titleEn} →`}
          </LinkButton>
        ) : (
          <LinkButton to="/english-course/level-1/exam" variant="primary">
            {lang === 'bn' ? 'লেভেল ১ পরীক্ষা দিন →' : 'Take the Level 1 exam →'}
          </LinkButton>
        )}
      </div>
      <p style={{ fontSize: 14, lineHeight: 1.7, marginTop: 16 }}>
        <Link to="/english-course/level-1">
          {lang === 'bn' ? 'লেভেল ১-এর সব পাঠ' : 'All Level 1 lessons'}
        </Link>
      </p>
    </PageShell>
  );
}
