// Eduvelto — English Course Level 1: Daily Speaking Challenges
// (Worker C, 30 Nov 2026).
//
// Route (central integration): /english-course/level-1/challenges
// under /:lang. 14 short, doable challenges — one per day. The
// learner speaks ALOUD; nothing is recorded or scored by the
// site, and no speaking score is claimed anywhere. Static data
// only (src/lib/englishCourse.ts).

import { Link } from 'react-router-dom';
import { PageShell } from '../components/PageShell';
import { Breadcrumb } from '../components/Breadcrumb';
import { Card, LinkButton } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';
import { LEVEL1_CHALLENGES } from '../lib/englishCourse';

export default function EnglishCourseChallengesPage() {
  const { lang } = useLanguage();
  return (
    <PageShell titleBn="১৪ দিনের বলার চ্যালেঞ্জ — লেভেল ১" titleEn="14-Day Speaking Challenge — Level 1" wide maxWidth={960}>
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'ইংরেজি কোর্স' : 'English Course', to: '/english-course' },
          { label: lang === 'bn' ? 'লেভেল ১ — বেসিক' : 'Level 1 — Basic', to: '/english-course/level-1' },
          { label: lang === 'bn' ? 'বলার চ্যালেঞ্জ' : 'Speaking Challenge' },
        ]}
      />
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 20px', fontSize: 15, lineHeight: 1.7 }}>
        {lang === 'bn'
          ? 'প্রতিদিন একটি করে ছোট চ্যালেঞ্জ — জোরে বলুন, কেউ শুনুক বা না শুনুক। বলা মানেই অনুশীলন; এই পাতায় কিছু রেকর্ড হয় না, কোনো নম্বর দেওয়া হয় না।'
          : 'One small challenge per day — say it aloud, whether or not anyone is listening. Speaking is the practice; nothing on this page is recorded and no score is given.'}
      </p>
      <div style={{ display: 'grid', gap: 12 }}>
        {LEVEL1_CHALLENGES.map((c) => (
          <Card key={c.day}>
            <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 17 }}>
              {lang === 'bn' ? `দিন ${c.day} — ${c.titleBn}` : `Day ${c.day} — ${c.titleEn}`}
            </div>
            <p style={{ margin: '8px 0', color: 'var(--muted)', fontSize: 15, lineHeight: 1.7 }}>
              {lang === 'bn' ? c.taskBn : c.taskEn}
            </p>
            <p style={{ margin: '0 0 4px', fontSize: 14, lineHeight: 1.7 }}>
              <strong>{lang === 'bn' ? 'টিপস: ' : 'Tip: '}</strong>
              {lang === 'bn' ? c.tipBn : c.tipEn}
            </p>
            <p style={{ margin: 0, color: 'var(--muted)', fontSize: 13 }}>
              {lang === 'bn' ? `প্রায় ${c.minutes} মিনিট` : `About ${c.minutes} minutes`}
            </p>
          </Card>
        ))}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 24 }}>
        <LinkButton to="/english-course/level-1/exam" variant="primary">
          {lang === 'bn' ? 'চ্যালেঞ্জ শেষ? পরীক্ষা দিন →' : 'Finished the challenge? Take the exam →'}
        </LinkButton>
        <LinkButton to="/english-course/level-1" variant="outline">
          {lang === 'bn' ? 'লেভেল ১-এ ফিরে যান' : 'Back to Level 1'}
        </LinkButton>
      </div>
      <p style={{ fontSize: 14, lineHeight: 1.7, marginTop: 16 }}>
        <Link to="/english-course/level-1">{lang === 'bn' ? 'লেভেল ১-এর সব পাঠ' : 'All Level 1 lessons'}</Link>
      </p>
    </PageShell>
  );
}
