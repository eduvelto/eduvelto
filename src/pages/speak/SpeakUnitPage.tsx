// Eduvelto Speak — unit page (1 Dec 2026).
//
// One unit's lessons in order, with the same lock rule as the
// path hub (a lesson unlocks when the previous one is complete).

import { useState } from 'react';
import { Link } from '../../components/LangLink';
import { PageShell, EmptyState } from '../../components/PageShell';
import { Breadcrumb } from '../../components/Breadcrumb';
import { Card, LinkButton } from '../../components/ui';
import { useLanguage } from '../../i18n/LanguageContext';
import { speakLessonLocked, speakUnitBySlug } from '../../lib/speakCourse';
import { loadSpeakState } from '../../lib/speakProgress';
import MithuMascot from '../../components/speak/MithuMascot';

export default function SpeakUnitPage({ unit: unitSlug }: { unit: string }) {
  const { lang } = useLanguage();
  const [state] = useState(() => loadSpeakState());
  const unit = speakUnitBySlug(unitSlug);

  if (!unit) {
    return (
      <PageShell titleBn="পাতা পাওয়া যায়নি" titleEn="Page not found">
        <EmptyState bn="এই ঠিকানায় কোনো ইউনিট নেই।" en="There is no unit at this address." />
        <LinkButton to="/english-course" variant="primary">
          {lang === 'bn' ? 'Eduvelto Speak' : 'Eduvelto Speak'}
        </LinkButton>
      </PageShell>
    );
  }

  const doneCount = unit.lessons.filter((l) => state.completedLessons.includes(l.id)).length;
  const allDone = doneCount === unit.lessons.length;
  return (
    <PageShell
      titleBn={`ইউনিট ${unit.order} · ${unit.titleBn}`}
      titleEn={`Unit ${unit.order} · ${unit.titleEn}`}
      wide
      maxWidth={960}
    >
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'ইংরেজি কোর্স' : 'English Course', to: '/english-course' },
          { label: 'Eduvelto Speak', to: '/english-course' },
          { label: lang === 'bn' ? unit.titleBn : unit.titleEn },
        ]}
      />
      <div style={{ display: 'flex', gap: 16, alignItems: 'center', margin: '8px 0 20px', flexWrap: 'wrap' }}>
        <MithuMascot mood="happy" size={80} />
        <p style={{ flex: 1, minWidth: 220, fontSize: 15, lineHeight: 1.7, margin: 0, color: 'var(--muted)' }}>
          {lang === 'bn' ? unit.summaryBn : unit.summaryEn}
        </p>
      </div>
      <div style={{ display: 'grid', gap: 12 }}>
        {unit.lessons.map((lesson, i) => {
          const done = state.completedLessons.includes(lesson.id);
          // The lock chains across the whole path: lesson 1 of a
          // later unit stays locked until every earlier lesson is done.
          const isLocked = !done && speakLessonLocked(state.completedLessons, lesson.id);
          return (
            <Card key={lesson.id}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                <span className={done ? 'ev-speak-node__circle ev-speak-node__circle--done' : 'ev-speak-node__circle'} aria-hidden="true">
                  {done ? '✓' : isLocked ? '🔒' : String(i + 1)}
                </span>
                <div style={{ flex: 1, minWidth: 200 }}>
                  <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 17 }}>
                    {isLocked ? (
                      <span>{lesson.order}. {lang === 'bn' ? lesson.titleBn : lesson.titleEn}</span>
                    ) : (
                      <Link to={lesson.path}>
                        {lesson.order}. {lang === 'bn' ? lesson.titleBn : lesson.titleEn}
                      </Link>
                    )}
                    {done ? (
                      <span style={{ color: 'var(--muted)', fontSize: 14 }}>
                        {' '}
                        — {lang === 'bn' ? 'শেষ হয়েছে' : 'Done'}
                      </span>
                    ) : null}
                  </div>
                  <p style={{ margin: '6px 0 0', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
                    {lang === 'bn' ? lesson.summaryBn : lesson.summaryEn}
                  </p>
                </div>
                {!isLocked ? (
                  <LinkButton
                    to={lesson.path}
                    variant={done ? 'outline' : 'primary'}
                    ariaLabel={done
                      ? (lang === 'bn' ? `${lesson.titleBn} আবার করুন` : `Practise ${lesson.titleEn} again`)
                      : (lang === 'bn' ? `${lesson.titleBn} শুরু করুন` : `Start ${lesson.titleEn}`)}
                  >
                    {done ? (lang === 'bn' ? 'আবার করুন' : 'Practise again') : lang === 'bn' ? 'শুরু করুন' : 'Start'}
                  </LinkButton>
                ) : null}
              </div>
            </Card>
          );
        })}
      </div>
      {/* Final test + certificate (2 Dec 2026, Spoken certificate):
          the test unlocks when every lesson of the unit is done;
          70% in the test earns the official course-completion
          certificate. */}
      <Card>
        <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 17 }}>
          {lang === 'bn' ? 'চূড়ান্ত পরীক্ষা ও সার্টিফিকেট' : 'Final test & certificate'}
        </div>
        <p style={{ margin: '6px 0 12px', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
          {allDone
            ? lang === 'bn'
              ? 'সব পাঠ শেষ! এখন চূড়ান্ত পরীক্ষা দিন — ২০টি MCQ, ৭০% পেলেই Spoken সার্টিফিকেট পাবেন।'
              : 'All lessons done! Now take the final test — 20 MCQs, and 70% earns the Spoken certificate.'
            : lang === 'bn'
              ? `চূড়ান্ত পরীক্ষা খুলবে যখন এই ইউনিটের সব পাঠ শেষ হবে (${doneCount}/${unit.lessons.length}টি শেষ হয়েছে)।`
              : `The final test unlocks when all lessons of this unit are done (${doneCount}/${unit.lessons.length} done).`}
        </p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {allDone ? (
            <LinkButton to={`/english-course/speak/exam/${unit.slug}`} variant="primary">
              {lang === 'bn' ? 'চূড়ান্ত পরীক্ষা দিন' : 'Take the final test'}
            </LinkButton>
          ) : null}
          <LinkButton to="/english-course/speak/certificate" variant="outline">
            {lang === 'bn' ? 'সার্টিফিকেট দেখুন' : 'See the certificate'}
          </LinkButton>
        </div>
      </Card>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 24 }}>
        <LinkButton to={`/english-course/speak/guidebook/${unit.slug}`} variant="outline">
          {lang === 'bn' ? 'গাইডবুক — মূল বাক্য ও নিয়ম' : 'Guidebook — key phrases and rules'}
        </LinkButton>
        <LinkButton to="/english-course" variant="outline">
          {lang === 'bn' ? '← পথে ফিরুন' : '← Back to the path'}
        </LinkButton>
      </div>
    </PageShell>
  );
}
