// Eduvelto — Practice (draft) question browser (29 Nov 2026,
// owner order "sob live koro").
//
// PUBLIC, login-free, zero Firestore reads. Serves the full Job
// (7,768) + Admission (977) draft banks as PRACTICE from the lazy
// per-group JSON chunks (public/practice-questions/), loaded on
// demand — the page never bundles the banks up front.
//
// PRACTICE, NEVER VERIFIED: every question here is a draft — the
// owner has NOT verified it, and the mirror PYQ drafts still with
// no explanation (110) are NOT served at all. Each card carries a Practice
// chip ("অনুশীলন • যাচাই হয়নি"), the page header states the caveat
// plainly, and every revealed answer repeats it: the key may be
// wrong. No card, chip, title, or count ever says "যাচাইকৃত" or
// "Verified". ONE exception (30 Nov 2026, owner order 07:08): a
// question that passed the strict AI check carries the DISTINCT
// teal "AI-যাচাইকৃত" badge (AiCheckedBadge) — an AI screen, never
// the Verified badge, and the Practice chip + "যাচাই হয়নি" caveat
// stay on the card alongside it. The Verified badge stays ONLY on
// the 208-question verified pool (/jobs/recent-repeated) and the
// 309-question quiz pool — this page links to the verified pool so
// the difference is one click away.
//
// Answering is local-only (useState): tap an option to reveal the
// key + explanation. Nothing is submitted, scored, or stored, and
// no result is ever called verified. Options are served in their
// stored bank order — never shuffled.
import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { PageShell } from '../components/PageShell';
import { AlertBox, Button, Card, Chip, LinkButton } from '../components/ui';
import { AiCheckedBadge } from '../components/AiCheckedBadge';
import { useLanguage } from '../i18n/LanguageContext';
import { bnDigits } from '../lib/jobAdmissionPrep';
import {
  loadPracticeChunk,
  loadPracticeManifest,
  practiceGroupsFor,
  PRACTICE_LIVE,
  type PracticeChunk,
  type PracticeManifest,
} from '../lib/practiceQuestionChunks';

const PAGE_SIZE = 50;

export default function PracticeDraftsPage({ bank }: { bank: 'job' | 'admission' }) {
  const { t, lang } = useLanguage();
  const location = useLocation();
  const [manifest, setManifest] = useState<PracticeManifest | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [exam, setExam] = useState<string | null>(null);
  const [groupSlug, setGroupSlug] = useState<string | null>(null);
  const [chunk, setChunk] = useState<PracticeChunk | null>(null);
  const [chunkError, setChunkError] = useState(false);
  const [answered, setAnswered] = useState<Record<string, string>>({});
  const [shown, setShown] = useState(PAGE_SIZE);

  const isJob = bank === 'job';
  const total = isJob ? PRACTICE_LIVE.job : PRACTICE_LIVE.admission;

  useEffect(() => {
    setLoadError(false);
    loadPracticeManifest()
      .then((m) => setManifest(m))
      .catch(() => setLoadError(true));
  }, []);

  const groups = useMemo(
    () => (manifest === null ? [] : practiceGroupsFor(manifest, bank)),
    [manifest, bank],
  );
  const exams = useMemo(() => {
    const seen: Array<{ exam: string; examBn: string }> = [];
    for (const g of groups) {
      if (!seen.some((e) => e.exam === g.exam)) seen.push({ exam: g.exam, examBn: g.examBn });
    }
    return seen;
  }, [groups]);

  // Deep-link: ?exam=<exam-slug> or ?group=<group-slug> preselects.
  useEffect(() => {
    if (groups.length === 0) return;
    const params = new URLSearchParams(location.search);
    const wantGroup = params.get('group');
    const wantExam = params.get('exam');
    if (wantGroup && groups.some((g) => g.slug === wantGroup)) {
      const g = groups.find((g) => g.slug === wantGroup)!;
      setExam(g.exam);
      setGroupSlug(g.slug);
      return;
    }
    if (wantExam && groups.some((g) => g.exam === wantExam)) {
      setExam(wantExam);
      setGroupSlug(groups.find((g) => g.exam === wantExam)!.slug);
      return;
    }
    if (exam === null) {
      setExam(groups[0].exam);
      setGroupSlug(groups[0].slug);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groups]);

  // Load the selected group chunk.
  useEffect(() => {
    if (!groupSlug) return;
    setChunk(null);
    setChunkError(false);
    setAnswered({});
    setShown(PAGE_SIZE);
    loadPracticeChunk(groupSlug)
      .then((c) => setChunk(c))
      .catch(() => setChunkError(true));
  }, [groupSlug]);

  const examGroups = useMemo(
    () => (exam === null ? [] : groups.filter((g) => g.exam === exam)),
    [groups, exam],
  );
  const visible = useMemo(() => (chunk === null ? [] : chunk.questions.slice(0, shown)), [chunk, shown]);

  function pickExam(next: string) {
    setExam(next);
    const first = groups.find((g) => g.exam === next);
    setGroupSlug(first ? first.slug : null);
  }

  const titleBn = isJob ? 'চাকরি পরীক্ষার অনুশীলন প্রশ্ন' : 'ভর্তি পরীক্ষার অনুশীলন প্রশ্ন';
  const titleEn = isJob ? 'Job Exam Practice Questions (Drafts)' : 'Admission Practice Questions (Drafts)';

  return (
    <PageShell titleBn={titleBn} titleEn={titleEn} wide>
      <p style={{ lineHeight: 1.8, color: 'var(--ink-soft)' }}>
        {t({
          bn: `এখানে ${bnDigits(total)}টি অনুশীলন প্রশ্ন আছে — ${isJob ? 'চাকরি পরীক্ষার (বিসিএস, ব্যাংক, প্রাথমিক শিক্ষক, এনটিআরসিএসহ)' : 'ভর্তি পরীক্ষার (ঢাকা, চট্টগ্রাম, রাজশাহী, জাহাঙ্গীরনগর, গুচ্ছ, মেডিকেল, প্রকৌশল)'} খসড়া প্রশ্নব্যাংক থেকে। প্রতিটি প্রশ্নে উত্তর ও ব্যাখ্যা দেওয়া আছে।`,
          en: `Here are ${total} practice questions — from the ${isJob ? 'job exam (BCS, Bank, Primary Teacher, NTRCA and more)' : 'admission (DU, CU, RU, JU, GST, Medical, Engineering)'} draft question bank. Every question shows its answer and explanation.`,
        })}
      </p>

      <AlertBox tone="info">
        {t({
          bn: 'সতর্কতা: এই প্রশ্নগুলো এখনো যাচাই হয়নি — এগুলো খসড়া (অনুশীলন) প্রশ্ন। উত্তর ও ব্যাখ্যা ভুল হতে পারে; পরীক্ষার প্রস্তুতিতে এগুলোকে চূড়ান্ত ধরে নেবেন না। ভুল পেলে জানাবেন — যাচাইয়ের সময় ঠিক করা হবে। যাচাইকৃত প্রশ্ন দেখতে চাইলে নিচের যাচাইকৃত সংগ্রহ দেখুন।',
          en: 'Caution: these questions are not verified yet — they are draft (practice) questions. The answers and explanations may be wrong; do not treat them as final for exam preparation. If you spot a mistake, let us know — it will be fixed during verification. For verified questions, see the verified collection below.',
        })}
      </AlertBox>

      <p style={{ marginTop: 12 }}>
        <LinkButton to="/jobs/recent-repeated" variant="primary">
          {t({ bn: 'যাচাইকৃত ২০৮টি প্রশ্ন দেখুন →', en: 'See the 208 verified questions →' })}
        </LinkButton>
      </p>

      {loadError ? (
        <AlertBox tone="info">
          {t({
            bn: 'প্রশ্ন লোড করা যায়নি — ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।',
            en: 'The questions could not be loaded — check your connection and try again.',
          })}
          <p style={{ margin: '8px 0 0' }}>
            <Button
              variant="primary"
              onClick={() => {
                setLoadError(false);
                loadPracticeManifest()
                  .then((m) => setManifest(m))
                  .catch(() => setLoadError(true));
              }}
            >
              {t({ bn: 'আবার চেষ্টা করুন', en: 'Try again' })}
            </Button>
          </p>
        </AlertBox>
      ) : manifest === null ? (
        <p style={{ lineHeight: 1.8, color: 'var(--ink-soft)' }}>
          {t({ bn: 'প্রশ্ন লোড হচ্ছে…', en: 'Loading questions…' })}
        </p>
      ) : (
        <>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '16px 0 8px' }}>
            {exams.map((e) => (
              <button
                key={e.exam}
                type="button"
                onClick={() => pickExam(e.exam)}
                style={{
                  padding: '6px 12px',
                  borderRadius: 999,
                  cursor: 'pointer',
                  border: exam === e.exam ? '2px solid var(--teal-text)' : '1px solid var(--hatch-widget-border)',
                  background: exam === e.exam ? 'var(--teal-soft, #E3F2F0)' : 'transparent',
                  fontWeight: exam === e.exam ? 700 : 400,
                }}
              >
                {t({ bn: e.examBn, en: e.exam })}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '0 0 16px' }}>
            {examGroups.map((g) => (
              <button
                key={g.slug}
                type="button"
                onClick={() => setGroupSlug(g.slug)}
                style={{
                  padding: '6px 12px',
                  borderRadius: 999,
                  cursor: 'pointer',
                  border: groupSlug === g.slug ? '2px solid var(--teal-text)' : '1px solid var(--hatch-widget-border)',
                  background: groupSlug === g.slug ? 'var(--teal-soft, #E3F2F0)' : 'transparent',
                  fontWeight: groupSlug === g.slug ? 700 : 400,
                }}
              >
                {t({ bn: `${g.subjectBn} (${bnDigits(g.count)})`, en: `${g.subject} (${g.count})` })}
              </button>
            ))}
          </div>

          {chunkError ? (
            <AlertBox tone="info">
              {t({
                bn: 'এই বিষয়ের প্রশ্ন লোড করা যায়নি — আবার চেষ্টা করুন।',
                en: 'This subject could not be loaded — please try again.',
              })}
            </AlertBox>
          ) : chunk === null ? (
            <p style={{ lineHeight: 1.8, color: 'var(--ink-soft)' }}>
              {t({ bn: 'প্রশ্ন লোড হচ্ছে…', en: 'Loading questions…' })}
            </p>
          ) : (
            <>
              <p style={{ color: 'var(--ink-soft)', lineHeight: 1.8 }}>
                {t({
                  bn: `${chunk.examBn} — ${chunk.subjectBn}: ${bnDigits(chunk.count)}টি অনুশীলন প্রশ্ন। প্রতিটি প্রশ্নে একটি বিকল্প চাপলে উত্তর দেখাবে।`,
                  en: `${chunk.examBn} — ${chunk.subject}: ${chunk.count} practice questions. Tap an option on any question to reveal its answer.`,
                })}
              </p>
              {visible.map((q, i) => {
                const picked = answered[q.id];
                const revealed = picked !== undefined;
                return (
                  <Card key={q.id} style={{ marginBottom: 12 }}>
                    <p style={{ margin: '0 0 6px', lineHeight: 1.8 }}>
                      <strong>{i + 1}. </strong>
                      {q.questionText}
                    </p>
                    <ol type="A" style={{ margin: '0 0 8px', paddingLeft: 0, lineHeight: 1.9, listStyle: 'none' }}>
                      {q.options.map((o) => {
                        const isPicked = picked === o.letter;
                        const isCorrect = o.letter === q.correctLetter;
                        const style: React.CSSProperties = {
                          margin: '4px 0',
                          padding: '6px 10px',
                          borderRadius: 8,
                          border: '1px solid var(--hatch-widget-border)',
                          cursor: revealed ? 'default' : 'pointer',
                          background: revealed
                            ? isCorrect
                              ? 'var(--teal-soft, #E3F2F0)'
                              : isPicked
                                ? '#FBEAEA'
                                : 'transparent'
                            : 'transparent',
                          fontWeight: revealed && (isCorrect || isPicked) ? 700 : 400,
                        };
                        return (
                          <li key={o.letter} style={style} onClick={() => !revealed && setAnswered((prev) => ({ ...prev, [q.id]: o.letter }))}>
                            <strong>{o.letter}. </strong>
                            {o.text}
                            {revealed && isCorrect ? ` — ${t({ bn: 'সঠিক উত্তর', en: 'Correct answer' })}` : ''}
                            {revealed && isPicked && !isCorrect ? ` — ${t({ bn: 'ভুল উত্তর', en: 'Wrong answer' })}` : ''}
                          </li>
                        );
                      })}
                    </ol>
                    {revealed ? (
                      <>
                        <p style={{ margin: '0 0 4px', fontSize: 14, lineHeight: 1.8, color: 'var(--ink-soft)' }}>{q.explanation}</p>
                        <p style={{ margin: '0 0 8px', fontSize: 13, lineHeight: 1.7, color: 'var(--muted-ivory)' }}>
                          {t({
                            bn: 'এই উত্তর যাচাই হয়নি — ভুল হতে পারে।',
                            en: 'This answer is not verified — it may be wrong.',
                          })}
                        </p>
                        <p style={{ margin: 0 }}>
                          <button
                            type="button"
                            onClick={() => setAnswered((prev) => {
                              const next = { ...prev };
                              delete next[q.id];
                              return next;
                            })}
                            style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: 'var(--teal-text)', fontWeight: 600 }}
                          >
                            {t({ bn: 'আবার চেষ্টা করুন', en: 'Try again' })}
                          </button>
                        </p>
                      </>
                    ) : null}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                      <Chip tone="gold">{t({ bn: 'অনুশীলন • যাচাই হয়নি', en: 'Practice • Not verified' })}</Chip>
                      {q.aiCheck?.status === 'ai-checked' ? <AiCheckedBadge lang={lang === 'bn' ? 'bn' : 'en'} /> : null}
                      {q.topic ? <Chip>{q.topic}</Chip> : null}
                      {q.difficulty ? <Chip>{t({ bn: `কাঠিন্য: ${q.difficulty}`, en: `Difficulty: ${q.difficulty}` })}</Chip> : null}
                      {q.source ? <Chip className="ev-chip-wrap">{t({ bn: `উৎস: ${q.source}`, en: `Source: ${q.source}` })}</Chip> : null}
                    </div>
                  </Card>
                );
              })}
              {chunk.questions.length > shown ? (
                <p style={{ textAlign: 'center' }}>
                  <Button variant="primary" onClick={() => setShown((n) => n + PAGE_SIZE)}>
                    {t({
                      bn: `আরও ${bnDigits(PAGE_SIZE)}টি দেখুন (${bnDigits(shown)} / ${bnDigits(chunk.questions.length)})`,
                      en: `Show ${PAGE_SIZE} more (${shown} / ${chunk.questions.length})`,
                    })}
                  </Button>
                </p>
              ) : null}
            </>
          )}
        </>
      )}

      <p style={{ marginTop: 20 }}>
        <Link to={isJob ? '/jobs' : '/admissions'} style={{ fontWeight: 600 }}>
          {isJob
            ? t({ bn: '← চাকরির প্রস্তুতিতে ফিরুন', en: '← Back to job preparation' })
            : t({ bn: '← ভর্তি প্রস্তুতিতে ফিরুন', en: '← Back to admission preparation' })}
        </Link>
      </p>
    </PageShell>
  );
}
