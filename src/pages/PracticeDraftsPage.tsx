// Eduvelto — Practice (draft) question browser (29 Nov 2026,
// owner order "sob live koro").
//
// PUBLIC, login-free, zero Firestore reads. Serves the full Job
// + Admission draft banks as PRACTICE from the lazy
// per-group JSON chunks (public/practice-questions/), loaded on
// demand — the page never bundles the banks up front.
//
// PRACTICE: every question here is a draft, and the mirror PYQ
// drafts still with no explanation are NOT served at all. NO card,
// chip, title, or count ever labels a question verified or
// unverified (owner rule 3 Dec 2026, 22:01: no verification-status
// label on ANY question — neither "যাচাইকৃত/Verified" nor
// "যাচাই ছাড়া/NEEDS-REVIEW"). The AI-check data stays in the
// chunk/manifest for internal use only and is never displayed.
// Every revealed answer may be wrong: the key may be wrong. This
// page links to the recent & most repeated collection
// (/jobs/recent-repeated).
//
// Question SEO Phase B (4 Dec 2026): each group has its own pretty
// URL (/jobs/practice-drafts/:group, /admissions/practice-drafts/:group)
// with per-group SEO from the committed practice-group table. The
// exam/subject chips are real <Link>s to those URLs and are derived
// from the table synchronously (no fetch), so the prerendered HTML
// contains the real navigation. The questions still load client-side
// via loadPracticeChunk, as before — question text stays out of the
// prerendered HTML (prerender.mjs standing rule: never
// lesson/question content in __INITIAL_DATA__).
import { useEffect, useMemo, useState } from 'react';
import { Navigate, useLocation, useParams } from 'react-router-dom';
import { Link } from '../components/LangLink';
import { PageShell } from '../components/PageShell';
import { AlertBox, Button, Card, Chip, LinkButton } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';
import { loadPracticeChunk, type PracticeChunk } from '../lib/practiceQuestionChunks';
import {
  PRACTICE_GROUPS,
  practiceGroupPath,
  type PracticeGroupSeo,
} from '../lib/practiceGroupSeo';

const PAGE_SIZE = 50;

export default function PracticeDraftsPage({ bank }: { bank: 'job' | 'admission' }) {
  const { t, lang } = useLanguage();
  const location = useLocation();
  const { group: groupParam } = useParams<{ group?: string }>();
  // Group pages exist in bn/en only (the only hreflang alternates) —
  // any other selected language links to the Bangla page.
  const pageLang: 'bn' | 'en' = lang === 'en' ? 'en' : 'bn';

  // SSR-safe navigation: the exam/subject lists come from the
  // COMMITTED practice-group table (synchronous, no fetch), so the
  // prerendered HTML contains the real navigation. The questions
  // still load via loadPracticeChunk (client-side, as before).
  const tableGroups = useMemo(() => PRACTICE_GROUPS.filter((g) => g.bank === bank), [bank]);
  const exams = useMemo(() => {
    const seen: Array<{ exam: string; examBn: string; examEn: string }> = [];
    for (const g of tableGroups) {
      if (!seen.some((e) => e.exam === g.exam))
        seen.push({ exam: g.exam, examBn: g.examBn, examEn: g.examEn });
    }
    return seen;
  }, [tableGroups]);

  // The :group param wins over ?group= — and over the hub default.
  // A slug from the OTHER bank is unknown here (slugs are globally
  // unique), so it renders the hub with a not-found note, never a
  // fake group page; resolveRouteSeo returns null for it (noindex).
  const routeGroup: PracticeGroupSeo | undefined =
    groupParam === undefined ? undefined : tableGroups.find((g) => g.slug === groupParam);
  const unknownGroup = groupParam !== undefined && routeGroup === undefined;

  // Legacy ?group= / ?exam= deep-links (hub route only): redirect to
  // the pretty group URL, so the canonical always points there.
  const legacyTarget = useMemo(() => {
    if (groupParam !== undefined) return null;
    const params = new URLSearchParams(location.search);
    const wantGroup = params.get('group');
    if (wantGroup) {
      const g = tableGroups.find((g) => g.slug === wantGroup);
      if (g) return practiceGroupPath(g.slug, bank, pageLang);
    }
    const wantExam = params.get('exam');
    if (wantExam) {
      const g = tableGroups.find((g) => g.exam === wantExam);
      if (g) return practiceGroupPath(g.slug, bank, pageLang);
    }
    return null;
  }, [groupParam, location.search, tableGroups, bank, pageLang]);

  // Active group: the :group page, else the hub default (first group
  // of the first exam). The exam chips link to the exam's first group,
  // so the exam selection always follows the URL — no local state.
  const activeGroup = routeGroup ?? tableGroups[0] ?? null;
  const activeSlug = legacyTarget !== null ? null : (activeGroup?.slug ?? null);
  const examGroups = useMemo(
    () => (activeGroup === null ? [] : tableGroups.filter((g) => g.exam === activeGroup.exam)),
    [tableGroups, activeGroup],
  );

  const [chunk, setChunk] = useState<PracticeChunk | null>(null);
  const [chunkError, setChunkError] = useState(false);
  const [answered, setAnswered] = useState<Record<string, string>>({});
  const [shown, setShown] = useState(PAGE_SIZE);

  // Load the selected group chunk.
  useEffect(() => {
    if (!activeSlug) return;
    setChunk(null);
    setChunkError(false);
    setAnswered({});
    setShown(PAGE_SIZE);
    loadPracticeChunk(activeSlug)
      .then((c) => setChunk(c))
      .catch(() => setChunkError(true));
  }, [activeSlug]);

  const visible = useMemo(() => (chunk === null ? [] : chunk.questions.slice(0, shown)), [chunk, shown]);

  const isJob = bank === 'job';
  const titleBn = isJob ? 'চাকরি পরীক্ষার অনুশীলন প্রশ্ন' : 'ভর্তি পরীক্ষার অনুশীলন প্রশ্ন';
  const titleEn = isJob ? 'Job Exam Practice Questions' : 'Admission Practice Questions';

  if (legacyTarget !== null) return <Navigate to={legacyTarget} replace />;

  const chipStyle = (selected: boolean): React.CSSProperties => ({
    padding: '6px 12px',
    borderRadius: 999,
    cursor: 'pointer',
    textDecoration: 'none',
    color: 'inherit',
    border: selected ? '2px solid var(--teal-text)' : '1px solid var(--hatch-widget-border)',
    background: selected ? 'var(--teal-soft, #E3F2F0)' : 'transparent',
    fontWeight: selected ? 700 : 400,
  });

  return (
    <PageShell titleBn={titleBn} titleEn={titleEn} wide>
      <p style={{ lineHeight: 1.8, color: 'var(--ink-soft)' }}>
        {t({
          bn: `এখানে অনুশীলন প্রশ্ন আছে — ${isJob ? 'চাকরি পরীক্ষার (বিসিএস, ব্যাংক, প্রাথমিক শিক্ষক, এনটিআরসিএসহ)' : 'ভর্তি পরীক্ষার (ঢাকা, চট্টগ্রাম, রাজশাহী, জাহাঙ্গীরনগর, গুচ্ছ, মেডিকেল, প্রকৌশল)'} অনুশীলন প্রশ্নব্যাংক থেকে। প্রতিটি প্রশ্নে উত্তর ও ব্যাখ্যা দেওয়া আছে।`,
          en: `Here are practice questions — from the ${isJob ? 'job exam (BCS, Bank, Primary Teacher, NTRCA and more)' : 'admission (DU, CU, RU, JU, GST, NU, Medical, Engineering)'} practice question bank. Every question shows its answer and explanation.`,
        })}
      </p>

      <AlertBox tone="info">
        {t({
          bn: 'প্রতিটি প্রশ্নে উত্তর ও ব্যাখ্যা দেওয়া আছে — অনুশীলন করে নিজের প্রস্তুতি যাচাই করুন। ভুল পেলে জানাবেন। সাম্প্রতিক ও বারবার আসা প্রশ্ন দেখতে চাইলে নিচের সংগ্রহ দেখুন।',
          en: 'Every question includes its answer and explanation — practise and check your preparation. If you spot a mistake, let us know. To see recent and most repeated questions, see the collection below.',
        })}
      </AlertBox>

      <p style={{ marginTop: 12 }}>
        <LinkButton to="/jobs/recent-repeated" variant="primary">
          {t({ bn: 'সাম্প্রতিক ও বারবার আসা প্রশ্ন দেখুন →', en: 'See recent & most repeated questions →' })}
        </LinkButton>
      </p>

      {unknownGroup ? (
        <AlertBox tone="info">
          {t({
            bn: 'এই বিষয়টি পাওয়া যায়নি — নিচের বিষয়গুলো থেকে বেছে নিন।',
            en: 'This subject was not found — please choose from the subjects below.',
          })}
        </AlertBox>
      ) : null}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '16px 0 8px' }}>
        {exams.map((e) => {
          const first = tableGroups.find((g) => g.exam === e.exam);
          return (
            <Link
              key={e.exam}
              to={first ? practiceGroupPath(first.slug, bank, pageLang) : isJob ? '/jobs/practice-drafts' : '/admissions/practice-drafts'}
              style={chipStyle(activeGroup !== null && activeGroup.exam === e.exam)}
            >
              {t({ bn: e.examBn, en: e.examEn })}
            </Link>
          );
        })}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '0 0 16px' }}>
        {examGroups.map((g) => (
          <Link
            key={g.slug}
            to={practiceGroupPath(g.slug, bank, pageLang)}
            style={chipStyle(g.slug === activeSlug)}
          >
            {t({ bn: `${g.subjectBn}`, en: `${g.subjectEn}` })}
          </Link>
        ))}
      </div>

      {activeGroup ? (
        <h2 className="ev-section-h2">
          {t({ bn: `${activeGroup.examBn} — ${activeGroup.subjectBn}`, en: `${activeGroup.examEn} — ${activeGroup.subjectEn}` })}
        </h2>
      ) : null}

      {chunkError ? (
        <AlertBox tone="info">
          <p style={{ margin: '0 0 10px' }}>
            {t({
              bn: 'এই বিষয়ের প্রশ্ন এখন লোড করা যায়নি।',
              en: 'This subject could not be loaded right now.',
            })}
          </p>
          <Button onClick={() => window.location.reload()}>
            {t({ bn: 'আবার চেষ্টা করুন', en: 'Try again' })}
          </Button>
        </AlertBox>
      ) : chunk === null ? (
        <p style={{ lineHeight: 1.8, color: 'var(--ink-soft)' }}>
          {t({ bn: 'প্রশ্ন লোড হচ্ছে…', en: 'Loading questions…' })}
        </p>
      ) : (
        <>
          <p style={{ color: 'var(--ink-soft)', lineHeight: 1.8 }}>
            {t({
              bn: `${chunk.examBn} — ${chunk.subjectBn}। প্রতিটি প্রশ্নে একটি বিকল্প চাপলে উত্তর দেখাবে।`,
              en: `${chunk.examBn} — ${chunk.subject}. Tap an option on any question to reveal its answer.`,
            })}
          </p>
          {visible.map((q, i) => {
            const picked = answered[q.id];
            const revealed = picked !== undefined;
            // Audit fix (5 Dec 2026): 11,275 of 23,665 chunk questions
            // carry no `source` (10,774 PYQ + 501 drafted without one),
            // so their cards showed no source line at all. Fall back to
            // the exam the question belongs to — previous-year questions
            // say so explicitly. Nothing is invented: every question in
            // a group belongs to that exam, and PYQ-* ids are the
            // previous-year batches.
            const source = q.source
              ? q.source
              : q.id.startsWith('PYQ')
                ? isJob
                  ? `${chunk.examBn} পরীক্ষার বিগত বছরের প্রশ্ন`
                  : `${chunk.examBn} ভর্তি পরীক্ষার বিগত বছরের প্রশ্ন`
                : chunk.examBn;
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
                      <li key={o.letter} style={{ margin: '4px 0' }}>
                        <button
                          type="button"
                          style={{ ...style, margin: 0, width: '100%', textAlign: 'left', font: 'inherit', color: 'inherit', opacity: 1 }}
                          disabled={revealed}
                          aria-pressed={isPicked}
                          onClick={() => setAnswered((prev) => ({ ...prev, [q.id]: o.letter }))}
                        >
                          <strong>{o.letter}. </strong>
                          {o.text}
                          {revealed && isCorrect ? ` — ${t({ bn: 'সঠিক উত্তর', en: 'Correct answer' })}` : ''}
                          {revealed && isPicked && !isCorrect ? ` — ${t({ bn: 'ভুল উত্তর', en: 'Wrong answer' })}` : ''}
                        </button>
                      </li>
                    );
                  })}
                </ol>
                {revealed ? (
                  <>
                    <p style={{ margin: '0 0 4px', fontSize: 14, lineHeight: 1.8, color: 'var(--ink-soft)' }}>{q.explanation}</p>
                    <p style={{ margin: '0 0 8px', fontSize: 13, lineHeight: 1.7, color: 'var(--muted-ivory)' }}>
                      {t({
                        bn: 'ভুল পেলে জানাবেন — আমরা ঠিক করে দেব।',
                        en: 'Spotted a mistake? Let us know and we will fix it.',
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
                  {q.topic ? <Chip>{q.topic}</Chip> : null}
                  {q.difficulty ? <Chip>{t({ bn: `কাঠিন্য: ${q.difficulty}`, en: `Difficulty: ${q.difficulty}` })}</Chip> : null}
                  {source ? <Chip className="ev-chip-wrap">{t({ bn: `উৎস: ${source}`, en: `Source: ${source}` })}</Chip> : null}
                </div>
              </Card>
            );
          })}
          {chunk.questions.length > shown ? (
            <p style={{ textAlign: 'center' }}>
              <Button variant="primary" onClick={() => setShown((n) => n + PAGE_SIZE)}>
                {t({
                  bn: `আরও দেখুন`,
                  en: `Show more`,
                })}
              </Button>
            </p>
          ) : null}
        </>
      )}

      <p style={{ marginTop: 20 }}>
        {routeGroup ? (
          <>
            <Link to={isJob ? '/jobs/practice-drafts' : '/admissions/practice-drafts'} style={{ fontWeight: 600 }}>
              {isJob
                ? t({ bn: '← অনুশীলন প্রশ্নে ফিরুন', en: '← Back to practice questions' })
                : t({ bn: '← অনুশীলন প্রশ্নে ফিরুন', en: '← Back to practice questions' })}
            </Link>
            <br />
          </>
        ) : null}
        <Link to={isJob ? '/jobs' : '/admissions'} style={{ fontWeight: 600 }}>
          {isJob
            ? t({ bn: '← চাকরির প্রস্তুতিতে ফিরুন', en: '← Back to job preparation' })
            : t({ bn: '← ভর্তি প্রস্তুতিতে ফিরুন', en: '← Back to admission preparation' })}
        </Link>
      </p>
    </PageShell>
  );
}
