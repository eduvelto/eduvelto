// Eduvelto — Job hub Practice tab (Step 8).
//
// Lists the exam's Published practice bundles (kind topic /
// previous) with "অনুশীলন শুরু করুন" → /jobs/practice/:bundleId.
// Empty bank ⇒ the same honest empty copy the hub showed before
// (no fake readiness). Signed-out visitors take the FREE guest
// practice/model tests (owner order 22 Dec 2026) — the bundles
// themselves are readable only when signed in (firestore.rules),
// so login is offered for saved progress, not as a wall.
//
// LANGUAGE: UI follows the selected language (24 Nov 2026 language system).

import { useEffect, useState } from 'react';
import { Link } from './LangLink';
import { Card, LinkButton, Reveal } from './ui';
import { useAuth } from '../lib/auth';
import { useLanguage } from '../i18n/LanguageContext';
import GuestFreeExamCard from './GuestFreeExamCard';
import { listPublishedPracticeBundles, type PracticeBundleWithId } from '../lib/jobPractice';
import type { JobExamDef } from '../lib/jobExams';

export default function JobPracticeTab({ def }: { def: JobExamDef }) {
  const { user } = useAuth();
  const { t, lang } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [bundles, setBundles] = useState<PracticeBundleWithId[]>([]);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    let alive = true;
    listPublishedPracticeBundles(def.slug)
      .then((list) => {
        if (alive) {
          setBundles(list);
          setLoading(false);
        }
      })
      .catch(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [user, def.slug]);

  if (loading) {
    return (
      <Reveal>
        <Card>
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: 14 }}>{t({ bn: 'লোড হচ্ছে…', en: 'Loading…' })}</p>
        </Card>
      </Reveal>
    );
  }

  if (!user) {
    return (
      <Reveal>
        <GuestFreeExamCard
          noteBn="টপিকভিত্তিক সংরক্ষিত অনুশীলন সেট ও অগ্রগতি অ্যাকাউন্টে থাকে — সেগুলোর জন্য লগইন করুন। লগইন ছাড়া উপরের ফ্রি অনুশীলন ও মডেল টেস্ট এখনই দিতে পারবেন, উত্তর ও ব্যাখ্যাসহ।"
          noteEn="Topic-wise saved practice sets and progress live in your account — sign in for those. The free practice and model tests above can be taken right now without signing in, with answers and explanations."
        />
      </Reveal>
    );
  }

  if (bundles.length === 0) {
    return (
      <Reveal>
        <Card>
          <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 17 }}>{t({ bn: 'টপিকভিত্তিক অনুশীলন', en: 'Topic-wise practice' })}</div>
          <p style={{ margin: '8px 0 12px', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
            {t({ bn: 'এই পরীক্ষার কোনো টপিকভিত্তিক অনুশীলন সেট এখন নেই।', en: 'This exam has no topic-wise practice set right now.' })}
          </p>
          <p style={{ margin: 0 }}>
            <Link to="/jobs/common" style={{ fontWeight: 600 }}>
              {t({ bn: 'কমন প্রস্তুতি দেখুন →', en: 'See common preparation →' })}
            </Link>
          </p>
        </Card>
      </Reveal>
    );
  }

  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(260px, 100%), 1fr))', gap: 12 }}>
        {bundles.map((b, i) => (
          <Reveal key={b.docId} delayMs={i * 40}>
            <Card>
              <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 16 }}>{lang === 'bn' ? b.titleBn : b.titleEn}</div>
              <p style={{ margin: '6px 0 10px', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
                {t({ bn: `${b.kind === 'previous' ? 'বিগত প্রশ্নের সেট' : 'টপিকভিত্তিক অনুশীলন'} · টাইমার নেই`, en: `${b.kind === 'previous' ? 'Previous-question set' : 'Topic-wise practice'} · No timer` })}
              </p>
              <LinkButton to={`/jobs/practice/${b.docId}`} variant="accent">
                {t({ bn: 'অনুশীলন শুরু করুন →', en: 'Start practice →' })}
              </LinkButton>
            </Card>
          </Reveal>
        ))}
      </div>
      <Reveal>
        <Card style={{ marginTop: 12 }}>
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
            {t({ bn: 'অনুশীলনে প্রতিটি প্রশ্নের পরেই সঠিক/ভুল ও ব্যাখ্যা দেখাবে। ফলাফলে লেখা থাকবে “অনুশীলন ফলাফল — নিয়োগ পরীক্ষার ফল নয়”।', en: 'After every practice question you will see the correct/wrong mark and explanation. The result will say “Practice result — not a recruitment exam result”.' })}
          </p>
          <p style={{ margin: '12px 0 0' }}>
            <Link to={`/jobs/${def.slug}/mocks`} style={{ fontWeight: 600 }}>
              {t({ bn: 'মক টেস্ট দেখুন →', en: 'See mock tests →' })}
            </Link>
          </p>
          {/* Practice drafts (owner order 29 Nov 2026, "sob live koro"):
              the full Job draft bank as PRACTICE — the drafts page
              preselects this exam when it has a draft bank (primary
              bank exam is "primary", hub slug is "primary-teacher");
              otherwise it opens on the first bank group. */}
          <p style={{ margin: '12px 0 0' }}>
            <Link to={`/jobs/practice-drafts?exam=${def.slug === 'primary-teacher' ? 'primary' : def.slug}`} style={{ fontWeight: 600 }}>
              {t({ bn: 'অনুশীলনী প্রশ্নে অনুশীলন করুন →', en: 'Practise questions →' })}
            </Link>
          </p>
        </Card>
      </Reveal>
    </>
  );
}
