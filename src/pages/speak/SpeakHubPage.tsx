// Eduvelto Speak — learning path hub (1 Dec 2026).
//
// The game path: sections → units → lessons, in order. A lesson
// unlocks when the previous one is complete; completed lessons
// show a check. Only units that exist are shown — no future or
// "coming soon" placeholders (AdSense fix, 1 Dec 2026).
//
// Progress is the learner's own (localStorage); signed-in
// learners also get lesson completion in their Progress page.

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PageShell } from '../../components/PageShell';
import { Breadcrumb } from '../../components/Breadcrumb';
import { Card, LinkButton } from '../../components/ui';
import { useLanguage } from '../../i18n/LanguageContext';
import { loadMistakeBank } from '../../lib/mistakeBank';
import { SPEAK_UNITS } from '../../lib/speakCourse';
import { loadSpeakState } from '../../lib/speakProgress';
import MithuMascot from '../../components/speak/MithuMascot';
import SpeakStatsBar from '../../components/speak/SpeakStatsBar';

export default function SpeakHubPage() {
  const { lang } = useLanguage();
  const [state, setState] = useState(() => loadSpeakState());
  const [speakMistakes] = useState(
    () => loadMistakeBank().filter((e) => e.exam === 'speak').length,
  );

  const doneCount = SPEAK_UNITS.flatMap((u) => u.lessons).filter((l) =>
    state.completedLessons.includes(l.id),
  ).length;

  return (
    <PageShell titleBn="Eduvelto Speak — খেলে খেলে ইংরেজি বলা" titleEn="Eduvelto Speak — Learn English by Playing" wide maxWidth={960}>
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'ইংরেজি কোর্স' : 'English Course', to: '/english-course' },
          { label: lang === 'bn' ? 'Eduvelto Speak' : 'Eduvelto Speak' },
        ]}
      />
      <SpeakStatsBar state={state} onChanged={setState} />
      <div style={{ display: 'flex', gap: 16, alignItems: 'center', margin: '16px 0 8px', flexWrap: 'wrap' }}>
        <MithuMascot mood="happy" size={96} />
        <div style={{ flex: 1, minWidth: 220 }}>
          <p style={{ fontSize: 17, lineHeight: 1.7, margin: 0, color: 'var(--heading)', fontWeight: 700 }}>
            {lang === 'bn'
              ? 'আমি মিঠু! আমার সঙ্গে খেলে খেলে ইংরেজি বলা শিখুন।'
              : 'I am Mithu! Learn to speak English by playing with me.'}
          </p>
          <p style={{ fontSize: 15, lineHeight: 1.7, margin: '6px 0 0', color: 'var(--muted)' }}>
            {lang === 'bn'
              ? 'ছোট ছোট পাঠ, প্রতিটি মাত্র কয়েক মিনিটের। শুনুন, বলুন, মেলান, সাজান — ঠিক উত্তর দিলে XP পাবেন, রোজ করলে ধারা (streak) বাড়বে।'
              : 'Tiny lessons, just a few minutes each. Listen, speak, match, arrange — correct answers earn XP, and a daily streak grows when you practise every day.'}
          </p>
        </div>
      </div>

      {SPEAK_UNITS.map((unit) => {
        let locked = false;
        return (
          <div key={unit.id} style={{ marginTop: 24 }}>
            <h2 style={{ fontSize: 19, margin: '0 0 4px', color: 'var(--heading)' }}>
              {lang === 'bn' ? `ইউনিট ${unit.order} · ${unit.titleBn}` : `Unit ${unit.order} · ${unit.titleEn}`}
            </h2>
            <p style={{ fontSize: 14, color: 'var(--muted)', margin: '0 0 16px', lineHeight: 1.7 }}>
              {lang === 'bn' ? unit.summaryBn : unit.summaryEn}
            </p>
            <div className="ev-speak-path">
              {unit.lessons.map((lesson, i) => {
                const done = state.completedLessons.includes(lesson.id);
                const isLocked = locked;
                if (!done) locked = true;
                const nodeClass = done
                  ? 'ev-speak-node ev-speak-node--done'
                  : isLocked
                    ? 'ev-speak-node ev-speak-node--locked'
                    : 'ev-speak-node ev-speak-node--open';
                const inner = (
                  <>
                    <span className="ev-speak-node__circle" aria-hidden="true">
                      {done ? '✓' : isLocked ? '🔒' : String(i + 1)}
                    </span>
                    <span className="ev-speak-node__label">
                      {lang === 'bn' ? lesson.titleBn : lesson.titleEn}
                    </span>
                  </>
                );
                return (
                  <div key={lesson.id} className="ev-speak-path__step">
                    {isLocked ? (
                      <span className={nodeClass}>{inner}</span>
                    ) : (
                      <Link to={lesson.path} className={nodeClass}>
                        {inner}
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 16 }}>
              <LinkButton to={unit.path} variant="outline">
                {lang === 'bn' ? 'ইউনিটটি দেখুন' : 'View the unit'}
              </LinkButton>
              <LinkButton to={`/english-course/speak/guidebook/${unit.slug}`} variant="outline">
                {lang === 'bn' ? 'গাইডবুক' : 'Guidebook'}
              </LinkButton>
            </div>
          </div>
        );
      })}

      <div style={{ display: 'grid', gap: 12, marginTop: 28 }}>
        <Card>
          <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 16, marginBottom: 6 }}>
            {lang === 'bn' ? 'প্লেসমেন্ট পরীক্ষা' : 'Placement test'}
          </div>
          <p style={{ margin: '0 0 10px', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
            {state.placementPassed
              ? lang === 'bn'
                ? 'প্লেসমেন্ট পরীক্ষায় পাস করেছেন — ইউনিট ১ সম্পূর্ণ হয়েছে।'
                : 'You passed the placement test — Unit 1 is complete.'
              : lang === 'bn'
                ? 'ইতিমধ্যে শুভেচ্ছা জানাতে পারেন? ছোট পরীক্ষা দিয়ে ইউনিট ১ এড়িয়ে যান।'
                : 'Already know how to greet? Take the short test and skip Unit 1.'}
          </p>
          <LinkButton to="/english-course/speak/placement" variant="primary">
            {lang === 'bn' ? 'পরীক্ষা দিন' : 'Take the test'}
          </LinkButton>
        </Card>
        <Card>
          <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 16, marginBottom: 6 }}>
            {lang === 'bn' ? 'ভুলের অনুশীলন' : 'Mistake review'}
          </div>
          <p style={{ margin: '0 0 10px', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
            {speakMistakes > 0
              ? lang === 'bn'
                ? 'ভুল করা প্রশ্নগুলো আবার আসে — ঠিক করলে সেগুলো তালিকা থেকে যায়।'
                : 'Questions you got wrong come back — answer them right and they leave the list.'
              : lang === 'bn'
                ? 'এখনো কোনো ভুল জমা নেই — পাঠ শেষ করলে ভুলগুলো এখানে জমা হবে।'
                : 'No mistakes banked yet — mistakes from lessons will collect here.'}
          </p>
          <LinkButton to="/english-course/speak/review" variant="outline">
            {lang === 'bn' ? 'অনুশীলন করুন' : 'Practise'}
          </LinkButton>
        </Card>
      </div>

      <p style={{ fontSize: 14, lineHeight: 1.7, marginTop: 24 }}>
        <Link to="/english-course">
          {lang === 'bn' ? '← ইংরেজি কোর্সে ফিরুন' : '← Back to the English Course'}
        </Link>
        {doneCount > 0 ? (
          <span style={{ color: 'var(--muted)' }}>
            {' · '}
            {lang === 'bn' ? 'এ পর্যন্ত শেষ করেছেন' : 'Finished so far'}
            {': '}
            {doneCount}
          </span>
        ) : null}
      </p>
    </PageShell>
  );
}
