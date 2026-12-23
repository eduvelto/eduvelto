// Eduvelto — Common preparation hub (master plan B-1.3, structure only).
//
// /jobs/common: the shared preparation space for the 4 main exams
// (BCS, Bank, Primary Teacher, NTRCA). Daily + weekly mocks are LIVE
// since Step 9 (data-driven: "মক শুরু করুন" when published, the honest
// "not yet" state when not); my progress is data-driven too — no Coming
// Soon chip (23 Nov 2026, AdSense cleanup): the card exists, it just
// has no attempts yet. The common topic list is preliminary only: NO
// common-topic questions are published yet. The cards describe what
// runs, with the design rules from the plan.
//
// Design rules shown (design plan §4, proposed defaults for §7.3/§7.4):
// daily mock 20–30 MCQ in 20–30 minutes, topic rotation, negative
// marking follows that day's cycle exam (BCS day −0.50, Primary/NTRCA
// day −0.25; Bank day: negative marking off — circular verification
// pending, matching the Step 8 engine decision); weekly full mock
// cycles BCS → Bank → Primary → NTRCA, each in its exam's real
// pattern. The 9 common topics rotate in ~9 days, not in a week.
// The daily mock's publish time is NOT decided yet — the card says so.
// The topic map is PRELIMINARY (B-10.1 finalises it); the ~50 per
// topic is a TARGET, not a count — no common-topic questions are
// published yet (the first bank batch is 35 BCS English questions,
// served once practice ships).
//
// Step 9: the daily + weekly cards are LIVE — they read today's
// daily mock and this week's weekly mock (date-derived doc-IDs)
// and show "মক শুরু করুন" when published, the honest "not yet"
// state when not. The publish TIME is the admin's: a mock appears
// here only after a Moderator publishes it.

import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Link } from '../components/LangLink';
import { loginState } from '../lib/loginReturn';
import { PageShell } from '../components/PageShell';
import ThinGuideSection from '../components/ThinGuideSection';
import { JOBS_COMMON_BUFFER_GUIDE } from '../lib/thin300Lane4Guides';
import { Card, Chip, LinkButton, Reveal } from '../components/ui';
import { useAuth } from '../lib/auth';
import { useLanguage } from '../i18n/LanguageContext';
import {
  COMMON_TOPICS,
  DAILY_MOCK,
  WEEKLY_MOCK_CYCLE,
  jobExamBySlug,
} from '../lib/jobExams';
import { loadThisWeekWeeklyMock, loadTodayDailyMock, listMockAttempts, type MockAttemptWithId } from '../lib/jobMock';
import { jobMockPatternSummary, type JobMockWithId } from '../lib/jobMocks';
import { jobTopicLabel, weakTopicsFromAttemptAnswers, type JobAttemptAnswer } from '../lib/jobEngine';

/** Weekly full-mock pattern per cycle exam (design plan §4.2). */
const WEEKLY_PATTERN: Record<string, { bn: string; en: string }> = {
  bcs: { bn: '২০০ MCQ · ২ ঘণ্টা · ভুলে −০.৫০', en: '200 MCQs · 2 hours · −0.50 per wrong answer' },
  bank: { bn: '১০০ MCQ · ১ ঘণ্টা · নেগেটিভ মার্কিং বিজ্ঞপ্তি অনুযায়ী', en: '100 MCQs · 1 hour · negative marking as per circular' },
  'primary-teacher': { bn: '৯০ MCQ · ৯০ মিনিট · ভুলে −০.২৫', en: '90 MCQs · 90 minutes · −0.25 per wrong answer' },
  ntrca: { bn: '১০০ MCQ · ১ ঘণ্টা · ভুলে −০.২৫', en: '100 MCQs · 1 hour · −0.25 per wrong answer' },
};

export default function JobsCommonPage() {
  const { lang, t } = useLanguage();
  const location = useLocation();
  // Sections audit (24 Nov 2026): return here after sign-in.
  const back = loginState(location.pathname + location.search);
  const { user } = useAuth();
  const cycle = WEEKLY_MOCK_CYCLE.map((s) => jobExamBySlug(s)!).filter(Boolean);

  // Step 9: today's daily + this week's weekly mock, live.
  // Null = never published (honest "not yet", never a substitute).
  // D2: these load for EVERYONE — a signed-out visitor must see
  // that today's mock exists (with a login link), not a login wall
  // that hides it. Only starting needs sign-in.
  const [daily, setDaily] = useState<JobMockWithId | null>(null);
  const [weekly, setWeekly] = useState<JobMockWithId | null>(null);
  const [mocksLoaded, setMocksLoaded] = useState(false);
  // D6: the student's own mock history, for the progress card.
  // null = not loaded yet (signed-in only — attempts are private).
  const [attempts, setAttempts] = useState<MockAttemptWithId[] | null>(null);
  useEffect(() => {
    let alive = true;
    Promise.all([loadTodayDailyMock(), loadThisWeekWeeklyMock()])
      .then(([d, w]) => {
        if (!alive) return;
        setDaily(d);
        setWeekly(w);
        setMocksLoaded(true);
      })
      .catch(() => {
        if (alive) setMocksLoaded(true);
      });
    if (user) {
      listMockAttempts(user.uid, 10)
        .then((list) => {
          if (alive) setAttempts(list);
        })
        .catch(() => {
          if (alive) setAttempts([]);
        });
    } else {
      setAttempts([]);
    }
    return () => {
      alive = false;
    };
  }, [user]);

  // D6: progress from the student's own attempts (loaded above).
  // Weak topics aggregate across their mock attempts; the labels
  // use the same resolver as the result page (D7).
  const allAttemptAnswers: JobAttemptAnswer[] =
    attempts?.flatMap((a) => (Array.isArray(a.answers) ? (a.answers as JobAttemptAnswer[]) : [])) ?? [];
  const weakTopics = weakTopicsFromAttemptAnswers(allAttemptAnswers).slice(0, 2);
  const latestAttempt = attempts && attempts.length > 0 ? attempts[0] : null;

  return (
    <PageShell titleBn="কমন প্রস্তুতি" titleEn="Common Preparation" wide hideTitle maxWidth={1240}>
      <p style={{ margin: '0 0 12px' }}>
        <Link to="/jobs" style={{ fontWeight: 600 }}>
          {t({ bn: '← চাকরির প্রস্তুতি', en: '← Job Preparation' })}
        </Link>
      </p>

      {/* Hero — amber identity for the common hub. */}
      <section
        className="ev-class-hero"
        style={{ background: '#8A6100' }}
        aria-label={t({ bn: 'কমন প্রস্তুতি', en: 'Common Preparation' })}
      >
        <h1
          style={{
            fontFamily: "'EduDigits','Poppins','Hind Siliguri',system-ui,sans-serif",
            fontSize: 26,
            lineHeight: 1.3,
            margin: '0 0 4px',
            color: '#fff',
          }}
        >
          {t({ bn: 'কমন প্রস্তুতি — একবার পড়লেই সব পরীক্ষায় কাজে লাগবে', en: 'Common Preparation — study once, use in all exams' })}
        </h1>
        <p style={{ margin: 0, color: 'rgba(255,255,255,0.92)', fontSize: 15, lineHeight: 1.7 }}>
          {t({
            bn: 'BCS, ব্যাংক, প্রাথমিক শিক্ষক ও NTRCA — এই পরীক্ষাগুলোয় যে টপিকগুলো কমন, সেগুলো একসঙ্গে অনুশীলন করুন এবং নিয়মিত মক টেস্ট দিন।',
            en: 'BCS, Bank, Primary Teacher and NTRCA — practise the topics common to these exams together and take regular mock tests.',
          })}
        </p>
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(300px, 100%), 1fr))', gap: 12, marginBottom: 20 }}>
        {/* Today's daily short mock — live (Step 9): starts when
            today's mock is published, honest "not yet" otherwise. */}
        <Reveal delayMs={0}>
          <Card>
            <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 17 }}>
              {t({ bn: 'দৈনিক মক', en: 'Daily mock' })}            </div>
            <p style={{ margin: '8px 0', color: 'var(--muted-ivory)', fontSize: 14, lineHeight: 1.7 }}>
              {t({ bn: DAILY_MOCK.sizeBn, en: DAILY_MOCK.sizeEn })} · {t({ bn: DAILY_MOCK.timeBn, en: DAILY_MOCK.timeEn })}
            </p>
            <p style={{ margin: '0', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>              {t({
                // D5: the Bank day was omitted from the negative-marking
                // sentence, and the rotation is ~9 days for 9 topics,
                // not "in a week" (front-ends audit, same finding).
                bn: 'প্রতিদিন ভিন্ন টপিক — কমন টপিকগুলো চক্রাকারে ঘুরে আসে। নেগেটিভ মার্কিং ওই দিনের চক্রের পরীক্ষার নিয়মে হবে (BCS-র দিনে −০.৫০, ব্যাংক/প্রাথমিক/NTRCA-র দিনে −০.২৫)।',
                en: 'A different topic every day — the common topics rotate in a cycle. Negative marking follows that day’s cycle exam (BCS day −0.50, Bank/Primary/NTRCA day −0.25).',
              })}
            </p>
            {!mocksLoaded ? (
              <p style={{ margin: 0, color: '#68747B', fontSize: 14 }}>{t({ bn: 'লোড হচ্ছে…', en: 'Loading…' })}</p>
            ) : daily ? (
              <>
                <p style={{ margin: '0 0 10px', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
                  {lang === 'bn' ? daily.titleBn : daily.titleEn} · {jobMockPatternSummary(daily.rulesSnapshot, undefined, lang)}
                </p>
                {user ? (
                  <LinkButton to={`/jobs/mock/${daily.docId}`} variant="accent">
                    {t({ bn: 'আজকের মক শুরু করুন →', en: "Start today's mock →" })}
                  </LinkButton>
                ) : (
                  <p style={{ margin: 0 }}>
                    <Link to="/jobs/syllabus-mock/bcs" style={{ fontWeight: 600 }}>
                      {t({ bn: 'লগইন ছাড়া ফ্রি মডেল টেস্ট দিন →', en: 'Free model test — no login →' })}
                    </Link>
                  </p>
                )}
              </>
            ) : (
              <>
                <p style={{ margin: '0 0 10px', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
                  {t({ bn: 'আজ কমন টপিকের অনুশীলনী প্রশ্ন দিয়ে শুরু করুন — উত্তর ও ব্যাখ্যাসহ।', en: 'Start today with common-topic practice questions — with answers and explanations.' })}
                </p>
                <LinkButton to="/jobs/practice-drafts" variant="accent">
                  {t({ bn: 'অনুশীলন শুরু করুন →', en: 'Start practice →' })}
                </LinkButton>
              </>
            )}
          </Card>
        </Reveal>

        {/* This week's full mock — weekly cycle, live (Step 9). */}
        <Reveal delayMs={80}>
          <Card>
            <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 17 }}>
              {t({ bn: 'সাপ্তাহিক পূর্ণ মক', en: 'Weekly full mock' })}
            </div>
            <p style={{ margin: '8px 0', color: 'var(--muted-ivory)', fontSize: 14, lineHeight: 1.7 }}>
              {t({ bn: 'প্রতি সপ্তাহে পূর্ণ মক — পরীক্ষা চক্রাকারে বদলায়:', en: 'A full mock every week — the exam rotates:' })}
            </p>
            <ul style={{ margin: '0', paddingLeft: 20, color: 'var(--muted-ivory)', fontSize: 14, lineHeight: 1.9 }}>              {cycle.map((def) => (
                <li key={def.slug}>
                  <strong style={{ color: 'var(--heading)' }}>{lang === 'bn' ? def.bn : def.en}</strong> —{' '}
                  {t({ bn: WEEKLY_PATTERN[def.slug].bn, en: WEEKLY_PATTERN[def.slug].en })}
                </li>
              ))}
            </ul>
            {!mocksLoaded ? (
              <p style={{ margin: 0, color: '#68747B', fontSize: 14 }}>{t({ bn: 'লোড হচ্ছে…', en: 'Loading…' })}</p>
            ) : weekly ? (
              <>
                <p style={{ margin: '0 0 10px', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
                  {lang === 'bn' ? weekly.titleBn : weekly.titleEn} · {jobMockPatternSummary(weekly.rulesSnapshot, undefined, lang)}
                </p>
                {user ? (
                  <LinkButton to={`/jobs/mock/${weekly.docId}`} variant="accent">
                    {t({ bn: 'এই সপ্তাহের মক শুরু করুন →', en: "Start this week's mock →" })}
                  </LinkButton>
                ) : (
                  <p style={{ margin: 0 }}>
                    <Link to="/jobs/syllabus-mock/bcs" style={{ fontWeight: 600 }}>
                      {t({ bn: 'লগইন ছাড়া ফ্রি মডেল টেস্ট দিন →', en: 'Free model test — no login →' })}
                    </Link>
                  </p>
                )}
              </>
            ) : (
              <>
                <p style={{ margin: '0 0 10px', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
                  {t({ bn: 'সিলেবাসভিত্তিক মক টেস্টে নিজের প্রস্তুতি যাচাই করুন — অফিসিয়াল ধরন ও নেগেটিভ মার্কিংসহ।', en: 'Check your preparation with a syllabus-based mock test — official pattern and negative marking included.' })}
                </p>
                <LinkButton to="/jobs/syllabus-mock" variant="accent">
                  {t({ bn: 'মক টেস্ট দিন →', en: 'Take a mock test →' })}
                </LinkButton>
              </>
            )}
          </Card>
        </Reveal>

        {/* My progress — data-driven (D6): real history when the
            student has taken mocks; the honest "no mock yet" copy
            only when they truly have taken none. */}
        <Reveal delayMs={160}>
          <Card>
            <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 17 }}>
              {t({ bn: 'আমার অগ্রগতি', en: 'My progress' })}
            </div>
            {!user ? (
              <p style={{ margin: '8px 0 0' }}>
                <Link to="/login" state={back} style={{ fontWeight: 600 }}>
                  {t({ bn: 'লগইন করে অগ্রগতি দেখুন →', en: 'Log in to see your progress →' })}
                </Link>
              </p>
            ) : attempts === null ? (
              <p style={{ margin: '8px 0 0', color: 'var(--muted)', fontSize: 14 }}>{t({ bn: 'লোড হচ্ছে…', en: 'Loading…' })}</p>
            ) : attempts.length === 0 ? (
              <p style={{ margin: '8px 0 0', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
                {t({
                  bn: 'এখনো কোনো দৈনিক বা সাপ্তাহিক মক দেওয়া হয়নি — মক দিলে ইতিহাস, দুর্বল টপিক ও ধারাবাহিকতা এখানে দেখাবে।',
                  en: 'No daily or weekly mock has been taken yet — once you take a mock, history, weak topics and streak will show here.',
                })}
              </p>
            ) : (
              <>
                <p style={{ margin: '8px 0 10px', color: 'var(--muted-ivory)', fontSize: 14, lineHeight: 1.7 }}>
                  {t({ bn: `মোট ${attempts.length}টি মক দেওয়া হয়েছে`, en: `${attempts.length} mock(s) taken` })}
                  {latestAttempt && typeof latestAttempt.score === 'number' && typeof latestAttempt.totalMarks === 'number'
                    ? t({ bn: ` · সর্বশেষ: ${latestAttempt.score}/${latestAttempt.totalMarks} নম্বর`, en: ` · Latest: ${latestAttempt.score}/${latestAttempt.totalMarks}` })
                    : ''}
                </p>
                {weakTopics.length > 0 ? (
                  <p style={{ margin: '0 0 10px', color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
                    {t({ bn: 'দুর্বল টপিক: ', en: 'Weak topics: ' })}
                    {weakTopics.map((w) => `${jobTopicLabel(w.topicId, lang)} (${w.wrong}/${w.total} ${lang === 'bn' ? 'ভুল' : 'wrong'})`).join(' · ')}
                  </p>
                ) : null}
                {latestAttempt ? (
                  <p style={{ margin: 0 }}>
                    <Link to={`/jobs/result/${latestAttempt.docId}`} style={{ fontWeight: 600 }}>
                      {t({ bn: 'সর্বশেষ ফলাফল দেখুন →', en: 'See the latest result →' })}
                    </Link>
                  </p>
                ) : null}
              </>
            )}          </Card>
        </Reveal>
      </div>

      {/* Common topics — preliminary map, target only, 0 common-topic questions published. */}
      <Reveal>
        <h2 className="ev-section-h2">{t({ bn: 'কমন টপিক', en: 'Common topics' })}</h2>
      </Reveal>
      <p style={{ color: 'var(--muted-ivory)', margin: '-8px 0 14px', fontSize: 14, lineHeight: 1.7 }}>
        {t({
          bn: 'পরীক্ষাগুলোর অফিসিয়াল সিলেবাসের ভিত্তিতে সাজানো তালিকা। প্রতিটি টপিক ধরে অনুশীলন করলে এক প্রস্তুতিতেই একাধিক পরীক্ষায় কাজে লাগে।',
          en: 'A list arranged against the exams’ official syllabuses. Practising topic by topic lets one preparation serve several exams.',
        })}
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(280px, 100%), 1fr))', gap: 12, marginBottom: 20 }}>
        {COMMON_TOPICS.map((topic, i) => (
          <Reveal key={topic.bn} delayMs={Math.min(i, 5) * 60}>
            <Card>
              <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 16 }}>{t({ bn: topic.bn, en: topic.en })}</div>
              <p style={{ margin: '6px 0 0', color: 'var(--muted)', fontSize: 14 }}>
                {t({ bn: `৪টি প্রধান পরীক্ষার মধ্যে: ${topic.exams}`, en: `In ${topic.examsEn} of the 4 main exams` })}
              </p>
              {topic.noteBn ? (
                <p style={{ margin: '6px 0 0', color: 'var(--muted)', fontSize: 13 }}>
                  {t({ bn: topic.noteBn, en: topic.noteEn ?? '' })}
                </p>
              ) : null}
              <p style={{ margin: '10px 0 0' }}>
                <Chip tone="gold">{t({ bn: 'কমন টপিক', en: 'Common topic' })}</Chip>
              </p>
              <p style={{ margin: '10px 0 0' }}>
                <Link to="/jobs/practice-drafts" style={{ fontWeight: 600 }}>
                  {t({ bn: 'অনুশীলনী প্রশ্নে অনুশীলন করুন →', en: 'Practise with practice questions →' })}
                </Link>
              </p>
            </Card>
          </Reveal>
        ))}
      </div>

      <Reveal>
        <Card>
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: 14, lineHeight: 1.7 }}>
            {t({
              bn: 'প্রতিটি অনুশীলনী প্রশ্নে উত্তর ও ব্যাখ্যা আছে, যাতে ভুল হলে কারণটাও বোঝা যায়।',
              en: 'Every practice question carries its answer and explanation, so a mistake also teaches you why.',
            })}
          </p>
          <p style={{ margin: '12px 0 0' }}>
            <LinkButton to="/jobs" variant="accent">
              {t({ bn: 'সব পরীক্ষা দেখুন →', en: 'See all exams →' })}
            </LinkButton>
          </p>
        </Card>
      </Reveal>
      <ThinGuideSection guide={JOBS_COMMON_BUFFER_GUIDE} />
    </PageShell>
  );
}
