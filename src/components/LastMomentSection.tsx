// Eduvelto — "শেষ মুহূর্তের প্রস্তুতি" on a book page.
//
// A full-width section under the hero card: one expandable block per
// syllabus topic, each holding that topic's questions with their
// answers — free for every reader. The topics and questions come from
// the book's own lessons (groupQuestionsByTopic in lib/lastMoment.ts),
// in chapter order, so the section follows the book's existing guest
// gating: guests see only the preview chapter's topics, signed-in
// readers see the whole book. The ৳149 suggestion card stays BELOW
// this section, sales-gated as today — this section never sells
// anything and never claims "সিলেবাস-যাচাইকৃত" (review is still in
// progress); its wording is "সিলেবাসের বিষয় অনুযায়ী সাজানো".
// No counts are rendered anywhere here.
import { useEffect, useState } from 'react';
import { listPublishedLessonsForBook, sortChapterLessons, type Chapter, type LessonQuestion } from '../lib/content';
import { groupQuestionsByTopic, type TopicBlock } from '../lib/lastMoment';
import { pickLessonAnswers } from '../lib/lessonAnswers';
import { AlertBox, Card, Skeleton } from './ui';
import { useLanguage } from '../i18n/LanguageContext';

function McqOptions({ q, picked, onPick }: { q: LessonQuestion; picked: string | undefined; onPick: (letter: string) => void }) {
  const { t } = useLanguage();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {q.options.map((opt) => {
        const isCorrect = q.correctLetter !== '' && opt.letter === q.correctLetter;
        const isPicked = picked === opt.letter;
        const bg = picked
          ? isCorrect
            ? '#E8EFFA'
            : isPicked
              ? '#fdecea'
              : '#fff'
          : '#fff';
        return (
          <button
            key={opt.letter}
            type="button"
            disabled={picked !== undefined}
            onClick={() => onPick(opt.letter)}
            style={{ textAlign: 'left', padding: '10px 12px', minHeight: 44, borderRadius: 6, border: `1px solid ${isPicked ? 'var(--heading)' : 'var(--line-strong)'}`, background: bg, cursor: picked !== undefined ? 'default' : 'pointer', fontSize: 15 }}
          >
            {opt.letter}) {opt.text}
            {picked !== undefined && isCorrect ? ' ✓' : ''}
            {picked !== undefined && isPicked && !isCorrect ? ' ✗' : ''}
          </button>
        );
      })}
      {picked !== undefined ? (
        <p style={{ margin: '4px 0 0', fontSize: 14 }}>
          {q.correctLetter !== '' ? (
            picked === q.correctLetter ? (
              <span style={{ color: 'var(--link)', fontWeight: 700 }}>{t({ bn: 'সঠিক!', en: 'Correct!' })}</span>
            ) : (
              <span>
                {t({ bn: 'সঠিক উত্তর', en: 'Correct answer' })}: <strong>{q.correctLetter}) {q.correctText}</strong>
              </span>
            )
          ) : null}
          {q.explanation ? <span style={{ display: 'block', marginTop: 4 }}>{q.explanation}</span> : null}
        </p>
      ) : null}
    </div>
  );
}

function RevealAnswer({ q }: { q: LessonQuestion }) {
  const { t } = useLanguage();
  const [show, setShow] = useState(false);
  const { primary: answerText, bangla: banglaText } = pickLessonAnswers(q);
  return (
    <div>
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="ev-btn ev-btn-outline"
        style={{ minHeight: 40, padding: '6px 14px', fontSize: 14 }}
      >
        {show ? t({ bn: 'উত্তর লুকান', en: 'Hide answer' }) : t({ bn: 'উত্তর দেখুন', en: 'Show answer' })}
      </button>
      {show ? (
        <div style={{ marginTop: 8, padding: '10px 12px', borderRadius: 6, background: 'var(--surface-muted, #f7f5ef)', lineHeight: 1.6 }}>
          {answerText ? <p style={{ margin: 0 }}>{answerText}</p> : null}
          {banglaText ? <p style={{ margin: answerText ? '6px 0 0' : 0 }}>{banglaText}</p> : null}
          {q.explanation ? <p style={{ margin: '6px 0 0', fontSize: 14 }}>{q.explanation}</p> : null}
        </div>
      ) : null}
    </div>
  );
}

export default function LastMomentSection({ chapters, bookId, previewOnly }: { chapters: Chapter[] | null; bookId?: string; previewOnly?: boolean }) {
  const { t } = useLanguage();
  const [blocks, setBlocks] = useState<TopicBlock[] | null>(null);
  const [error, setError] = useState('');
  const [openTopic, setOpenTopic] = useState<string | null>(null);
  const [picked, setPicked] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!chapters) return;
    let cancelled = false;
    (async () => {
      try {
        // One bookId query, then keep only the lessons of the
        // chapters this visitor may see, in chapter order (part
        // lessons included — a chapter-id getDoc missed them all).
        const order = new Map(chapters.map((c, i) => [c.id, i]));
        const all = bookId ? await listPublishedLessonsForBook(bookId, { previewOnly }) : [];
        // Stable sort: part order first, then chapter order on top.
        const lessons = sortChapterLessons(all.filter((l) => order.has(l.chapterId))).sort(
          (a, b) => order.get(a.chapterId)! - order.get(b.chapterId)!,
        );
        if (cancelled) return;
        const grouped = groupQuestionsByTopic(lessons);
        setBlocks(grouped);
        setOpenTopic(grouped[0]?.topic ?? null);
      } catch {
        if (!cancelled) setError(t({ bn: 'শেষ মুহূর্তের প্রস্তুতি লোড করা যায়নি।', en: 'Could not load the last-moment preparation.' }));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [chapters, bookId, previewOnly, t]);

  if (!chapters) return null;
  if (error) {
    return (
      <section aria-label={t({ bn: 'শেষ মুহূর্তের প্রস্তুতি', en: 'Last-moment preparation' })} style={{ marginTop: 20 }}>
        <AlertBox tone="error">{error}</AlertBox>
      </section>
    );
  }
  if (blocks === null) {
    return (
      <section aria-label={t({ bn: 'শেষ মুহূর্তের প্রস্তুতি', en: 'Last-moment preparation' })} style={{ marginTop: 20 }}>
        <Skeleton height={120} />
      </section>
    );
  }
  // No showable questions anywhere in the book — hide the section
  // entirely rather than showing an empty one.
  if (blocks.length === 0) return null;

  return (
    <section aria-label={t({ bn: 'শেষ মুহূর্তের প্রস্তুতি', en: 'Last-moment preparation' })} style={{ marginTop: 20 }}>
      <Card style={{ borderTop: '3px solid #d9a441' }}>
        <h2 style={{ margin: '0 0 4px', fontSize: 20 }}>{t({ bn: 'শেষ মুহূর্তের প্রস্তুতি', en: 'Last-moment preparation' })}</h2>
        <p style={{ margin: '0 0 16px', color: 'var(--ink-soft)', fontSize: 14, lineHeight: 1.6 }}>
          {t({
            bn: 'সিলেবাসের বিষয় অনুযায়ী সাজানো — প্রতিটি বিষয়ের প্রশ্ন ও উত্তর একসাথে।',
            en: 'Arranged by syllabus topic — each topic’s questions and answers together.',
          })}
        </p>
        {blocks.map((block) => {
          const open = openTopic === block.topic;
          return (
            <div key={block.topic} style={{ marginBottom: 10, border: '1px solid var(--line-strong)', borderRadius: 8, overflow: 'hidden' }}>
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpenTopic(open ? null : block.topic)}
                style={{ width: '100%', textAlign: 'left', padding: '12px 14px', minHeight: 48, background: open ? 'var(--surface-muted)' : 'var(--card)', border: 0, cursor: 'pointer', fontSize: 16, fontWeight: 700, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}
              >
                <span>{block.topic}</span>
                <span aria-hidden="true" style={{ color: 'var(--ink-soft)', fontSize: 18 }}>{open ? '−' : '+'}</span>
              </button>
              {open ? (
                <ol style={{ margin: 0, padding: '12px 16px 16px 32px' }}>
                  {block.questions.map((q, i) => {
                    const key = `${block.topic}-${i}`;
                    const isMcq = q.options.length > 0;
                    return (
                      <li key={key} style={{ marginBottom: 20 }}>
                        <p style={{ margin: '0 0 8px', lineHeight: 1.6 }}>
                          <strong>{q.label}.</strong> {q.question}
                        </p>
                        {isMcq ? (
                          <McqOptions q={q} picked={picked[key]} onPick={(letter) => setPicked((p) => ({ ...p, [key]: letter }))} />
                        ) : (
                          <RevealAnswer q={q} />
                        )}
                      </li>
                    );
                  })}
                </ol>
              ) : null}
            </div>
          );
        })}
      </Card>
    </section>
  );
}
