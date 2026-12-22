// Eduvelto — class index (homepage redesign, 21 Nov 2026).
//
// /class: the Academic Learning landing page. The new homepage's
// "শিক্ষা কার্যক্রম" card links here; the seven class-level cards
// used to live on the homepage itself and now live here, so the
// homepage stays a 4-section overview as the owner-approved
// mockups show. Levels with no books yet are hidden (28 Nov 2026
// completeness audit) and reappear once books are published. No
// displayed counts (owner no-numbers rule, 1 Dec 2026).

import { useEffect, useMemo, useState } from 'react';
import { Link } from '../components/LangLink';
import { PageShell, EmptyState } from '../components/PageShell';
import { ClassCard } from '../components/ClassCards';
import { Card, SkeletonCards } from '../components/ui';
import { getAllPublishedBooksCached, type Book } from '../lib/content';
import { getAllClassStats, type ClassStats } from '../lib/classStats';
import { takeClassIndexInitialData, type PayloadClassLevel } from '../lib/initialData';
import { CLASS_LEVELS, booksForClass, subjectsForClass } from '../lib/classLevels';
import { publicAcademicClassSubjects } from '../lib/publicAcademic';
import { QPG_GENERAL_CLASSES, qpgSubjectsFor } from '../lib/qpgTaxonomy';
import { useLanguage } from '../i18n/LanguageContext';
import StudyEcosystemLinks from '../components/StudyEcosystemLinks';

/** Practice coverage, one line per class: subjects with verified
 *  practice — derived from the verified pool and the QPG's
 *  class/subject names, never hardcoded. No displayed counts
 *  (owner no-numbers rule, 1 Dec 2026). */
function academicPracticeSummary(lang: 'bn' | 'en'): string {
  const byClass = new Map<string, { className: string; subjects: string[] }>();
  for (const r of publicAcademicClassSubjects()) {
    const cls = QPG_GENERAL_CLASSES.find((x) => x.id === r.classId);
    const subj = qpgSubjectsFor('general', r.classId).find((x) => x.id === r.subjectId);
    const row = byClass.get(r.classId) ?? {
      className: lang === 'bn' ? cls?.nameBn ?? r.classId : cls?.nameEn ?? r.classId,
      subjects: [],
    };
    row.subjects.push(
      lang === 'bn' ? subj?.nameBn ?? r.subjectId : subj?.nameEn ?? r.subjectId,
    );
    byClass.set(r.classId, row);
  }
  return [...byClass.values()]
    .map((row) =>
      lang === 'bn'
        ? `${row.className} (${row.subjects.join(', ')})`
        : `${row.className} (${row.subjects.join(', ')})`,
    )
    .join(' • ');
}

export default function ClassIndexPage() {
  const { t } = useLanguage();
  const [books, setBooks] = useState<Book[] | null>(null);
  const [stats, setStats] = useState<ClassStats[] | null>(null);
  // __INITIAL_DATA__ (Phase 2b): a prerendered /class page carries
  // the per-level book/subject counts — zero Firestore reads.
  // Consumed once, on mount.
  const [initialLevels] = useState(() => takeClassIndexInitialData());
  const [levels, setLevels] = useState<PayloadClassLevel[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let live = true;
    if (initialLevels) {
      setLevels(initialLevels.levels);
      return;
    }
    // READ BUDGET (fix/read-usage): per-class counts come from the five
    // stats docs (5 reads, cached per session) instead of the whole
    // 609-book list. When stats are not written yet, fall back to the
    // full list — same reads as before, never a zero.
    getAllClassStats()
      .then((allStats) => {
        if (!live) return;
        if (allStats.every((s) => s !== null)) {
          setStats(allStats as ClassStats[]);
          return;
        }
        // Firebase optimisation (30 Nov 2026, §4): the fallback
        // used to call the uncached listPublishedBooks() — every
        // visit with missing class stats re-read ALL ~170
        // Published books. The session-cached list is the same
        // data (shared with the Library/HomePage cache), so repeat
        // visits in a session pay zero extra reads.
        return getAllPublishedBooksCached().then((all) => {
          if (live) setBooks(all);
        });
      })
      .catch(() => {
        if (live) {
          setBooks([]);
          setError(true);
        }
      });
    return () => {
      live = false;
    };
  }, []);

  const loaded = stats !== null || books !== null || levels !== null;
  const allBooks = books ?? [];
  const perClass = useMemo(() => {
    if (levels) {
      return CLASS_LEVELS.map((def) => {
        const l = levels.find((x) => x.slug === def.slug);
        return { def, books: l?.bookCount ?? 0, subjects: l?.subjectCount ?? 0 };
      });
    }
    if (stats) {
      return CLASS_LEVELS.map((def) => {
        const s = stats.find((x) => x.slug === def.slug);
        return { def, books: s?.bookCount ?? 0, subjects: s?.subjects.length ?? 0 };
      });
    }
    return CLASS_LEVELS.map((def) => {
      const cb = booksForClass(allBooks, def);
      return { def, books: cb.length, subjects: subjectsForClass(allBooks, def).length };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [books, stats, levels]);
  const totalBooks = perClass.reduce((s, c) => s + c.books, 0);

  return (
    <PageShell titleBn="শিক্ষা কার্যক্রম" titleEn="Academic Learning" maxWidth={1240}>
      <p style={{ color: 'var(--muted-ivory)', margin: '-8px 0 14px', fontSize: 15 }}>
        {t({ bn: 'প্রথমে আপনার শ্রেণি বেছে নিন, তারপর সেই শ্রেণির বই, বিষয়, পাঠ ও পরীক্ষা দেখুন।', en: 'First pick your class, then see its books, subjects, lessons and exams.' })}
      </p>
      {/* Intro (AdSense fix, 1 Dec 2026): real prose about what the
          academic section offers. */}
      <p style={{ fontSize: 15, lineHeight: 1.8, margin: '0 0 12px' }}>
        {t({
          bn: 'ষষ্ঠ থেকে দ্বাদশ শ্রেণির পড়াশোনা — এনসিটিবি বই, বিষয়ভিত্তিক পাঠ ও অধ্যায়ভিত্তিক অনুশীলন। প্রতিটি শ্রেণিতে বইয়ের তালিকা, বিষয় ও পরীক্ষার প্রস্তুতি আছে — বই খুলে পড়ুন, তারপর একই অধ্যায়ের প্রশ্নে নিজেকে যাচাই করুন।',
          en: 'Study from Class 6 to Class 12 — NCTB books, subject-wise lessons and chapter-wise practice. Each class has its book list, subjects and exam preparation — open a book to study, then test yourself on questions from the same chapter.',
        })}
      </p>
      <p style={{ fontSize: 15, lineHeight: 1.8, margin: '0 0 20px' }}>
        {t({
          bn: 'অনুশীলনে ভুল হলে সঙ্গে সঙ্গে সঠিক উত্তর ও ব্যাখ্যা দেখা যায়। প্রশ্নপত্র তৈরি দিয়ে নিজের পরীক্ষার পেপারও বানানো যায় — ফ্রি জলছাপসহ, অথবা পরিচ্ছন্ন সংস্করণ নেওয়া যায়।',
          en: 'When you answer wrong in practice, the correct answer and explanation appear right away. The Question Maker lets you build your own exam paper too — free with a watermark, or a clean version.',
        })}
      </p>
      <h2 style={{ fontSize: 19, margin: '20px 0 8px' }}>{t({ bn: 'কীভাবে পড়বেন', en: 'How to study here' })}</h2>
      <p style={{ fontSize: 15, lineHeight: 1.8, margin: '0 0 12px' }}>{t({ bn: 'প্রথমে নিজের শ্রেণি বেছে নিন, তারপর বিষয় অনুযায়ী বই খুলুন। অধ্যায়টি একবার মনোযোগ দিয়ে পড়ুন, কঠিন শব্দের অর্থ অভিধানে দেখুন, এরপর একই অধ্যায়ের অনুশীলন প্রশ্নের উত্তর দিন। ভুল হলে ব্যাখ্যা পড়ে আবার চেষ্টা করুন — এভাবে পড়া ও যাচাই একসঙ্গে হলে মনে থাকে বেশি দিন। পরীক্ষার আগে দুর্বল অধ্যায়গুলো আবার অনুশীলন করুন এবং প্রশ্নপত্র তৈরি দিয়ে সময় ধরে মডেল পরীক্ষা দিন।', en: 'First choose your class, then open a book by subject. Read the chapter once with attention, check difficult words in the dictionary, then answer practice questions from the same chapter. If you go wrong, read the explanation and try again — studying and checking together helps you remember for longer. Before an exam, practise your weak chapters again and take a timed model test with the Question Maker.' })}</p>
      <p style={{ fontSize: 15, lineHeight: 1.8, margin: '0 0 12px' }}>{t({ bn: 'বাংলা, ইংরেজি, গণিত, বিজ্ঞান ও অন্যান্য বিষয়ে অধ্যায় ধরে এগোনোই সবচেয়ে ভালো পদ্ধতি। একদিনে সব শেষ করার চেষ্টা না করে প্রতিদিন অল্প অল্প করে নিয়মিত পড়ুন, আগের দিনের ভুলগুলো খাতায় লিখে রাখুন এবং সপ্তাহে একবার সেগুলো আবার দেখুন। কোনো শ্রেণির বই এখনো প্রকাশিত না হলে সেই শ্রেণি তালিকায় দেখা যাবে না; বই প্রকাশিত হলেই তা এখানে যোগ হবে।', en: 'Working chapter by chapter in Bangla, English, mathematics, science and other subjects is the best approach. Instead of trying to finish everything in one day, study a little every day, write down the previous day\u2019s mistakes in a notebook, and review them once a week. If a class has no published books yet it will not appear in the list; it will be added here as soon as books are published.' })}</p>
      <h2 style={{ fontSize: 19, margin: '20px 0 8px' }}>{t({ bn: 'পরীক্ষার আগের সপ্তাহে যেভাবে পড়বেন', en: 'How to study in the week before an exam' })}</h2>
      <p style={{ fontSize: 15, lineHeight: 1.8, margin: '0 0 12px' }}>{t({ bn: 'পরীক্ষা কাছে এলে নতুন অধ্যায় শুরু না করে আগে পড়া অধ্যায়গুলো ঝালাই করুন। প্রতিদিন একটি বিষয় ধরে অধ্যায়ভিত্তিক অনুশীলন করুন, ভুল উত্তরগুলোর ব্যাখ্যা পড়ুন এবং যেসব প্রশ্নে বারবার ভুল হচ্ছে সেগুলো আলাদা করে চিহ্নিত করুন। সপ্তাহের শেষে প্রশ্নপত্র তৈরি দিয়ে আসল পরীক্ষার মতো সময় ধরে একটি পূর্ণ মডেল পরীক্ষা দিন — এতে সময় ব্যবস্থাপনার দুর্বলতা ধরা পড়ে, যা শুধু পড়ে বোঝা যায় না।', en: 'When an exam is near, revise chapters you have already studied instead of starting new ones. Take one subject a day, practise chapter by chapter, read the explanation for every wrong answer, and mark the questions you keep getting wrong. At the end of the week, use the Question Maker for one full timed model test under exam conditions — it exposes weak time management, which reading alone never reveals.' })}</p>
      <p style={{ fontSize: 15, lineHeight: 1.8, margin: '0 0 12px' }}>{t({ bn: 'শিক্ষক বা অভিভাবকের জন্য: এই পাতা থেকে শ্রেণি বেছে বই ও অধ্যায় দেখে ক্লাসের পড়া সাজানো যায়, আর প্রশ্নপত্র তৈরি দিয়ে অধ্যায় অনুযায়ী পরীক্ষার পেপার বানানো যায়। শিক্ষার্থীর দুর্বল অধ্যায় বের করতে অনুশীলনের ভুলগুলোই সবচেয়ে নির্ভরযোগ্য নির্দেশক — নম্বর নয়, কোন ধরনের প্রশ্নে ভুল হচ্ছে সেটাই দেখুন।', en: 'For teachers and guardians: choose a class from this page to plan lessons around its books and chapters, and build chapter-wise exam papers with the Question Maker. To find a student’s weak chapters, practice mistakes are the most reliable guide — look not at the score, but at which kinds of questions keep going wrong.' })}</p>
      {!loaded ? <SkeletonCards count={3} /> : null}
      {error ? (
        <p style={{ color: 'var(--error)', margin: '0 0 16px' }}>
          {t({ bn: 'বইয়ের তালিকা লোড করা যায়নি — পাতাটি রিফ্রেশ করে আবার চেষ্টা করুন।', en: 'Could not load the book list — please refresh and try again.' })}
        </p>
      ) : null}
      {loaded && totalBooks === 0 && !error ? (
        <EmptyState bn="এখনো কোনো তথ্য নেই। কনটেন্ট প্রকাশিত হলে এখানে দেখা যাবে।" en="No data yet. Content will appear here once it is published." />
      ) : null}
      {loaded && totalBooks > 0 ? (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12, marginBottom: 24 }}>
            {/* 28 Nov 2026 (AdSense cleanup): only classes with live
                books/subjects are listed — a class with no content
                (Class 6–8 today) is hidden, not shown as empty. */}
            {perClass.filter(({ books: bc, subjects: sc }) => bc > 0 || sc > 0).map(({ def, books: bc }, i) => (
              <ClassCard key={def.slug} def={def} bookCount={bc} delayMs={Math.min(i, 4) * 60} />
            ))}
          </div>
          <p style={{ margin: '4px 0 0' }}>
            <Link to="/directory" style={{ fontWeight: 600 }}>
              {t({ bn: 'শিক্ষা নির্দেশিকায় সব বিষয় দেখুন →', en: 'See all subjects in the directory →' })}
            </Link>
          </p>
        </>
      ) : null}
      {/* Chapter practice (Education Hub, 26 Nov 2026): the same
          verified bank as the Question Maker, chapter by chapter.
          Static — it shows even though Classes 3/5 have no books yet. */}
      {loaded ? (
        <Card style={{ marginTop: 24 }}>
          <h2 style={{ fontSize: 18, margin: '0 0 6px' }}>
            {t({ bn: 'অধ্যায়ভিত্তিক অনুশীলন', en: 'Chapter-wise Practice' })}
          </h2>
          <p style={{ fontSize: 15, lineHeight: 1.75, margin: '0 0 12px' }}>
            {t({
              bn: `এই শ্রেণির অনুশীলন প্রশ্ন দিয়ে অধ্যায়ভিত্তিক অনুশীলন করুন — উত্তর দিলেই সঠিক উত্তর ও ব্যাখ্যা দেখতে পাবেন। এখন আছে ${academicPracticeSummary('bn')}।`,
              en: `Practise chapter by chapter with this class's practice questions — see the correct answer and explanation as soon as you answer. Available now: ${academicPracticeSummary('en')}.`,
            })}
          </p>
          <Link to="/learn/practice" style={{ fontWeight: 600 }}>
            {t({ bn: 'অনুশীলন শুরু করুন →', en: 'Start practising →' })}
          </Link>
        </Card>
      ) : null}
      <StudyEcosystemLinks exclude={['/class', '/learn/practice']} />
    </PageShell>
  );
}
