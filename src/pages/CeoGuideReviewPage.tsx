// CEO panel — SMART guide owner review (owner order 27-28 Dec 2026).
// Route is OwnerOnlyGuard-wrapped in App.tsx. Data: Firestore chapters/
// lessons imported as reviewStatus="Under Review", isPreview=false —
// public/student/guest cannot read them (rules contentRead). This page
// only renders; publishing is a separate approval after teacher sign-off.
import { useEffect, useMemo, useState } from 'react';
import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';
import { requireDb } from '../components/AdminShared';
import { useLanguage } from '../i18n/LanguageContext';

type GuideBook = { id: string; classLevel: string; title: string; subject: string; unitCount: number };
type UnitRow = { id: string; title: string; order: number; part: string };
type LessonDoc = Record<string, unknown>;

function textOf(v: unknown): string {
  if (v === null || v === undefined) return '';
  if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') return String(v);
  if (Array.isArray(v)) return v.map(textOf).filter(Boolean).join(' · ');
  if (typeof v === 'object') {
    const o = v as Record<string, unknown>;
    const preferred = ['titleBn', 'titleEn', 'title', 'term', 'text', 'q', 'a', 'why', 'chapters', 'pages', 'marks', 'note', 'name', 'label'];
    const parts: string[] = [];
    for (const k of preferred) if (o[k] !== undefined) parts.push(textOf(o[k]));
    for (const [k, val] of Object.entries(o)) {
      if (preferred.includes(k) || k === 't' || k === 'type' || k === 'hideAnswer') continue;
      parts.push(textOf(val));
    }
    return parts.filter(Boolean).join(' — ');
  }
  return '';
}

function BlockView({ block }: { block: Record<string, unknown> }) {
  const title = textOf(block.titleBn || block.titleEn || block.title || block.t);
  const rows = Array.isArray(block.rows) ? block.rows : null;
  const points = Array.isArray(block.points) ? block.points : null;
  return (
    <section style={{ border: '1px solid var(--line)', borderRadius: 12, padding: '12px 14px', margin: '10px 0', background: 'var(--card, transparent)' }}>
      {title ? <h4 style={{ margin: '0 0 8px', fontSize: 16 }}>{title}</h4> : null}
      {block.text ? <p style={{ margin: '4px 0', whiteSpace: 'pre-wrap' }}>{textOf(block.text)}</p> : null}
      {rows ? (
        <ul style={{ margin: 0, paddingLeft: 18 }}>
          {rows.map((r, i) => <li key={i} style={{ margin: '4px 0' }}>{textOf(r)}</li>)}
        </ul>
      ) : null}
      {points ? (
        <ul style={{ margin: 0, paddingLeft: 18 }}>
          {points.map((p, i) => <li key={i} style={{ margin: '4px 0' }}>{textOf(p)}</li>)}
        </ul>
      ) : null}
      {!rows && !points && !block.text ? <p style={{ margin: '4px 0', whiteSpace: 'pre-wrap' }}>{textOf(block)}</p> : null}
    </section>
  );
}

function ItemView({ item, n }: { item: Record<string, unknown>; n: number }) {
  const { t } = useLanguage();
  const options = Array.isArray(item.options) ? item.options : [];
  const answer = (
    <>
      {item.a ? <p style={{ margin: '6px 0' }}><strong>{t({ bn: 'উত্তর:', en: 'Answer:' })}</strong> {textOf(item.a)}</p> : null}
      {item.why ? <p style={{ margin: '6px 0' }}>{textOf(item.why)}</p> : null}
    </>
  );
  return (
    <article style={{ border: '1px solid var(--line)', borderRadius: 12, padding: '12px 14px', margin: '10px 0' }}>
      <p style={{ margin: '0 0 6px', fontSize: 13, opacity: 0.75 }}>
        {n}. {textOf(item.type)}{item.sub ? ` · ${textOf(item.sub)}` : ''}{item.page ? ` · ${t({ bn: 'পৃষ্ঠা', en: 'Page' })} ${textOf(item.page)}` : ''}
      </p>
      <p style={{ margin: '4px 0', fontWeight: 600, whiteSpace: 'pre-wrap' }}>{textOf(item.q)}</p>
      {options.length ? (
        <ol type="A" style={{ margin: '6px 0', paddingLeft: 22 }}>
          {options.map((o, i) => <li key={i}>{textOf(o)}</li>)}
        </ol>
      ) : null}
      {item.hideAnswer ? (
        <details><summary>{t({ bn: 'উত্তর দেখুন', en: 'Show answer' })}</summary>{answer}</details>
      ) : answer}
    </article>
  );
}

export default function CeoGuideReviewPage() {
  const { t } = useLanguage();
  const [books, setBooks] = useState<GuideBook[]>([]);
  const [bookId, setBookId] = useState('');
  const [units, setUnits] = useState<UnitRow[]>([]);
  const [lesson, setLesson] = useState<LessonDoc | null>(null);
  const [search, setSearch] = useState('');
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    void (async () => {
      try {
        const snap = await getDoc(doc(requireDb(), 'chapters', 'guide-review-index'));
        const list = (snap.data()?.guideBooks ?? []) as GuideBook[];
        setBooks(list);
        setState(snap.exists() ? 'ready' : 'error');
      } catch { setState('error'); }
    })();
  }, []);

  const shownBooks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q ? books.filter((b) => `${b.classLevel} ${b.title} ${b.subject} ${b.id}`.toLowerCase().includes(q)) : books;
  }, [books, search]);

  async function openBook(id: string) {
    setBookId(id); setLesson(null); setUnits([]);
    const snap = await getDocs(query(
      collection(requireDb(), 'chapters'),
      where('bookId', '==', `guide-review-${id}`),
      where('reviewStatus', '==', 'Under Review'),
    ));
    const rows = snap.docs.map((d) => ({
      id: d.id, title: String(d.data().title ?? d.id),
      order: Number(d.data().order ?? 0), part: String(d.data().part ?? ''),
    })).sort((a, b) => a.order - b.order);
    setUnits(rows);
  }

  async function openUnit(id: string) {
    const snap = await getDoc(doc(requireDb(), 'lessons', id));
    setLesson(snap.exists() ? (snap.data() as LessonDoc) : null);
    window.scrollTo({ top: 0 });
  }

  const blocks = Array.isArray(lesson?.guideBlocks) ? (lesson.guideBlocks as Record<string, unknown>[]) : [];
  const items = Array.isArray(lesson?.guideItems) ? (lesson.guideItems as Record<string, unknown>[]) : [];

  return (
    <div>
      <h2 style={{ margin: '0 0 4px', fontSize: 18 }}>{t({ bn: 'গাইড রিভিউ (শুধু মালিক)', en: 'Guide review (owner only)' })}</h2>
      <p className="ev-ceo-note" style={{ marginTop: 0 }}>
        {t({
          bn: 'নতুন SMART guide এখানে Draft অবস্থায় আছে — ছাত্র/অতিথি দেখতে পারবে না। বই বেছে পাঠ খুলে review করুন।',
          en: 'The new SMART guide is here in Draft — students/guests cannot see it. Pick a book, open a lesson, and review.',
        })}
      </p>
      {state === 'loading' ? <p aria-live="polite">{t({ bn: 'লোড হচ্ছে…', en: 'Loading…' })}</p> : null}
      {state === 'error' ? <p role="alert">{t({ bn: 'গাইড এখনো পাওয়া যাচ্ছে না।', en: 'Guide is not available yet.' })}</p> : null}
      {state === 'ready' ? (
        <>
          <input
            value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder={t({ bn: 'বই খুঁজুন…', en: 'Search books…' })}
            aria-label={t({ bn: 'বই খুঁজুন', en: 'Search books' })}
            style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--line)', margin: '8px 0' }}
          />
          <div style={{ display: 'grid', gap: 8 }}>
            {shownBooks.map((b) => (
              <button key={b.id} type="button" onClick={() => void openBook(b.id)}
                style={{ textAlign: 'left', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--line)', background: bookId === b.id ? 'var(--teal-soft)' : 'transparent', cursor: 'pointer' }}>
                <strong>{b.title}</strong>{b.subject && b.subject !== b.title ? ` · ${b.subject}` : ''}
              </button>
            ))}
          </div>
          {units.length ? (
            <>
              <h3 style={{ fontSize: 16 }}>{t({ bn: 'পাঠসমূহ', en: 'Lessons' })}</h3>
              <div style={{ display: 'grid', gap: 8 }}>
                {units.map((u) => (
                  <button key={u.id} type="button" onClick={() => void openUnit(u.id)}
                    style={{ textAlign: 'left', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--line)', background: 'transparent', cursor: 'pointer' }}>
                    {u.title}
                  </button>
                ))}
              </div>
            </>
          ) : null}
          {lesson ? (
            <div style={{ marginTop: 18 }}>
              <h3 style={{ fontSize: 18 }}>{textOf(lesson.titleBn || lesson.title)}</h3>
              {lesson.body ? <p style={{ whiteSpace: 'pre-wrap' }}>{textOf(lesson.body)}</p> : null}
              {blocks.map((b, i) => <BlockView key={i} block={b} />)}
              {items.map((it, i) => <ItemView key={i} item={it} n={i + 1} />)}
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
